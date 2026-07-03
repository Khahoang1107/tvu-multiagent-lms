"""
knowledge_base.py – Lưu trữ và tìm kiếm document chunks (TF-IDF)
Không cần ChromaDB – dùng JSON + TF-IDF thuần Python
"""

import json
import math
import re
import os
import uuid
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime

os.environ.setdefault("USE_TF", "0")
os.environ.setdefault("TRANSFORMERS_NO_TF", "1")

import numpy as np
import torch
from transformers import AutoModel, AutoTokenizer

# ─── Storage Paths ────────────────────────────────────────────

DATA_DIR = Path(__file__).parent.parent / "data"
KB_FILE  = DATA_DIR / "knowledge_base.json"
SRC_FILE = DATA_DIR / "sources.json"

DATA_DIR.mkdir(parents=True, exist_ok=True)

EMBEDDING_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
_embedding_model = None
_embedding_tokenizer = None
_embedding_cache = {"fingerprint": None, "matrix": None}


def _get_embedding_model():
    global _embedding_model, _embedding_tokenizer
    if _embedding_model is None:
        _embedding_tokenizer = AutoTokenizer.from_pretrained(EMBEDDING_MODEL_NAME, local_files_only=True)
        _embedding_model = AutoModel.from_pretrained(EMBEDDING_MODEL_NAME, local_files_only=True)
        _embedding_model.eval()
    return _embedding_tokenizer, _embedding_model


def _encode_embeddings(texts: List[str]) -> np.ndarray:
    tokenizer, model = _get_embedding_model()
    vectors = []
    for start in range(0, len(texts), 16):
        batch = tokenizer(texts[start:start + 16], padding=True, truncation=True, max_length=256, return_tensors="pt")
        with torch.no_grad():
            output = model(**batch).last_hidden_state
        mask = batch["attention_mask"].unsqueeze(-1).expand(output.size()).float()
        pooled = (output * mask).sum(1) / mask.sum(1).clamp(min=1e-9)
        pooled = torch.nn.functional.normalize(pooled, p=2, dim=1)
        vectors.append(pooled.cpu().numpy())
    return np.vstack(vectors)


def _embedding_scores(query: str, chunks: List[Dict]) -> List[float]:
    """Return cosine similarities for multilingual semantic embeddings."""
    if not chunks:
        return []
    texts = [str(chunk.get("text", "")) for chunk in chunks]
    fingerprint = hash(tuple((chunk.get("doc_id"), chunk.get("chunk_idx"), text) for chunk, text in zip(chunks, texts)))
    if _embedding_cache["fingerprint"] != fingerprint:
        _embedding_cache["matrix"] = _encode_embeddings(texts)
        _embedding_cache["fingerprint"] = fingerprint
    query_vector = _encode_embeddings([query])[0]
    return np.dot(_embedding_cache["matrix"], query_vector).astype(float).tolist()


# ─── JSON helpers ─────────────────────────────────────────────

