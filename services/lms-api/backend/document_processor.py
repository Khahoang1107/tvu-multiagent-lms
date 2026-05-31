"""
document_processor.py – Parse PDF/PPTX/DOCX thành chunks text
"""

import re
import os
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
        raise ImportError("python-pptx chưa được cài: pip install python-pptx")
    except Exception as e:
        raise ValueError(f"Lỗi đọc PPTX: {e}")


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

    # Chunk the text
    text_chunks = chunk_text(raw_text)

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
        "skill_id": skill_id,
        "subject": subject,
        "uploaded_by": uploaded_by,
        "total_chunks": len(chunks),
        "total_chars": len(raw_text),
        "chunks": chunks,
        "preview": raw_text[:500] + "..." if len(raw_text) > 500 else raw_text
    }


def get_supported_extensions() -> List[str]:
    return ['.pdf', '.pptx', '.ppt', '.docx', '.doc', '.txt']
