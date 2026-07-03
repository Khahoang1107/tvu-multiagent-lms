"""
document_processor.py – Parse PDF/PPTX/DOCX thành chunks text
"""

import re
import os
import zipfile
import xml.etree.ElementTree as ET
import unicodedata
from pathlib import Path
from typing import List, Dict, Any

# ─── Text Chunking ────────────────────────────────────────────

def chunk_text(text: str, chunk_size: int = 450, overlap: int = 80) -> List[str]:
    """Chia text thành chunks với overlap để không mất ngữ cảnh"""
    # Normalize whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    if not text:
        return []

    words = text.split(' ')
    chunks = []
    start = 0

    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunk = ' '.join(words[start:end])
        if len(chunk.strip()) > 50:  # Skip tiny chunks
            chunks.append(chunk.strip())
        start += chunk_size - overlap

    return chunks


# ─── PDF Parser ───────────────────────────────────────────────

def parse_pdf(file_path: str) -> str:
    """Extract text from PDF using PyMuPDF"""
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(file_path)
        pages_text = []
        for i, page in enumerate(doc):
            text = page.get_text("text")
            if text.strip():
                pages_text.append(f"[Trang {i+1}]\n{text.strip()}")
        doc.close()
        return "\n\n".join(pages_text)
    except ImportError:
        raise ImportError("PyMuPDF chưa được cài: pip install PyMuPDF")
    except Exception as e:
        raise ValueError(f"Lỗi đọc PDF: {e}")


# ─── PPTX Parser ──────────────────────────────────────────────

def parse_pdf(file_path: str) -> str:
    """Extract text from PDF with multiple local parser fallbacks."""
    parser_errors = []

    try:
        import fitz  # PyMuPDF
        doc = fitz.open(file_path)
        pages_text = []
        for i, page in enumerate(doc):
            text = page.get_text("text")
            if text.strip():
                pages_text.append(f"[Trang {i+1}]\n{text.strip()}")
        doc.close()
        if pages_text:
            return "\n\n".join(pages_text)
    except Exception as exc:
        parser_errors.append(f"PyMuPDF: {exc}")

    try:
        import pdfplumber
        pages_text = []
        with pdfplumber.open(file_path) as pdf:
            for i, page in enumerate(pdf.pages):
                text = page.extract_text() or ""
                if text.strip():
                    pages_text.append(f"[Trang {i+1}]\n{text.strip()}")
        if pages_text:
            return "\n\n".join(pages_text)
    except Exception as exc:
        parser_errors.append(f"pdfplumber: {exc}")

    try:
        from PyPDF2 import PdfReader
        reader = PdfReader(file_path)
        pages_text = []
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            if text.strip():
                pages_text.append(f"[Trang {i+1}]\n{text.strip()}")
        if pages_text:
            return "\n\n".join(pages_text)
    except Exception as exc:
        parser_errors.append(f"PyPDF2: {exc}")

    raise ValueError("Khong the doc PDF: " + " | ".join(parser_errors))


def parse_pptx(file_path: str) -> str:
    """Extract text from PowerPoint slides"""
    try:
        from pptx import Presentation
        prs = Presentation(file_path)
        slides_text = []
        for i, slide in enumerate(prs.slides):
            slide_content = []
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text.strip():
                    slide_content.append(shape.text.strip())
            if slide_content:
                slides_text.append(f"[Slide {i+1}]\n" + "\n".join(slide_content))
        return "\n\n".join(slides_text)
    except ImportError:
        return parse_pptx_with_zip(file_path)
    except Exception as e:
        try:
            return parse_pptx_with_zip(file_path)
        except Exception:
            raise ValueError(f"Lỗi đọc PPTX: {e}")


