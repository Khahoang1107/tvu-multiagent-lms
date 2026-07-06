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
    if Path(file_path).suffix.lower() == ".ppt":
        raise ValueError("File .ppt cũ cần chuyển sang .pptx hoặc PDF trước khi upload.")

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
        "CLO1": ["project", "du an", "project charter", "stakeholder", "life cycle", "sdlc", "khoi tao", "muc tieu"],
        "CLO2": ["communication", "giao tiep", "truyen thong", "lang nghe", "thuyet trinh", "xung dot", "dam phan", "bao cao"],
        "CLO3": ["estimate", "estimation", "function point", "cocomo", "loc", "effort", "uoc luong", "diem chuc nang", "nguoi ngay", "chi phi", "ngan sach"],
        "CLO4": ["schedule", "critical path", "pert", "cpm", "gantt", "float", "slack", "lap lich", "lich bieu", "so do mang", "tien do", "duong gang", "tha noi"],
        "CLO5": ["monitoring", "control", "earned value", "planned value", "evm", "cpi", "spi", "pv", "ev", "ac", "gia tri thu duoc", "chi so thuc hien", "bien dong chi phi", "giam sat", "kiem soat du an", "bao cao tien do", "bao cao tuan", "dieu chinh ke hoach"],
        "CLO6": ["scope", "wbs", "work breakdown", "quality", "integration", "change control", "pham vi", "chat luong", "pareto", "tich hop", "ban dieu khien thay doi", "ccb"],
        "CLO7": ["resource", "risk", "microsoft project", "ms project", "herzberg", "maslow", "nhan luc", "tai nguyen", "rui ro"],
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


def detect_skill_from_text(
    text: str,
    filename: str = "",
    subject: str = "",
    allow_fallback: bool = True,
) -> Dict[str, Any]:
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
            # Short outcome acronyms such as EV/AC/PV must match whole words;
            # substring counting would classify ordinary Vietnamese text as EVM.
            count = (
                len(re.findall(rf"\b{re.escape(key)}\b", haystack))
                if len(key) <= 3
                else haystack.count(key)
            )
            if count:
                phrase_weight = 1.0 + min(key.count(" "), 4)
                score += count * phrase_weight
                found.append(keyword)

        lo_token = _normalize_text(skill.split("_")[-1])
        if re.search(rf"\b{re.escape(lo_token)}\b", haystack):
            score += 4.0
            found.append(lo_token.upper())

        if score:
            scores[skill] = score
            matches[skill] = found[:5]

    if not scores:
        fallback = next(iter(candidates), "") if allow_fallback else ""
        return {
            "skill_id": fallback,
            "confidence": 0.0,
            "matched_keywords": [],
            "method": "fallback" if fallback else "unclassified",
            "reason": (
                "No strong keyword match; used first course CLO as fallback."
                if fallback
                else "No strong keyword match in this chunk."
            ),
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
    is_auto = not (skill_id and skill_id != "__auto__")

    # Chunk the text. Keep one chunk for short teaching materials so RAG still has context.
    text_chunks = chunk_text(raw_text)
    if not text_chunks and raw_text.strip():
        text_chunks = [raw_text.strip()]

    chunk_analyses = []
    for chunk_text_item in text_chunks:
        if is_auto:
            chunk_analyses.append(detect_skill_from_text(
                chunk_text_item, subject=subject, allow_fallback=False
            ))
        else:
            chunk_analyses.append({
                "skill_id": skill_id, "confidence": 1.0,
                "matched_keywords": [], "method": "teacher_selected",
                "reason": "CLO selected by teacher.",
            })

    classified_positions = [
        index for index, item in enumerate(chunk_analyses) if item.get("skill_id")
    ]
    document_fallback = auto_skill.get("skill_id", "")
    for index, item in enumerate(chunk_analyses):
        if item.get("skill_id"):
            continue
        if classified_positions:
            nearest = min(classified_positions, key=lambda pos: abs(pos - index))
            inherited = chunk_analyses[nearest]
            item.update({
                "skill_id": inherited.get("skill_id", ""),
                "confidence": 0.25,
                "method": "section_inheritance",
                "reason": f"Inherited from neighboring chunk {nearest + 1}.",
            })
        else:
            item.update({"skill_id": document_fallback, "confidence": 0.0})

    chunks = []
    for i, (chunk_text_item, chunk_auto) in enumerate(zip(text_chunks, chunk_analyses)):
        chunk_skill_id = chunk_auto.get("skill_id", "")
        chunks.append({
            "text": chunk_text_item,
            "chunk_idx": i,
            "source_label": f"{filename} (chunk {i+1}/{len(text_chunks)})",
            "doc_id": doc_id,
            "skill_id": chunk_skill_id,
            "clo_id": chunk_skill_id,
            "clo_confidence": chunk_auto.get("confidence", 0.0),
            "clo_method": chunk_auto.get("method", "unclassified"),
            "matched_keywords": chunk_auto.get("matched_keywords", []),
        })

    skill_ids = list(dict.fromkeys(
        chunk.get("skill_id") for chunk in chunks if chunk.get("skill_id")
    ))
    final_skill_id = skill_ids[0] if len(skill_ids) == 1 else "MULTI_CLO"

    return {
        "doc_id": doc_id,
        "filename": filename,
        "file_type": file_type,
        "skill_id": final_skill_id,
        "skill_ids": skill_ids,
        "clo_ids": skill_ids,
        "subject": subject,
        "uploaded_by": uploaded_by,
        "total_chunks": len(chunks),
        "total_chars": len(raw_text),
        "chunks": chunks,
        "preview": raw_text[:500] + "..." if len(raw_text) > 500 else raw_text,
        "auto_skill": auto_skill,
        "skill_auto_detected": is_auto,
    }


def get_supported_extensions() -> List[str]:
    return ['.pdf', '.pptx', '.docx', '.txt']
