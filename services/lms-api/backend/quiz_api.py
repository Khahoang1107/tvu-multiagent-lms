"""
quiz_api.py v2 – RAG-enhanced Quiz API với 3 nguồn dữ liệu
Port: 8001

Endpoints:
  POST /quiz/generate          – Sinh quiz thích ứng BKT + RAG context
  GET  /quiz/health            – Health check

  POST /documents/upload       – Upload file (PDF/PPTX/DOCX)
  GET  /documents              – Danh sách tài liệu
  DELETE /documents/{doc_id}   – Xoá tài liệu

  POST /sources/url            – Thêm URL nguồn
  GET  /sources                – Danh sách URL nguồn
  DELETE /sources/{src_id}     – Xoá URL nguồn
  POST /sources/{src_id}/crawl – Crawl ngay URL này

  GET  /kb/stats               – Thống kê knowledge base
  GET  /kb/search              – Tìm kiếm chunks
"""

import os
import sys
import json
import uuid
import asyncio
import shutil
import tempfile
from pathlib import Path
from datetime import datetime
from typing import List, Optional, Dict, Any

from fastapi import FastAPI, HTTPException, File, UploadFile, Form, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

sys.path.insert(0, os.path.dirname(__file__))

load_dotenv()

from document_processor import process_document, get_supported_extensions
from knowledge_base import (
    add_document, delete_document, list_documents,
    search_chunks, get_knowledge_base_stats,
    add_url_source, update_url_source_status,
    list_url_sources, delete_url_source,
)
from web_crawler import (
    crawl_url, is_url_allowed, get_cache_stats,
    search_and_crawl
)

# ─── Setup ────────────────────────────────────────────────────

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
UPLOAD_DIR = Path(__file__).parent.parent / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="TVU LMS Quiz API v2", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

# ─── Pydantic Models ──────────────────────────────────────────

class SkillState(BaseModel):
    skill_id: str
    p_mastery: float

class QuizGenerateRequest(BaseModel):
    student_id:    str
    student_name:  str
    skill_states:  List[SkillState]
    num_questions: int = 5
    subject:       str = "Kien truc huong dich vu (SOA)"
    source_mode:   str = "auto"  # "auto" | "documents_only" | "urls_only" | "internet"

class QuizOption(BaseModel):
    id:   str
    text: str

class QuizQuestion(BaseModel):
    id:               int
    question:         str
    options:          List[QuizOption]
    correct_answer:   str
    explanation:      str
    bloom_level:      str
    skill_id:         str
    difficulty:       str
    difficulty_reason: str
    source_label:     str = ""   # Trích dẫn nguồn
    source_url:       str = ""

class GeneratedQuiz(BaseModel):
    quiz_id:       str
    student_id:    str
    student_name:  str
    generated_at:  str
    subject:       str
    source_mode:   str
    questions:     List[QuizQuestion]
    ai_assessment: str
    adaptive_note: str
    context_used:  List[Dict] = []  # Sources used

class UrlSourceRequest(BaseModel):
    url:      str
    title:    str
    skill_id: str = ""
    subject:  str = ""

class RagAskRequest(BaseModel):
    student_id: str
    question: str
    course_code: str = "SOA"
    skill_id: str = ""
    top_k: int = 5

class RagSource(BaseModel):
    doc_id: str
    title: str
    source_type: str
    source_label: str
    url: str = ""
    score: float
    excerpt: str

class RagAskResponse(BaseModel):
    answer: str
    grounded: bool
    sources: List[RagSource]
    message: str = ""

# ─── Bloom / Difficulty Mapping ───────────────────────────────

BLOOM_LEVELS = ["remember", "understand", "apply", "analyze", "evaluate", "create"]

def get_bloom_for_mastery(p: float) -> str:
    if p < 0.30: return "remember"
    if p < 0.45: return "understand"
    if p < 0.60: return "apply"
    if p < 0.75: return "analyze"
    if p < 0.90: return "evaluate"
    return "create"