def parse_pptx_with_zip(file_path: str) -> str:
    """Extract text from PPTX using only the Python standard library."""
    if Path(file_path).suffix.lower() == ".ppt":
        raise ValueError("File .ppt cũ cần chuyển sang .pptx hoặc PDF trước khi upload.")

    ns = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
    slides_text = []
    try:
        with zipfile.ZipFile(file_path) as archive:
            slide_names = sorted(
                [name for name in archive.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", name)],
                key=lambda name: int(re.search(r"slide(\d+)\.xml$", name).group(1))
            )
            for idx, slide_name in enumerate(slide_names, start=1):
                root = ET.fromstring(archive.read(slide_name))
                texts = [
                    node.text.strip()
                    for node in root.findall(".//a:t", ns)
                    if node.text and node.text.strip()
                ]
                if texts:
                    slides_text.append(f"[Slide {idx}]\n" + "\n".join(texts))
    except zipfile.BadZipFile:
        raise ValueError("File PPTX không hợp lệ hoặc bị hỏng.")

    return "\n\n".join(slides_text)


# ─── DOCX Parser ──────────────────────────────────────────────

def parse_docx(file_path: str) -> str:
    """Extract text from Word documents"""
    try:
        from docx import Document
        doc = Document(file_path)
        paragraphs = []
        for para in doc.paragraphs:
            text = para.text.strip()
            if text:
                # Mark headings
                if para.style.name.startswith('Heading'):
                    paragraphs.append(f"\n## {text}")
                else:
                    paragraphs.append(text)
        # Also extract tables
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    paragraphs.append(row_text)
        return "\n".join(paragraphs)
    except ImportError:
        raise ImportError("python-docx chưa được cài: pip install python-docx")
    except Exception as e:
        raise ValueError(f"Lỗi đọc DOCX: {e}")


# ─── TXT Parser ───────────────────────────────────────────────

def parse_txt(file_path: str) -> str:
    """Read plain text file"""
    try:
        with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
            return f.read()
    except Exception as e:
        raise ValueError(f"Lỗi đọc TXT: {e}")


# ─── Main Processor ───────────────────────────────────────────
SKILL_KEYWORDS: Dict[str, Dict[str, List[str]]] = {
    "SOA": {
        "soa_LO1": [
            "service oriented architecture", "soa", "service orientation", "service contract",
            "loose coupling", "service registry", "enterprise service bus", "esb",
        ],
        "soa_LO2": [
            "rest", "restful", "api", "http method", "endpoint", "resource", "status code",
            "json", "postman", "openapi", "swagger", "uri",
        ],
        "soa_LO3": ["soap", "wsdl", "web service", "xml", "xsd", "uddi", "envelope", "rpc"],
        "soa_LO4": [
            "microservice", "microservices", "docker", "container", "kubernetes",
            "service mesh", "api gateway", "circuit breaker", "deployment",
        ],
    },
    "QLDA_CNTT": {
        "PLO1": ["project charter", "stakeholder", "wbs", "work breakdown", "scope", "lap ke hoach", "ke hoach du an"],
        "PLO2": ["risk", "risk management", "scope management", "rui ro", "pham vi", "change request", "requirement"],
        "PLO3": ["estimate", "estimation", "cost", "budget", "schedule", "critical path", "pert", "cocomo", "uoc luong", "chi phi", "thoi gian"],
        "PLO4": ["progress", "tracking", "gantt", "earned value", "evm", "report", "monitoring", "tien do", "bao cao"],
    },
    "DBS": {
        "dbs_LO1": [
            "entity relationship", "er diagram", "relational model", "data model",
            "normalization", "schema", "primary key", "foreign key", "mo hinh du lieu",
        ],
        "dbs_LO2": ["sql", "select", "join", "group by", "having", "subquery", "insert", "update", "delete", "stored procedure"],
        "dbs_LO3": ["query optimization", "index", "execution plan", "cost based", "b-tree", "tuning", "toi uu truy van"],
        "dbs_LO4": ["transaction", "acid", "concurrency", "lock", "deadlock", "recovery", "rollback", "commit", "isolation", "giao dich", "phuc hoi"],
    },
    "WEB": {
        "web_LO1": ["html", "semantic", "heading", "form", "table", "metadata"],
        "web_LO2": ["css", "responsive", "flexbox", "grid", "media query", "layout"],
        "web_LO3": ["javascript", "dom", "event listener", "fetch", "async", "promise"],
        "web_LO4": ["accessibility", "a11y", "aria", "keyboard", "contrast", "screen reader"],
    },
}


def _normalize_text(value: str) -> str:
    text = unicodedata.normalize("NFKD", value or "")
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", text.lower())


def detect_skill_from_text(text: str, filename: str = "", subject: str = "") -> Dict[str, Any]:
    """Infer the most likely course skill/LO from parsed teaching material."""
    course = (subject or "").strip().upper()
    candidates = SKILL_KEYWORDS.get(course)
    if not candidates:
        candidates = {skill: words for group in SKILL_KEYWORDS.values() for skill, words in group.items()}

    haystack = _normalize_text(f"{filename} {text[:12000]}")
    scores: Dict[str, float] = {}
    matches: Dict[str, List[str]] = {}

    for skill, keywords in candidates.items():
        score = 0.0
        found: List[str] = []
        for keyword in keywords:
            key = _normalize_text(keyword)
            count = haystack.count(key)
            if count:
                score += count * (2.0 if " " in key else 1.0)
                found.append(keyword)

        lo_token = _normalize_text(skill.split("_")[-1])
        if re.search(rf"\b{re.escape(lo_token)}\b", haystack):
            score += 4.0
            found.append(lo_token.upper())

        if score:
            scores[skill] = score
            matches[skill] = found[:5]

    if not scores:
        fallback = next(iter(candidates), "")
        return {
            "skill_id": fallback,
            "confidence": 0.0,
            "matched_keywords": [],
            "method": "fallback",
            "reason": "No strong keyword match; used first course LO as fallback.",
        }

    ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
    best_skill, best_score = ranked[0]
    runner_up = ranked[1][1] if len(ranked) > 1 else 0.0
    confidence = best_score / (best_score + runner_up + 1.0)
    return {
        "skill_id": best_skill,
        "confidence": round(confidence, 3),
        "matched_keywords": matches.get(best_skill, []),
        "method": "keyword",
        "reason": f"Matched {', '.join(matches.get(best_skill, [])[:3]) or best_skill}.",
    }


def process_document(
    file_path: str,
    doc_id: str,
    filename: str,
    skill_id: str = "",
    subject: str = "",
    uploaded_by: str = "teacher"
) -> Dict[str, Any]:
    """
    Process a document into chunks with metadata.
    Returns: {
        "doc_id": str,
        "filename": str,
        "file_type": str,
        "skill_id": str,
        "subject": str,
        "total_chunks": int,
        "chunks": List[{text, chunk_idx, source_label}]
    }
    """
    ext = Path(file_path).suffix.lower()

    # Parse based on file type
    if ext == '.pdf':
        raw_text = parse_pdf(file_path)
        file_type = 'pdf'
    elif ext in ('.pptx', '.ppt'):
        raw_text = parse_pptx(file_path)
        file_type = 'pptx'
    elif ext in ('.docx', '.doc'):
        raw_text = parse_docx(file_path)
        file_type = 'docx'
    elif ext == '.txt':
        raw_text = parse_txt(file_path)
        file_type = 'txt'
    else:
        raise ValueError(f"Định dạng file không được hỗ trợ: {ext}")

    if not raw_text.strip():
        raise ValueError("Không thể trích xuất nội dung từ file này")

    auto_skill = detect_skill_from_text(raw_text, filename=filename, subject=subject)
    final_skill_id = skill_id if skill_id and skill_id != "__auto__" else auto_skill.get("skill_id", "")

    # Chunk the text. Keep one chunk for short teaching materials so RAG still has context.
    text_chunks = chunk_text(raw_text)
    if not text_chunks and raw_text.strip():
        text_chunks = [raw_text.strip()]

    chunks = []
    for i, chunk_text_item in enumerate(text_chunks):
        chunks.append({
            "text": chunk_text_item,
            "chunk_idx": i,
            "source_label": f"{filename} (chunk {i+1}/{len(text_chunks)})",
            "doc_id": doc_id,
        })

    return {
        "doc_id": doc_id,
        "filename": filename,
        "file_type": file_type,
        "skill_id": final_skill_id,
        "subject": subject,
        "uploaded_by": uploaded_by,
        "total_chunks": len(chunks),
        "total_chars": len(raw_text),
        "chunks": chunks,
        "preview": raw_text[:500] + "..." if len(raw_text) > 500 else raw_text,
        "auto_skill": auto_skill,
        "skill_auto_detected": not (skill_id and skill_id != "__auto__"),
    }


def get_supported_extensions() -> List[str]:
    return ['.pdf', '.pptx', '.ppt', '.docx', '.doc', '.txt']