def _load_kb() -> Dict:
    if KB_FILE.exists():
        try:
            with open(KB_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            pass
    return {"documents": {}, "chunks": []}


def _save_kb(data: Dict):
    with open(KB_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def _load_sources() -> Dict:
    if SRC_FILE.exists():
        try:
            with open(SRC_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            pass
    return {"sources": []}


def _save_sources(data: Dict):
    with open(SRC_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


# ─── TF-IDF Search ────────────────────────────────────────────

def _tokenize(text: str) -> List[str]:
    """Simple tokenizer – lowercase, remove punctuation, split"""
    text = text.lower()
    # Keep Vietnamese chars + alphanumeric
    tokens = re.findall(r'[a-z0-9\u00c0-\u024f\u1e00-\u1eff]+', text)
    # Filter stopwords
    stops = {'và','của','là','có','trong','một','các','cho','với','này','đã',
             'được','không','những','theo','từ','về','như','khi','bằng','the',
             'and','is','in','of','a','to','for','are','that','this','it'}
    return [t for t in tokens if t not in stops and len(t) > 1]


def _tfidf_score(query_tokens: List[str], chunks: List[Dict]) -> List[float]:
    """Compute TF-IDF similarity score for each chunk"""
    n_docs = len(chunks)
    if n_docs == 0:
        return []

    # Pre-tokenize all chunks
    chunk_tokens_list = [_tokenize(c['text']) for c in chunks]

    scores = [0.0] * n_docs

    for q_token in set(query_tokens):
        # Document frequency
        df = sum(1 for ct in chunk_tokens_list if q_token in ct)
        if df == 0:
            continue
        idf = math.log((n_docs + 1) / (df + 1)) + 1

        for i, chunk_tokens in enumerate(chunk_tokens_list):
            if not chunk_tokens:
                continue
            tf = chunk_tokens.count(q_token) / len(chunk_tokens)
            scores[i] += tf * idf

    return scores


# ─── Knowledge Base API ───────────────────────────────────────

def add_document(doc_metadata: Dict, chunks: List[Dict]) -> str:
    """
    Add a processed document to the knowledge base.
    doc_metadata: {doc_id, filename, file_type, skill_id, subject, ...}
    chunks: [{text, chunk_idx, source_label, doc_id}]
    Returns doc_id
    """
    kb = _load_kb()

    doc_id = doc_metadata.get("doc_id") or str(uuid.uuid4())[:8]
    doc_metadata["doc_id"]    = doc_id
    doc_metadata["added_at"]  = datetime.utcnow().isoformat()
    doc_metadata["num_chunks"] = len(chunks)

    # Store document metadata
    kb["documents"][doc_id] = {k: v for k, v in doc_metadata.items() if k != "chunks"}

    # Store chunks (remove 'preview' to save space)
    for chunk in chunks:
        chunk["doc_id"] = doc_id
        kb["chunks"].append(chunk)

    _save_kb(kb)
    return doc_id


def delete_document(doc_id: str) -> bool:
    """Delete document and all its chunks"""
    kb = _load_kb()
    if doc_id not in kb["documents"]:
        return False
    del kb["documents"][doc_id]
    kb["chunks"] = [c for c in kb["chunks"] if c.get("doc_id") != doc_id]
    _save_kb(kb)
    return True


def list_documents() -> List[Dict]:
    """List all documents in knowledge base"""
    kb = _load_kb()
    return list(kb["documents"].values())


def get_document_content(doc_id: str) -> Optional[Dict]:
    """Return document metadata together with stored chunks."""
    kb = _load_kb()
    doc = (kb.get("documents") or {}).get(doc_id)
    if not doc:
        return None
    chunks = [
        chunk for chunk in kb.get("chunks", [])
        if chunk.get("doc_id") == doc_id
    ]
    chunks.sort(key=lambda item: int(item.get("chunk_idx", 0)))
    return {
        "document": doc,
        "chunks": chunks,
    }


def search_chunks(
    query: str,
    skill_id: Optional[str] = None,
    subject: Optional[str] = None,
    source_type: Optional[str] = None,  # "document" | "url" | None
    doc_ids: Optional[List[str]] = None,
    top_k: int = 5,
    min_score: float = 0.0
) -> List[Dict]:
    """
    Search chunks by TF-IDF similarity.
    Returns top_k most relevant chunks with scores and source labels.
    """
    kb = _load_kb()
    all_chunks = kb.get("chunks", [])
    docs = kb.get("documents", {})

    if not all_chunks:
        return []

    # Filter by skill_id and subject
    filtered = []
    for chunk in all_chunks:
        doc = docs.get(chunk.get("doc_id"), {})
        if doc_ids and chunk.get("doc_id") not in doc_ids:
            continue
        if skill_id and doc.get("skill_id") and doc["skill_id"] != skill_id:
            continue
        if subject and doc.get("subject") and subject.lower() != str(doc["subject"]).lower():
            continue
        if subject and doc.get("subject") and subject.lower() not in doc["subject"].lower():
            pass  # Don't filter hard on subject – just rank
        if source_type and doc.get("source_type") and doc["source_type"] != source_type:
            continue
        filtered.append((chunk, doc))

    if not filtered:
        # Fallback: use all chunks if filter too strict
        return []

    chunks_only = [item[0] for item in filtered]
    docs_only   = [item[1] for item in filtered]

    # TF-IDF scoring
    query_tokens = _tokenize(query)
    if not query_tokens:
        # No meaningful tokens – return first top_k
        result = []
        for chunk, doc in filtered[:top_k]:
            result.append({**chunk, "score": 0.5, "doc_meta": doc})
        return result

    scores = _embedding_scores(query, chunks_only)

    # Sort by score
    ranked = sorted(zip(scores, chunks_only, docs_only), key=lambda x: x[0], reverse=True)

    result = []
    seen_text = set()
    for score, chunk, doc in ranked[:top_k]:
        if score >= min_score:
            normalized = re.sub(r'\s+', ' ', str(chunk.get("text", ""))).strip().lower()
            fingerprint = normalized[:500]
            if not normalized or fingerprint in seen_text:
                continue
            seen_text.add(fingerprint)
            result.append({
                **chunk,
                "score": round(score, 4),
                "retrieval_method": "embedding_cosine",
                "doc_meta": doc,
                "source_label": chunk.get("source_label", doc.get("filename", "Unknown"))
            })

    return result


def get_knowledge_base_stats() -> Dict:
    """Return stats about the knowledge base"""
    kb = _load_kb()
    docs = kb.get("documents", {})
    chunks = kb.get("chunks", [])

    # Count by skill
    skills = {}
    for chunk in chunks:
        doc = docs.get(chunk.get("doc_id"), {})
        skill = doc.get("skill_id", "unknown")
        skills[skill] = skills.get(skill, 0) + 1

    return {
        "total_documents": len(docs),
        "total_chunks": len(chunks),
        "skills": skills,
        "documents": [
            {
                "doc_id": d.get("doc_id"),
                "filename": d.get("filename"),
                "skill_id": d.get("skill_id"),
                "subject": d.get("subject"),
                "num_chunks": d.get("num_chunks", 0),
                "added_at": d.get("added_at"),
                "source_type": d.get("source_type", "document")
            }
            for d in docs.values()
        ]
    }


# ─── URL Sources API ──────────────────────────────────────────

def add_url_source(
    url: str,
    title: str,
    skill_id: str = "",
    subject: str = "",
    added_by: str = "teacher"
) -> str:
    """Register a URL source for crawling"""
    sources = _load_sources()
    src_id = str(uuid.uuid4())[:8]
    sources["sources"].append({
        "src_id":    src_id,
        "url":       url,
        "title":     title,
        "skill_id":  skill_id,
        "subject":   subject,
        "added_by":  added_by,
        "added_at":  datetime.utcnow().isoformat(),
        "status":    "pending",  # pending | crawled | error
        "doc_id":    None        # Set after crawling
    })
    _save_sources(sources)
    return src_id


def update_url_source_status(src_id: str, status: str, doc_id: Optional[str] = None, skill_id: Optional[str] = None):
    sources = _load_sources()
    for s in sources["sources"]:
        if s["src_id"] == src_id:
            s["status"] = status
            if doc_id:
                s["doc_id"] = doc_id
            if skill_id:
                s["skill_id"] = skill_id
            s["crawled_at"] = datetime.utcnow().isoformat()
            break
    _save_sources(sources)


def list_url_sources() -> List[Dict]:
    sources = _load_sources()
    return sources.get("sources", [])


def delete_url_source(src_id: str) -> bool:
    sources = _load_sources()
    before = len(sources["sources"])
    # Also delete associated document chunks
    for s in sources["sources"]:
        if s["src_id"] == src_id and s.get("doc_id"):
            delete_document(s["doc_id"])
    sources["sources"] = [s for s in sources["sources"] if s["src_id"] != src_id]
    _save_sources(sources)
    return len(sources["sources"]) < before