def get_difficulty_for_mastery(p: float) -> str:
    if p < 0.40: return "easy"
    if p < 0.70: return "medium"
    return "hard"

def _rag_source_from_chunk(chunk: Dict[str, Any]) -> Dict[str, Any]:
    meta = chunk.get("doc_meta") or {}
    source_type = meta.get("source_type", "document")
    title = meta.get("title") or meta.get("filename") or chunk.get("source_label", "Tai lieu")
    return {
        "doc_id": chunk.get("doc_id", ""),
        "title": title,
        "source_type": source_type,
        "source_label": chunk.get("source_label", title),
        "url": meta.get("url", "") if source_type == "url" else "",
        "score": float(chunk.get("score", 0)),
        "excerpt": str(chunk.get("text", ""))[:500],
    }

async def answer_with_grounded_rag(
    question: str,
    course_code: str,
    skill_id: str,
    top_k: int,
) -> RagAskResponse:
    """Answer only from stored document/crawled URL chunks."""
    query = f"{course_code} {skill_id} {question}".strip()
    chunks = search_chunks(
        query=query,
        skill_id=skill_id or None,
        subject=course_code or None,
        top_k=max(1, min(top_k, 8)),
        min_score=0.0001,
    )
    chunks = [c for c in chunks if str(c.get("text", "")).strip()]
    best_score = max((float(c.get("score", 0)) for c in chunks), default=0.0)

    if not chunks or best_score < 0.001:
        return RagAskResponse(
            answer="Mình chưa tìm thấy nội dung phù hợp trong tài liệu hoặc nguồn đã được duyệt/crawl để trả lời câu hỏi này.",
            grounded=False,
            sources=[],
            message="no_grounding_context",
        )

    if not GEMINI_AVAILABLE:
        raise HTTPException(503, "Gemini SDK is not installed")
    if not GEMINI_API_KEY:
        raise HTTPException(503, "GEMINI_API_KEY is not configured")

    context_blocks = []
    sources = []
    for idx, chunk in enumerate(chunks, start=1):
        source = _rag_source_from_chunk(chunk)
        sources.append(source)
        context_blocks.append(
            f"[Nguon {idx}: {source['source_label']}]\n"
            f"{str(chunk.get('text', ''))[:1400]}"
        )

    prompt = f"""Ban la tro ly hoc tap trong LMS. Chi duoc tra loi dua tren CAC NGUON ben duoi.

QUY TAC BAT BUOC:
- Khong dung kien thuc ben ngoai.
- Neu nguon khong du de tra loi, noi ro: "Tai lieu hien co chua du thong tin de tra loi."
- Khong bia them dinh nghia, vi du, tai lieu, URL, tac gia hoac so lieu.
- Tra loi ngan gon bang tieng Viet, tap trung vao viec hoc cua sinh vien.
- Moi y quan trong nen gan tham chieu [Nguon 1], [Nguon 2]...

CAU HOI:
{question}

NGUON DA DUOC LUU TRONG HE THONG:
{chr(10).join(context_blocks)}
"""

    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-2.0-flash"))
        response = model.generate_content(prompt)
        answer = (getattr(response, "text", "") or "").strip()
    except Exception as e:
        raise HTTPException(502, f"Gemini generation failed: {str(e)}") from e
    if not answer:
        raise HTTPException(502, "Gemini returned an empty answer")

    return RagAskResponse(
        answer=answer,
        grounded=True,
        sources=[RagSource(**s) for s in sources],
    )

# ─── Fallback Questions ───────────────────────────────────────

# ─── RAG Context Builder ──────────────────────────────────────

async def build_rag_context(
    skill_states:  List[SkillState],
    subject:       str,
    source_mode:   str,
    avg_mastery:   float
) -> tuple[str, List[Dict]]:
    """
    Build RAG context from knowledge base + web.
    Returns (context_text, sources_used)
    """
    sources_used = []
    context_parts = []

    # Build query from skills + subject
    query = f"{subject} " + " ".join(s.skill_id for s in skill_states)

    # ── P1: Tài liệu nội bộ ──────────────────────────────────
    if source_mode in ("auto", "documents_only"):
        for skill in skill_states:
            chunks = search_chunks(
                query=f"{subject} {skill.skill_id}",
                skill_id=skill.skill_id,
                top_k=3
            )
            for chunk in chunks:
                if chunk["score"] > 0:
                    context_parts.append(
                        f"[Nguon: {chunk['source_label']}]\n{chunk['text']}"
                    )
                    sources_used.append({
                        "type":  "document",
                        "label": chunk["source_label"],
                        "score": chunk["score"]
                    })

    # ── P2: URL Giáo viên đã crawl ───────────────────────────
    if source_mode in ("auto", "urls_only") and source_mode != "documents_only":
        url_chunks = search_chunks(
            query=query,
            source_type="url",
            top_k=3
        )
        for chunk in url_chunks:
            if chunk["score"] > 0:
                context_parts.append(
                    f"[Nguon web: {chunk['source_label']}]\n{chunk['text']}"
                )
                sources_used.append({
                    "type":  "url",
                    "label": chunk["source_label"],
                    "score": chunk["score"]
                })

    # P3: Internet source expansion for high-mastery students
    if (source_mode == "internet" or
        (source_mode == "auto" and avg_mastery > 0.70 and len(context_parts) < 2)):
        internet_results = await search_and_crawl(
            query=f"{subject} advanced concepts",
            max_pages=2,
            skill_id=skill_states[0].skill_id if skill_states else ""
        )
        for r in internet_results:
            if r.get("text"):
                excerpt = r["text"][:1200]
                context_parts.append(f"[Nguon internet: {r['title']}]\n{excerpt}")
                sources_used.append({
                    "type":  "internet",
                    "label": r["title"],
                    "url":   r.get("url", "")
                })

    context_text = "\n\n---\n\n".join(context_parts[:6])  # Max 6 chunks
    return context_text, sources_used


# ─── Gemini Quiz Generator ────────────────────────────────────

async def generate_with_gemini(
    student_name:   str,
    skill_states:   List[SkillState],
    num_questions:  int,
    subject:        str,
    context_text:   str,
    avg_mastery:    float
) -> tuple[List[dict], str, str]:
    """Generate adaptive quiz questions using Gemini + RAG context"""

    if not GEMINI_AVAILABLE or not GEMINI_API_KEY:
        raise ValueError("Gemini not configured")

    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-2.0-flash")

    skill_info = []
    for s in skill_states:
        skill_info.append({
            "skill_id":    s.skill_id,
            "p_mastery":   s.p_mastery,
            "bloom_target": get_bloom_for_mastery(s.p_mastery),
            "difficulty":  get_difficulty_for_mastery(s.p_mastery)
        })

    has_context = bool(context_text.strip())
    context_section = f"""
TAI LIEU THAM KHAO (doc ky, sinh cau hoi DUA TREN noi dung nay):
{'=' * 60}
{context_text[:4000]}
{'=' * 60}
""" if has_context else "Khong co tai lieu - sinh cau hoi tong quat ve mon hoc."

    prompt = f"""Ban la AI giao duc chuyen nghiep. Sinh {num_questions} cau hoi trac nghiem thich ung.

THONG TIN SINH VIEN:
- Ten: {student_name}
- Mon hoc: {subject}
- BKT Scores: {json.dumps(skill_info, ensure_ascii=False)}

{context_section}

NGUYEN TAC THICH UNG (quan trong):
- BKT < 40%  -> cau DE  (bloom: remember/understand) - hoi dinh nghia, khai niem co ban
- BKT 40-70% -> cau TRUNG BINH (bloom: understand/apply) - hieu va ap dung
- BKT > 70%  -> cau KHO (bloom: analyze/evaluate) - phan tich, so sanh, danh gia
- Neu co tai lieu: sinh cau hoi BAM SAT noi dung tai lieu (uu tien)
- Neu khong co: sinh cau hoi tong quat ve mon hoc

Tra ve JSON THUAN (khong markdown):
{{
  "ai_assessment": "Danh gia tong quan trinh do sinh vien (tieng Viet, 2-3 cau)",
  "adaptive_note": "Giai thich tai sao do kho duoc dieu chinh nhu vay (tieng Viet, 1 cau)",
  "questions": [
    {{
      "question": "Cau hoi bang tieng Viet",
      "options": [
        {{"id": "A", "text": "Lua chon A"}},
        {{"id": "B", "text": "Lua chon B"}},
        {{"id": "C", "text": "Lua chon C"}},
        {{"id": "D", "text": "Lua chon D"}}
      ],
      "correct_answer": "A",
      "explanation": "Giai thich dap an (tieng Viet)",
      "bloom_level": "understand",
      "skill_id": "soa_LO1",
      "difficulty": "medium",
      "difficulty_reason": "Ly do do kho phu hop voi BKT (tieng Viet)",
      "source_label": "Ten tai lieu hoac 'Kien thuc chung'" 
    }}
  ]
}}

Sinh dung {num_questions} cau da dang, tap trung vao ky nang yeu nhat."""

    response = model.generate_content(prompt)
    text = response.text.strip()

    # Strip markdown fences
    if text.startswith("```"):
        lines = text.split("\n")
        # Find first { and last }
        start = next((i for i, l in enumerate(lines) if l.strip().startswith("{")), 1)
        end   = next((i for i in range(len(lines)-1, -1, -1) if lines[i].strip() == "}"), len(lines)-1)
        text  = "\n".join(lines[start:end+1])

    data = json.loads(text)
    return data["questions"], data.get("ai_assessment", ""), data.get("adaptive_note", "")


# ─── Quiz Generate Endpoint ───────────────────────────────────

@app.post("/quiz/generate", response_model=GeneratedQuiz)
async def generate_quiz(request: QuizGenerateRequest):
    """Generate adaptive RAG-enhanced quiz"""

    avg_mastery = (
        sum(s.p_mastery for s in request.skill_states) / len(request.skill_states)
        if request.skill_states else 0.5
    )

    # Build RAG context
    context_text, sources_used = await build_rag_context(
        skill_states=request.skill_states,
        subject=request.subject,
        source_mode=request.source_mode,
        avg_mastery=avg_mastery
    )

    if not GEMINI_AVAILABLE:
        raise HTTPException(503, "Gemini SDK is not installed")
    if not GEMINI_API_KEY:
        raise HTTPException(503, "GEMINI_API_KEY is not configured")

    try:
        raw_questions, ai_assessment, adaptive_note = await generate_with_gemini(
            student_name=request.student_name,
            skill_states=request.skill_states,
            num_questions=request.num_questions,
            subject=request.subject,
            context_text=context_text,
            avg_mastery=avg_mastery
        )
    except Exception as e:
        raise HTTPException(502, f"Gemini generation failed: {str(e)}") from e

    # Attach source labels from context
    source_labels = [s["label"] for s in sources_used]

    questions = []
    for i, q in enumerate(raw_questions[:request.num_questions]):
        # Try to assign a source from context
        src_label = q.get("source_label", "")
        if not src_label and source_labels:
            src_label = source_labels[i % len(source_labels)]
        elif not src_label:
            src_label = "Kien thuc chung"

        questions.append(QuizQuestion(
            id=i + 1,
            question=q["question"],
            options=[QuizOption(**opt) for opt in q["options"]],
            correct_answer=q["correct_answer"],
            explanation=q["explanation"],
            bloom_level=q.get("bloom_level", "understand"),
            skill_id=q.get("skill_id", request.skill_states[0].skill_id if request.skill_states else "skill_1"),
            difficulty=q.get("difficulty", "medium"),
            difficulty_reason=q.get("difficulty_reason", ""),
            source_label=src_label,
            source_url=q.get("source_url", "")
        ))

    return GeneratedQuiz(
        quiz_id=f"quiz-{request.student_id}-{int(datetime.utcnow().timestamp())}",
        student_id=request.student_id,
        student_name=request.student_name,
        generated_at=datetime.utcnow().isoformat(),
        subject=request.subject,
        source_mode=request.source_mode,
        questions=questions,
        ai_assessment=ai_assessment,
        adaptive_note=adaptive_note,
        context_used=sources_used
    )


# ─── Document Endpoints ───────────────────────────────────────

@app.post("/documents/upload")
async def upload_document(
    file:     UploadFile = File(...),
    skill_id: str  = Form(default=""),
    subject:  str  = Form(default=""),
    uploaded_by: str = Form(default="teacher")
):
    """Upload & process a document (PDF/PPTX/DOCX/TXT)"""
    ext = Path(file.filename).suffix.lower()
    if ext not in get_supported_extensions():
        raise HTTPException(400, f"Dinh dang '{ext}' khong duoc ho tro. Ho tro: {get_supported_extensions()}")

    # Save to temp file
    doc_id   = str(uuid.uuid4())[:8]
    tmp_path = UPLOAD_DIR / f"{doc_id}{ext}"

    try:
        content = await file.read()
        if len(content) > 20 * 1024 * 1024:  # 20MB limit
            raise HTTPException(413, "File qua lon (toi da 20MB)")

        with open(tmp_path, 'wb') as f:
            f.write(content)

        # Process document
        result = process_document(
            file_path=str(tmp_path),
            doc_id=doc_id,
            filename=file.filename,
            skill_id=skill_id,
            subject=subject,
            uploaded_by=uploaded_by
        )

        # Save to knowledge base
        doc_meta = {
            "doc_id":      doc_id,
            "filename":    file.filename,
            "file_type":   result["file_type"],
            "skill_id":    skill_id,
            "subject":     subject,
            "uploaded_by": uploaded_by,
            "source_type": "document",
            "file_path":   str(tmp_path),
            "total_chars": result["total_chars"],
        }
        add_document(doc_meta, result["chunks"])

        return {
            "success":      True,
            "doc_id":       doc_id,
            "filename":     file.filename,
            "total_chunks": result["total_chunks"],
            "total_chars":  result["total_chars"],
            "preview":      result["preview"][:300],
            "message":      f"Da xu ly thanh cong: {result['total_chunks']} chunks"
        }

    except HTTPException:
        raise
    except Exception as e:
        # Cleanup on error
        if tmp_path.exists():
            tmp_path.unlink()
        raise HTTPException(500, f"Loi xu ly file: {str(e)}")


@app.get("/documents")
def get_documents():
    """List all documents in knowledge base"""
    stats = get_knowledge_base_stats()
    return stats


@app.delete("/documents/{doc_id}")
def remove_document(doc_id: str):
    """Delete document and its chunks"""
    success = delete_document(doc_id)
    if not success:
        raise HTTPException(404, f"Khong tim thay document: {doc_id}")
    # Try to delete file
    for ext in get_supported_extensions():
        p = UPLOAD_DIR / f"{doc_id}{ext}"
        if p.exists():
            p.unlink()
    return {"success": True, "message": f"Da xoa document {doc_id}"}


# ─── URL Source Endpoints ─────────────────────────────────────

@app.get("/courses/{course_code}/documents")
def get_course_documents(course_code: str):
    """List documents for the teacher content screen."""
    normalized = course_code.upper()
    docs = []
    for doc in list_documents():
        doc_course = str(doc.get("course_code") or doc.get("subject") or "").upper()
        if not doc_course or doc_course == normalized:
            docs.append({
                "doc_id": doc.get("doc_id"),
                "title": doc.get("title") or doc.get("filename", "Tai lieu"),
                "filename": doc.get("filename", ""),
                "type": doc.get("doc_type") or doc.get("file_type", "file"),
                "skill_id": doc.get("skill_id", ""),
                "course_code": normalized,
                "added_at": doc.get("added_at") or doc.get("uploaded_at") or "",
                "url": doc.get("file_path", ""),
            })
    return docs


@app.post("/courses/{course_code}/documents")
async def upload_course_document(
    course_code: str,
    file: UploadFile = File(...),
    title: str = Form(default=""),
    doc_type: str = Form(default="file"),
    skill_id: str = Form(default=""),
    uploaded_by: str = Form(default="teacher"),
):
    """Upload a document with course metadata for RAG and teacher management."""
    ext = Path(file.filename).suffix.lower()
    if ext not in get_supported_extensions():
        raise HTTPException(400, f"Dinh dang '{ext}' khong duoc ho tro. Ho tro: {get_supported_extensions()}")

    normalized = course_code.upper()
    doc_id = str(uuid.uuid4())[:8]
    tmp_path = UPLOAD_DIR / f"{doc_id}{ext}"

    try:
        content = await file.read()
        if len(content) > 20 * 1024 * 1024:
            raise HTTPException(413, "File qua lon (toi da 20MB)")

        with open(tmp_path, "wb") as f:
            f.write(content)

        result = process_document(
            file_path=str(tmp_path),
            doc_id=doc_id,
            filename=file.filename,
            skill_id=skill_id,
            subject=normalized,
            uploaded_by=uploaded_by,
        )

        doc_meta = {
            "doc_id": doc_id,
            "title": title or file.filename,
            "filename": file.filename,
            "file_type": result["file_type"],
            "doc_type": doc_type,
            "skill_id": skill_id,
            "subject": normalized,
            "course_code": normalized,
            "uploaded_by": uploaded_by,
            "source_type": "document",
            "file_path": str(tmp_path),
            "total_chars": result["total_chars"],
            "added_at": datetime.utcnow().isoformat(),
        }
        add_document(doc_meta, result["chunks"])

        return {
            "doc_id": doc_id,
            "title": title or file.filename,
            "filename": file.filename,
            "type": doc_type,
            "skill_id": skill_id,
            "course_code": normalized,
            "added_at": doc_meta["added_at"],
            "url": str(tmp_path),
            "total_chunks": result["total_chunks"],
            "total_chars": result["total_chars"],
        }
    except HTTPException:
        raise
    except Exception as e:
        if tmp_path.exists():
            tmp_path.unlink()
        raise HTTPException(500, f"Loi xu ly file: {str(e)}")


@app.get("/quiz/jobs")
def list_quiz_jobs():
    """Compatibility endpoint for the admin screen; quiz generation is synchronous."""
    return []


@app.post("/sources/url")
async def add_url(body: UrlSourceRequest):
    """Add a URL source (validates domain whitelist)"""
    allowed, reason = is_url_allowed(body.url)
    if not allowed:
        raise HTTPException(400, f"URL khong duoc phep: {reason}")

    src_id = add_url_source(
        url=body.url,
        title=body.title,
        skill_id=body.skill_id,
        subject=body.subject
    )
    return {"success": True, "src_id": src_id, "message": "Da them URL. Nhan 'Crawl' de tai noi dung."}


@app.get("/sources")
def get_sources():
    """List all URL sources"""
    return {"sources": list_url_sources()}


@app.delete("/sources/{src_id}")
def remove_source(src_id: str):
    """Delete URL source and its cached content"""
    success = delete_url_source(src_id)
    if not success:
        raise HTTPException(404, f"Khong tim thay source: {src_id}")
    return {"success": True, "message": f"Da xoa source {src_id}"}


@app.post("/sources/{src_id}/crawl")
async def crawl_source(src_id: str):
    """Crawl a URL source and add to knowledge base"""
    sources = list_url_sources()
    source  = next((s for s in sources if s["src_id"] == src_id), None)
    if not source:
        raise HTTPException(404, f"Khong tim thay source: {src_id}")

    url = source["url"]

    # Crawl
    text, error = await crawl_url(url)
    if error:
        update_url_source_status(src_id, "error")
        raise HTTPException(400, f"Loi crawl URL: {error}")

    if not text.strip():
        update_url_source_status(src_id, "error")
        raise HTTPException(400, "Khong the extract noi dung tu URL nay")

    # Chunk and add to knowledge base
    from document_processor import chunk_text
    text_chunks = chunk_text(text)

    doc_id   = str(uuid.uuid4())[:8]
    filename = source.get("title", url)[:80]

    chunks = [
        {
            "text":         chunk,
            "chunk_idx":    i,
            "source_label": f"{filename} ({url})",
            "doc_id":       doc_id,
        }
        for i, chunk in enumerate(text_chunks)
    ]

    doc_meta = {
        "doc_id":      doc_id,
        "filename":    filename,
        "file_type":   "url",
        "skill_id":    source.get("skill_id", ""),
        "subject":     source.get("subject", ""),
        "uploaded_by": source.get("added_by", "teacher"),
        "source_type": "url",
        "url":         url,
        "total_chars": len(text),
    }
    add_document(doc_meta, chunks)
    update_url_source_status(src_id, "crawled", doc_id)

    return {
        "success":      True,
        "doc_id":       doc_id,
        "total_chunks": len(chunks),
        "total_chars":  len(text),
        "preview":      text[:300],
        "message":      f"Da crawl thanh cong: {len(chunks)} chunks"
    }


# ─── Knowledge Base Endpoints ─────────────────────────────────

@app.get("/kb/stats")
def kb_stats():
    stats = get_knowledge_base_stats()
    cache = get_cache_stats()
    return {**stats, "url_cache": cache}


@app.get("/kb/search")
def kb_search(
    q:        str = Query(..., description="Search query"),
    skill_id: str = Query(default=""),
    top_k:    int = Query(default=5)
):
    chunks = search_chunks(
        query=q,
        skill_id=skill_id or None,
        top_k=top_k
    )
    return {
        "query":   q,
        "results": [
            {
                "text":         c["text"][:300],
                "score":        c["score"],
                "source_label": c["source_label"],
                "doc_id":       c["doc_id"]
            }
            for c in chunks
        ]
    }


@app.post("/rag/ask", response_model=RagAskResponse)
@app.post("/api/rag/ask", response_model=RagAskResponse)
async def rag_ask(request: RagAskRequest):
    """Grounded student Q&A over uploaded documents and approved crawled URLs only."""
    question = request.question.strip()
    if len(question) < 3:
        raise HTTPException(400, "Question is too short")
    if len(question) > 1000:
        raise HTTPException(400, "Question is too long")

    return await answer_with_grounded_rag(
        question=question,
        course_code=request.course_code.upper(),
        skill_id=request.skill_id.strip(),
        top_k=request.top_k,
    )


# ─── Health & Settings ────────────────────────────────────────

@app.get("/quiz/health")
def health():
    kb_stats_data = get_knowledge_base_stats()
    return {
        "status":            "ok",
        "gemini_available":  GEMINI_AVAILABLE,
        "gemini_configured": bool(GEMINI_API_KEY),
        "total_documents":   kb_stats_data["total_documents"],
        "total_chunks":      kb_stats_data["total_chunks"],
        "timestamp":         datetime.utcnow().isoformat()
    }


@app.get("/")
def root():
    return {
        "name":    "TVU LMS Quiz API v2",
        "version": "2.0.0",
        "docs":    "/docs"
    }


# ─── Run ──────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    print("=" * 55)
    print("[AI] TVU LMS Quiz API v2 - RAG-Enhanced")
    print("=" * 55)
    if GEMINI_API_KEY:
        print(f"[OK] Gemini: {GEMINI_API_KEY[:8]}...")
    else:
        print("[!!] Gemini: Not configured (set GEMINI_API_KEY)")
    print("[>>] http://localhost:8001/docs")
    print("=" * 55)
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=False)
