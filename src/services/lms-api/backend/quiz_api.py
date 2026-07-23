"""
quiz_api.py v2 – RAG-enhanced Quiz API với 3 nguồn dữ liệu
Port: 8001

Endpoints:
  POST /quiz/generate          – Sinh quiz thích ứng BKT + RAG context
  GET  /quiz/health            – Health check

  POST /documents/upload       – Upload file (PDF/PPTX/DOCX/TXT)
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
import html
import re
from pathlib import Path, PureWindowsPath
from datetime import datetime
from typing import List, Optional, Dict, Any

from fastapi import FastAPI, HTTPException, File, UploadFile, Form, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

sys.path.insert(0, os.path.dirname(__file__))

BACKEND_DIR = Path(__file__).resolve().parent
SERVICE_DIR = BACKEND_DIR.parent
REPO_ROOT = SERVICE_DIR.parent.parent

for env_file in (
    SERVICE_DIR / ".env",
    REPO_ROOT / "services" / "multiagent" / ".env",
):
    load_dotenv(env_file, override=False)
load_dotenv(override=False)

from document_processor import process_document, get_supported_extensions, detect_skill_from_text
from knowledge_base import (
    add_document, delete_document, list_documents,
    search_chunks, get_knowledge_base_stats,
    add_url_source, update_url_source_status,
    list_url_sources, delete_url_source,
    get_document_content,
)
from web_crawler import (
    crawl_url, is_url_allowed, get_cache_stats,
    search_and_crawl
)
from video_generator import VIDEO_DIR, VIDEO_JOBS, create_video_job, generate_video

# Optional Gemini SDK
try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except Exception:
    GEMINI_AVAILABLE = False

try:
    from openai import OpenAI
    OPENAI_AVAILABLE = True
except Exception:
    OpenAI = None
    OPENAI_AVAILABLE = False

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
UPLOAD_DIR = Path(__file__).parent.parent / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def _call_openai_text(prompt: str) -> str:
    if not (OPENAI_AVAILABLE and OPENAI_API_KEY and OpenAI):
        return ""
    base_url = os.getenv("OPENAI_BASE_URL", "").strip() or None
    client = OpenAI(api_key=OPENAI_API_KEY, base_url=base_url)
    response = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[
            {
                "role": "system",
                "content": "Ban la tro ly giao duc. Tra ve dung dinh dang duoc yeu cau, khong boc markdown neu yeu cau JSON.",
            },
            {"role": "user", "content": prompt},
        ],
        temperature=0.2,
    )
    return response.choices[0].message.content or ""


def _extract_json_object(text: str) -> Dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("LLM response does not contain a JSON object")
    parsed = json.loads(cleaned[start:end + 1])
    if not isinstance(parsed, dict):
        raise ValueError("LLM response JSON is not an object")
    return parsed

app = FastAPI(title="TVU LMS Quiz API v2", version="2.0.0")
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

# ─── Pydantic Models
class SkillState(BaseModel):
    skill_id: str
    p_mastery: float

class QuizGenerateRequest(BaseModel):
    student_id:    str
    student_name:  str
    skill_states:  List[SkillState]
    num_questions: int = 5
    subject:       str = "Phat trien ung dung huong dich vu (SOA)"
    source_mode:   str = "auto"
    course_code:   str = ""
    doc_ids:       List[str] = []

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
    source_label:     str = ""
    source_url:       str = ""
    source_id:        str = ""
    grounding_score:  float = 0.0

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
    context_used:  List[Dict] = []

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

class VideoGenerateRequest(BaseModel):
    doc_id: str
    max_scenes: int = 6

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

# ─── Helpers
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


def _split_mcq_text(raw_text: str) -> tuple[str, List[Dict[str, str]]]:
    """Split Moodle/test_system question text into stem + A/B/C/D options."""
    text = re.sub(r"\s+", " ", str(raw_text or "")).strip()
    if not text:
        return "", []

    matches = list(re.finditer(r"([A-D])\.\s*", text))
    ordered_matches = []
    next_label = "A"
    for match in matches:
        if match.group(1) == next_label:
            ordered_matches.append(match)
            if next_label == "D":
                break
            next_label = chr(ord(next_label) + 1)
    if len(ordered_matches) != 4:
        return text, []

    stem = text[:ordered_matches[0].start()].strip()
    options: List[Dict[str, str]] = []
    for index, match in enumerate(ordered_matches):
        option_id = match.group(1)
        start = match.end()
        end = ordered_matches[index + 1].start() if index < 3 else len(text)
        option_text = text[start:end].strip()
        if option_text:
            options.append({"id": option_id, "text": option_text})
    return stem, options


def _normalize_course_code(value: str) -> str:
    code = str(value or "").strip().upper()
    if code in {"QLDA", "QLDA-CNTT"}:
        return "QLDA_CNTT"
    return code


def _load_real_quiz_questions_from_mongo(request: QuizGenerateRequest, allow_ungraded: bool = False) -> List[QuizQuestion]:
    """Load canonical questions from MongoDB question_bank."""
    try:
        from pymongo import MongoClient
    except Exception:
        return []

    course_code = _normalize_course_code(request.course_code or request.subject)
    if not course_code:
        return []

    try:
        uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
        db_name = os.getenv("MONGO_DATABASE", "mas_lms_learning")
        client = MongoClient(uri, serverSelectionTimeoutMS=2500)
        client.admin.command("ping")
        collection = client[db_name].question_bank
        target_skills = {
            str(s.skill_id).strip().upper()
            for s in request.skill_states
            if str(s.skill_id or "").strip()
        }
        query: Dict[str, Any] = {
            "CourseID": course_code,
            "IsActive": {"$ne": False},
        }
        if not allow_ungraded:
            query["CorrectAnswer"] = {"$exists": True, "$nin": ["", None]}
        if target_skills:
            query["CLOID"] = {"$in": sorted(target_skills)}

        rows = list(
            collection.find(query).sort(
                [("TestID", 1), ("QuestID", 1)]
            ).limit(max(int(request.num_questions or 10) * 3, 30))
        )
    except Exception:
        return []

    questions: List[QuizQuestion] = []
    for row in rows:
        stem = str(row.get("QuestionText") or "").strip()
        options = row.get("Options") or []
        if len(options) != 4:
            stem, options = _split_mcq_text(stem)
        answer = str(row.get("CorrectAnswer") or "").strip()[:1].upper()
        if not stem or len(options) != 4:
            continue
        if answer not in {"A", "B", "C", "D"} and not allow_ungraded:
            continue
        p_mastery = 0.5
        # CLO is the course-level outcome assessed by a course question.
        skill_id = str(row.get("CLOID") or "general")
        for state in request.skill_states:
            if str(state.skill_id).strip().upper() == skill_id.upper():
                p_mastery = state.p_mastery
                break
        questions.append(QuizQuestion(
            id=len(questions) + 1,
            question=stem,
            options=[QuizOption(**option) for option in options],
            correct_answer=answer if answer in {"A", "B", "C", "D"} else "",
            explanation=(
                str(row.get("Explanation") or "").strip()
                or f"Câu hỏi thật từ MongoDB question_bank ({row.get('TestID', '')}/{row.get('QuestID', '')})."
                if answer in {"A", "B", "C", "D"}
                else "Câu hỏi thật từ MongoDB question_bank; chưa có CorrectAnswer nên chỉ dùng ở chế độ luyện tập chưa chấm điểm."
            ),
            bloom_level=get_bloom_for_mastery(p_mastery),
            skill_id=skill_id,
            difficulty=get_difficulty_for_mastery(p_mastery),
            difficulty_reason=(
                "Câu hỏi thật từ question_bank; độ khó hiển thị theo BKT hiện tại."
                if answer in {"A", "B", "C", "D"}
                else "Câu hỏi thật từ QLDA question_bank; chưa chấm điểm vì thiếu CorrectAnswer."
            ),
            source_label=f"MongoDB question_bank · {course_code}",
            source_id=str(row.get("QuestionBankID") or row.get("QuestID") or ""),
            grounding_score=1.0,
        ))
        if len(questions) >= request.num_questions:
            break
    return questions


def _mongo_question_bank_counts(course_code: str) -> Dict[str, int]:
    course = _normalize_course_code(course_code)
    if not course:
        return {"total": 0, "with_correct_answer": 0}
    try:
        from pymongo import MongoClient
        uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
        db_name = os.getenv("MONGO_DATABASE", "mas_lms_learning")
        client = MongoClient(uri, serverSelectionTimeoutMS=2500)
        client.admin.command("ping")
        collection = client[db_name].question_bank
        active_query = {"CourseID": course, "IsActive": {"$ne": False}}
        return {
            "total": int(collection.count_documents(active_query)),
            "with_correct_answer": int(collection.count_documents({
                **active_query,
                "CorrectAnswer": {"$exists": True, "$nin": ["", None]},
            })),
        }
    except Exception:
        return {"total": 0, "with_correct_answer": 0}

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

# ─── RAG answer (grounded) — fallback to returning context blocks if LLM unavailable
async def answer_with_grounded_rag(
    question: str,
    course_code: str,
    skill_id: str,
    top_k: int,
) -> RagAskResponse:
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

    context_blocks = []
    sources = []
    for idx, chunk in enumerate(chunks, start=1):
        source = _rag_source_from_chunk(chunk)
        sources.append(source)
        context_blocks.append(f"[Nguon {idx}: {source['source_label']}]\n{str(chunk.get('text',''))[:1400]}")

    prompt = (
        "Ban la tro ly hoc tap trong LMS. Chi duoc tra loi dua tren CAC NGUON ben duoi.\n\n"
        f"CAU HOI: {question}\n\n"
        "NGUON DA DUOC LUU TRONG HE THONG:\n" + "\n\n".join(context_blocks[:6])
    )

    if GEMINI_AVAILABLE and GEMINI_API_KEY:
        try:
            genai.configure(api_key=GEMINI_API_KEY)
            model = genai.GenerativeModel(GEMINI_MODEL)
            response = model.generate_content(prompt)
            answer = (getattr(response, "text", "") or "").strip()
            if answer:
                return RagAskResponse(answer=answer, grounded=True, sources=[RagSource(**s) for s in sources])
        except Exception:
            pass

    if OPENAI_AVAILABLE and OPENAI_API_KEY:
        try:
            answer = _call_openai_text(prompt).strip()
            if answer:
                return RagAskResponse(answer=answer, grounded=True, sources=[RagSource(**s) for s in sources])
        except Exception:
            pass

    # Fallback: return concatenated context blocks
    fallback_answer = "\n\n".join(context_blocks[:3]) if context_blocks else "Tài liệu hiện có chưa cung cấp đủ thông tin để trả lời."
    return RagAskResponse(
        answer=fallback_answer,
        grounded=True,
        sources=[RagSource(**s) for s in sources],
        message="fallback_no_gemini",
    )

# ─── Build RAG context used for quiz generation
async def build_rag_context(
    skill_states:  List[SkillState],
    subject:       str,
    source_mode:   str,
    avg_mastery:   float,
    course_code:   str = "",
    doc_ids:       Optional[List[str]] = None,
) -> tuple[str, List[Dict]]:
    sources_used = []
    context_parts = []
    seen_chunks = set()
    query = f"{subject} " + " ".join(s.skill_id for s in skill_states)

    if source_mode in ("auto", "documents_only"):
        for skill in skill_states:
            chunks = search_chunks(
                query=f"{subject} {skill.skill_id}",
                subject=course_code or None,
                doc_ids=doc_ids or None,
                top_k=3,
                min_score=0.08,
            )
            for chunk in chunks:
                if chunk.get("score", 0) > 0:
                    fingerprint = re.sub(r"\s+", " ", str(chunk.get("text", ""))).strip().lower()[:500]
                    if fingerprint in seen_chunks: continue
                    seen_chunks.add(fingerprint)
                    source_id = f"SRC-{len(sources_used)+1}"
                    context_parts.append(f"[{source_id} | {chunk['source_label']}]\n{chunk['text']}")
                    sources_used.append({"source_id":source_id,"type":"document","label":chunk['source_label'],"score":chunk['score'],"doc_id":chunk.get("doc_id"),"retrieval_method":chunk.get("retrieval_method"),"text":str(chunk.get("text",""))[:1800]})

    if source_mode in ("auto", "urls_only") and source_mode != "documents_only":
        url_chunks = search_chunks(query=query, subject=course_code or None, source_type="url", doc_ids=doc_ids or None, top_k=3, min_score=0.08)
        for chunk in url_chunks:
            if chunk.get("score", 0) > 0:
                source_id = f"SRC-{len(sources_used)+1}"
                context_parts.append(f"[{source_id} | Web | {chunk['source_label']}]\n{chunk['text']}")
                sources_used.append({"source_id":source_id,"type":"url","label":chunk['source_label'],"score":chunk['score'],"text":str(chunk.get("text",""))[:1800]})

    if (source_mode == "internet" or (source_mode == "auto" and avg_mastery > 0.70 and len(context_parts) < 2)):
        internet_results = await search_and_crawl(query=f"{subject} advanced concepts", max_pages=2, skill_id=skill_states[0].skill_id if skill_states else "")
        for r in internet_results:
            if r.get("text"):
                excerpt = r['text'][:1200]
                context_parts.append(f"[Nguon internet: {r['title']}]\n{excerpt}")
                source_id = f"SRC-{len(sources_used)+1}"
                sources_used.append({"source_id":source_id,"type":"internet","label":r['title'],"url":r.get('url',''),"text":excerpt})

    context_text = "\n\n---\n\n".join(context_parts[:6])
    return context_text, sources_used

# ─── Gemini-based quiz generator with local fallback
async def generate_with_gemini(
    student_name:   str,
    skill_states:   List[SkillState],
    num_questions:  int,
    subject:        str,
    context_text:   str,
    avg_mastery:    float
) -> tuple[List[dict], str, str]:
    skill_info = []
    for s in skill_states:
        skill_info.append({
            "skill_id": s.skill_id,
            "p_mastery": s.p_mastery,
            "bloom_target": get_bloom_for_mastery(s.p_mastery),
            "difficulty": get_difficulty_for_mastery(s.p_mastery)
        })

    has_context = bool(context_text and context_text.strip())
    context_section = ("TAI LIEU THAM KHAO:\n" + context_text[:4000]) if has_context else ""
    prompt = (
        f"Ban la AI giao duc chuyen nghiep. Sinh {num_questions} cau hoi trac nghiem thich ung.\n"
        f"THONG TIN SINH VIEN: Ten: {student_name} Mon hoc: {subject} BKT: {json.dumps(skill_info, ensure_ascii=False)}\n\n"
        + context_section
        + "\nQUY TAC BAT BUOC: chi dung thong tin trong tai lieu; moi cau co dung 4 lua chon khac nhau; dap an phai duy nhat; explanation phai neu can cu; khong tu bia. "
        + "Tra ve JSON thuan co cau truc {\"questions\":[{\"question\":\"...\",\"options\":[{\"id\":\"A\",\"text\":\"...\"},{\"id\":\"B\",\"text\":\"...\"},{\"id\":\"C\",\"text\":\"...\"},{\"id\":\"D\",\"text\":\"...\"}],\"correct_answer\":\"A\",\"explanation\":\"...\",\"bloom_level\":\"understand\",\"skill_id\":\"...\",\"difficulty\":\"medium\",\"difficulty_reason\":\"...\"}],\"ai_assessment\":\"...\",\"adaptive_note\":\"...\"}."
    )

    if GEMINI_AVAILABLE and GEMINI_API_KEY:
        try:
            genai.configure(api_key=GEMINI_API_KEY)
            model = genai.GenerativeModel(GEMINI_MODEL)
            response = model.generate_content(prompt)
            raw = (getattr(response, "text", "") or "").strip()
            parsed = _extract_json_object(raw)
            questions = parsed.get("questions", [])
            if questions:
                return questions, parsed.get("ai_assessment", ""), parsed.get("adaptive_note", "")
        except Exception:
            pass

    # Prefer the working OpenAI/OpenRouter key when configured.
    if OPENAI_AVAILABLE and OPENAI_API_KEY:
        try:
            raw = _call_openai_text(prompt).strip()
            parsed = _extract_json_object(raw)
            questions = parsed.get("questions", [])
            if questions:
                return questions, parsed.get("ai_assessment", ""), parsed.get("adaptive_note", "")
        except Exception:
            pass

    # Try Gemini if available
    if GEMINI_AVAILABLE and GEMINI_API_KEY:
        try:
            genai.configure(api_key=GEMINI_API_KEY)
            model = genai.GenerativeModel(GEMINI_MODEL)
            context_section = ("TAI LIEU THAM KHAO:\n" + context_text[:4000]) if has_context else ""
            prompt = (
                f"Ban la AI giao duc chuyen nghiep. Sinh {num_questions} cau hoi trac nghiem thich ung.\n"
                f"THONG TIN SINH VIEN: Ten: {student_name} Mon hoc: {subject} BKT: {json.dumps(skill_info, ensure_ascii=False)}\n\n"
                + context_section + "\nTra ve JSON thuần{questions, ai_assessment, adaptive_note}"
            )
            response = model.generate_content(prompt)
            raw = (getattr(response, 'text', '') or '').strip()
            try:
                parsed = _extract_json_object(raw)
                return parsed.get('questions', []), parsed.get('ai_assessment', ''), parsed.get('adaptive_note', '')
            except Exception:
                # continue to fallback
                pass
        except Exception:
            pass

    # Local grounded generator: every option is built from retrieved document text.
    if not has_context:
        raise HTTPException(status_code=422, detail="Khong co RAG context tu embedding de tao quiz.")

    context_lines = [
        re.sub(r"\s+", " ", line).strip()
        for line in context_text.splitlines()
        if line.strip() and not line.startswith("[") and line.strip() != "---"
    ]
    sentences = []
    for line in context_lines:
        sentences.extend(
            sentence.strip()
            for sentence in re.split(r"(?<=[.!?])\s+", line)
            if 35 <= len(sentence.strip()) <= 260
        )
    unique_sentences = list(dict.fromkeys(sentences))
    if len(unique_sentences) < 4:
        raise HTTPException(status_code=422, detail="Tai lieu truy hoi khong du noi dung de tao trac nghiem co can cu.")

    grounded_questions = []
    for i in range(num_questions):
        correct_index = i % len(unique_sentences)
        correct = unique_sentences[correct_index]
        distractors = [
            unique_sentences[(correct_index + offset) % len(unique_sentences)]
            for offset in (1, 2, 3)
        ]
        option_texts = [correct, *distractors]
        rotation = i % 4
        option_texts = option_texts[rotation:] + option_texts[:rotation]
        correct_answer = "ABCD"[option_texts.index(correct)]
        skill = skill_states[i % len(skill_states)] if skill_states else None
        grounded_questions.append({
            "question": f"Theo tài liệu được truy hồi bằng embedding, nhận định nào sau đây được tài liệu khẳng định?",
            "options": [{"id": key, "text": value} for key, value in zip("ABCD", option_texts)],
            "correct_answer": correct_answer,
            "explanation": f"Nội dung này xuất hiện trực tiếp trong chunk được truy hồi: {correct}",
            "bloom_level": get_bloom_for_mastery(skill.p_mastery) if skill else "understand",
            "skill_id": skill.skill_id if skill else "general",
            "difficulty": get_difficulty_for_mastery(skill.p_mastery) if skill else "medium",
            "difficulty_reason": "Độ khó thích ứng theo BKT; nội dung lấy từ cosine embedding retrieval.",
            "source_label": "RAG embedding source",
        })
    return grounded_questions, "Câu hỏi được tạo từ các chunk có độ tương đồng embedding cao nhất.", "Không sử dụng dữ liệu mô phỏng."

# ─── Endpoints
@app.post("/quiz/generate", response_model=GeneratedQuiz)
async def generate_quiz(request: QuizGenerateRequest):
    avg_mastery = (sum(s.p_mastery for s in request.skill_states) / len(request.skill_states)) if request.skill_states else 0.5
    context_text, sources_used = await build_rag_context(
        request.skill_states,
        request.subject,
        request.source_mode,
        avg_mastery,
        request.course_code,
        request.doc_ids,
    )

    if not context_text.strip():
        raise HTTPException(status_code=422, detail="Khong tim thay chunk embedding phu hop trong tai lieu cua mon hoc da chon.")

    raw_questions, ai_assessment, adaptive_note = await generate_with_gemini(
        student_name=request.student_name,
        skill_states=request.skill_states,
        num_questions=request.num_questions,
        subject=request.subject,
        context_text=context_text,
        avg_mastery=avg_mastery,
    )

    questions = []
    for i, q in enumerate(raw_questions[:request.num_questions]):
        skill_state = request.skill_states[i % len(request.skill_states)] if request.skill_states else None
        normalized = _normalize_and_ground_question(
            q, sources_used, skill_state.skill_id if skill_state else "general",
            get_bloom_for_mastery(skill_state.p_mastery) if skill_state else "understand",
            get_difficulty_for_mastery(skill_state.p_mastery) if skill_state else "medium",
        )
        if not normalized:
            continue
        questions.append(QuizQuestion(
            id=len(questions)+1,
            question=normalized['question'], options=[QuizOption(**opt) for opt in normalized['options']],
            correct_answer=normalized['correct_answer'], explanation=normalized['explanation'],
            bloom_level=normalized['bloom_level'], skill_id=normalized['skill_id'],
            difficulty=normalized['difficulty'], difficulty_reason=normalized['difficulty_reason'],
            source_label=normalized['source_label'], source_url=normalized['source_url'],
            source_id=normalized['source_id'], grounding_score=normalized['grounding_score']
        ))

    if not questions:
        raise HTTPException(status_code=422, detail="AI khong tao duoc cau hoi dat chuan grounding tu tai lieu da truy hoi.")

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
        context_used=sources_used,
    )

@app.post("/documents/upload")
async def upload_document(
    file:     UploadFile = File(...),
    skill_id: str  = Form(default=""),
    subject:  str  = Form(default=""),
    uploaded_by: str = Form(default="teacher"),
    title: str = Form(default=""),
    doc_type: str = Form(default="document"),
):
    ext = Path(file.filename).suffix.lower()
    if ext == ".ppt":
        raise HTTPException(400, "File .ppt là định dạng PowerPoint cũ. Vui lòng Save As sang .pptx hoặc xuất PDF rồi upload lại.")
    if ext not in get_supported_extensions():
        raise HTTPException(400, f"Dinh dang '{ext}' khong duoc ho tro. Ho tro: {get_supported_extensions()}")

    doc_id = str(uuid.uuid4())[:8]
    tmp_path = UPLOAD_DIR / f"{doc_id}{ext}"
    try:
        content = await file.read()
        if len(content) > 20 * 1024 * 1024:
            raise HTTPException(413, "File qua lon (toi da 20MB)")
        with open(tmp_path, 'wb') as f:
            f.write(content)
        result = process_document(str(tmp_path), doc_id, file.filename, skill_id, subject, uploaded_by)
        resolved_skill_id = result.get("skill_id") or skill_id
        doc_meta = {
            "doc_id": doc_id,
            "filename": file.filename,
            "title": title or file.filename,
            "type": doc_type,
            "file_type": result.get('file_type','file'),
            "skill_id": resolved_skill_id,
            "skill_ids": result.get("skill_ids", []),
            "clo_ids": result.get("clo_ids", []),
            "subject": subject,
            "uploaded_by": uploaded_by,
            "source_type": "document",
            "file_path": str(tmp_path),
            "total_chars": result.get('total_chars',0),
            "auto_skill": result.get("auto_skill"),
            "skill_auto_detected": result.get("skill_auto_detected", False),
            "added_at": datetime.utcnow().isoformat(),
        }
        add_document(doc_meta, result['chunks'])
        return {"success":True, "doc_id":doc_id, "title": title or file.filename, "filename":file.filename, "type": doc_type, "subject": subject, "skill_id": resolved_skill_id, "skill_ids": result.get("skill_ids", []), "clo_ids": result.get("clo_ids", []), "auto_skill": result.get("auto_skill"), "skill_auto_detected": result.get("skill_auto_detected", False), "total_chunks":result['total_chunks'], "total_chars":result['total_chars'], "preview":result.get('preview','')[:300], "message":f"Da xu ly thanh cong: {result['total_chunks']} chunks / {len(result.get('clo_ids', []))} CLO"}
    except HTTPException:
        raise
    except Exception as e:
        if tmp_path.exists():
            tmp_path.unlink()
        raise HTTPException(500, f"Loi xu ly file: {str(e)}")

@app.get("/documents")
def get_documents():
    return list_documents()

@app.delete("/documents/{doc_id}")
def remove_document(doc_id: str):
    if not delete_document(doc_id):
        raise HTTPException(404, "Document not found")
    return {"success": True}

@app.post("/sources/url")
def add_url(req: UrlSourceRequest):
    src_id = add_url_source(req.url, req.title, req.skill_id, req.subject)
    return {"success": True, "src_id": src_id}

@app.get("/sources")
def get_sources():
    return list_url_sources()

@app.delete("/sources/{src_id}")
def remove_source(src_id: str):
    success = delete_url_source(src_id)
    return {"success": success}


@app.get("/kb/stats")
@app.get("/api/kb/stats")
def kb_stats():
    stats = get_knowledge_base_stats()
    stats["url_cache"] = get_cache_stats()
    return stats


@app.post("/sources/{src_id}/crawl")
async def crawl_source(src_id: str):
    sources = list_url_sources()
    src = next((s for s in sources if s["src_id"] == src_id), None)
    if not src:
        raise HTTPException(404, "Source not found")
    
    update_url_source_status(src_id, "crawling")
    text, error = await crawl_url(src["url"])
    if error or not text:
        update_url_source_status(src_id, "error")
        raise HTTPException(500, f"Crawl failed: {error}")
    
    from document_processor import chunk_text
    chunks_text = chunk_text(text)
    if not chunks_text and text:
        chunks_text = [text[:2000]]
        
    chunks = []
    doc_id = str(uuid.uuid4())[:8]
    auto_skill = detect_skill_from_text(text, filename=src.get("title") or src["url"], subject=src.get("subject", ""))
    resolved_skill_id = src.get("skill_id", "")
    if not resolved_skill_id or resolved_skill_id == "__auto__":
        resolved_skill_id = auto_skill.get("skill_id", "")
    for i, c in enumerate(chunks_text):
        chunks.append({
            "text": c,
            "chunk_idx": i,
            "source_label": f"{src['title']} (Web chunk {i+1})",
            "doc_id": doc_id,
            "subject": src.get("subject", ""),
            "course_code": src.get("subject", ""),
            "skill_id": resolved_skill_id,
            "clo_id": resolved_skill_id,
            "clo_confidence": 1.0 if src.get("skill_id") and src.get("skill_id") != "__auto__" else auto_skill.get("confidence", 0.0),
            "clo_method": "teacher_selected_url" if src.get("skill_id") and src.get("skill_id") != "__auto__" else auto_skill.get("method", "auto"),
        })
        
    doc_meta = {
        "doc_id": doc_id,
        "filename": src["title"],
        "file_type": "url",
        "skill_id": resolved_skill_id,
        "subject": src.get("subject", ""),
        "uploaded_by": "crawler",
        "source_type": "url",
        "url": src["url"],
        "total_chars": len(text),
        "auto_skill": auto_skill,
        "skill_auto_detected": not (src.get("skill_id") and src.get("skill_id") != "__auto__"),
    }

    add_document(doc_meta, chunks)
    update_url_source_status(src_id, "crawled", doc_id, resolved_skill_id)
    return {"success": True, "doc_id": doc_id, "skill_id": resolved_skill_id, "auto_skill": auto_skill, "skill_auto_detected": not (src.get("skill_id") and src.get("skill_id") != "__auto__"), "total_chunks": len(chunks)}

def _tokens(value: str) -> set[str]:
    return {
        token for token in re.findall(r"[a-z0-9\u00c0-\u024f\u1e00-\u1eff]+", (value or "").lower())
        if len(token) > 2
    }

def _grounding_score(question: Dict[str, Any], source_text: str) -> float:
    evidence = _tokens(source_text)
    claim = _tokens(f"{question.get('question','')} {question.get('explanation','')}")
    if not evidence or not claim:
        return 0.0
    return round(len(evidence & claim) / max(1, min(len(claim), 35)), 4)

def _normalize_and_ground_question(
    raw: Dict[str, Any], sources: List[Dict[str, Any]], fallback_skill: str,
    target_bloom: Optional[str] = None, target_difficulty: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    question = re.sub(r"\s+", " ", str(raw.get("question", ""))).strip()
    explanation = re.sub(r"\s+", " ", str(raw.get("explanation", ""))).strip()
    if len(question) < 15 or len(explanation) < 15:
        return None

    raw_options = raw.get("options") or raw.get("choices") or []
    options = []
    for index, option in enumerate(raw_options[:4]):
        text = option.get("text", "") if isinstance(option, dict) else str(option)
        text = re.sub(r"^[A-D][.)]\s*", "", text.strip(), flags=re.I)
        options.append({"id": "ABCD"[index], "text": text})
    if len(options) != 4 or any(len(item["text"]) < 2 for item in options):
        return None
    if len({item["text"].casefold() for item in options}) != 4:
        return None

    answer = str(raw.get("correct_answer") or raw.get("answer") or "").strip().upper()[:1]
    if answer not in "ABCD":
        return None

    best_source, best_score = None, 0.0
    for source in sources:
        score = _grounding_score({"question": question, "explanation": explanation}, source.get("text", ""))
        if score > best_score:
            best_source, best_score = source, score
    if not best_source or best_score < 0.08:
        return None

    bloom = str(target_bloom or raw.get("bloom_level", "understand")).lower()
    difficulty = str(target_difficulty or raw.get("difficulty", "medium")).lower()
    return {
        "question": question,
        "options": options,
        "correct_answer": answer,
        "explanation": explanation,
        "bloom_level": bloom if bloom in BLOOM_LEVELS else "understand",
        "skill_id": raw.get("skill_id") or fallback_skill,
        "difficulty": difficulty if difficulty in {"easy", "medium", "hard"} else "medium",
        "difficulty_reason": f"AI Adaptive Quiz chọn mức {difficulty} từ BKT mastery của sinh viên.",
        "source_label": best_source["label"],
        "source_id": best_source["source_id"],
        "source_url": best_source.get("url", ""),
        "grounding_score": best_score,
    }
    
def _public_upload_url(file_path: str = "", source_url: str = "") -> str:
    if source_url and str(source_url).startswith(("http://", "https://")):
        return source_url
    if not file_path:
        return ""
    try:
        path = Path(file_path).resolve()
        upload_root = UPLOAD_DIR.resolve()
        if path.is_relative_to(upload_root):
            return f"/uploads/{path.relative_to(upload_root).as_posix()}"
    except Exception:
        return ""
    return ""


def _is_allowed_rag_file(path: Path) -> bool:
    try:
        resolved = path.resolve()
        allowed_roots = [
            UPLOAD_DIR.resolve(),
            Path(__file__).resolve().parents[2] / "multiagent" / "data" / "uploads",
            Path(__file__).resolve().parents[3] / "data" / "uploads",
        ]
        return any(resolved.is_relative_to(root.resolve()) for root in allowed_roots)
    except Exception:
        return False


def _resolve_rag_file(file_path: str = "", filename: str = "") -> Optional[Path]:
    """Resolve persisted upload paths across Windows host and Linux containers."""
    allowed_roots = [
        UPLOAD_DIR.resolve(),
        (Path(__file__).resolve().parents[2] / "multiagent" / "data" / "uploads").resolve(),
        (Path(__file__).resolve().parents[3] / "data" / "uploads").resolve(),
    ]

    if file_path:
        direct_path = Path(file_path)
        if direct_path.exists() and direct_path.is_file() and _is_allowed_rag_file(direct_path):
            return direct_path.resolve()

    candidate_names = []
    for value in (filename, file_path):
        if not value:
            continue
        # Metadata may contain a Windows absolute path even when running in Linux.
        name = PureWindowsPath(str(value)).name
        if name and name not in candidate_names:
            candidate_names.append(name)

    for root in allowed_roots:
        if not root.exists():
            continue
        for name in candidate_names:
            for candidate in root.rglob(name):
                if candidate.is_file() and _is_allowed_rag_file(candidate):
                    return candidate.resolve()
    return None


def _build_study_guide_html(doc: Dict[str, Any], chunks: List[Dict[str, Any]]) -> str:
    raw_title = str(doc.get("title") or doc.get("filename") or "Học liệu RAG")
    title = html.escape(raw_title)
    source_sections = []
    for index, chunk in enumerate(chunks):
        text = re.sub(r"\s+", " ", str(chunk.get("text", ""))).strip()
        if len(text) < 40:
            continue
        source_sections.append({
            "text": text,
            "label": str(chunk.get("source_label") or f"Đoạn nguồn {index + 1}"),
        })
    full_text = " ".join(item["text"] for item in source_sections)
    sentences = [
        sentence.strip()
        for sentence in re.split(r"(?<=[.!?])\s+|(?=\[Trang\s+\d+\])", full_text)
        if len(sentence.strip()) >= 35
    ]
    summary_sentences = sentences[:6]
    intro = html.escape(" ".join(summary_sentences)[:1800] or "Chưa có đủ nội dung để tạo tài liệu học tập.")

    stop_words = {"trang", "slide", "chuong", "module", "content", "được", "trong", "những", "không", "các", "một", "this", "that", "with", "from", "have", "your", "about"}
    frequency: Dict[str, int] = {}
    display_value: Dict[str, str] = {}
    for token in re.findall(r"[A-Za-zÀ-ỹ][A-Za-zÀ-ỹ0-9_-]{3,}", full_text):
        key = token.casefold()
        if key in stop_words or key.isdigit():
            continue
        frequency[key] = frequency.get(key, 0) + 1
        display_value.setdefault(key, token)
    keyword_values = sorted(frequency, key=lambda key: (-frequency[key], key))[:12]
    keywords = "".join(
        f"<li><strong>{html.escape(display_value[key])}</strong> <span style='color:#64748b'>({frequency[key]} lần trong nguồn)</span></li>"
        for key in keyword_values
    ) or "<li>Đọc tài liệu gốc để bổ sung thuật ngữ.</li>"

    body_parts = []
    for idx, item in enumerate(source_sections[:12], start=1):
        text = item["text"][:2600]
        page_match = re.search(r"\[Trang\s+(\d+)\]", text, flags=re.I)
        heading = f"Phần {idx}"
        if page_match:
            heading += f" · từ trang {page_match.group(1)}"
        body_parts.append(
            f"<section><h3>{heading}</h3><p>{html.escape(text)}</p>"
            f"<small style='color:#64748b'>Nguồn: {html.escape(item['label'])}</small></section>"
        )
    body = "".join(body_parts) or "<p>Chưa có nội dung học tập phù hợp trong kho tri thức.</p>"
    skill = html.escape(str(doc.get("skill_id") or doc.get("subject") or "chưa gắn kỹ năng"))
    chunk_count = len(source_sections)
    estimated_minutes = max(5, round(len(full_text.split()) / 180))
    return (
        f"<article class='rag-study-guide'><h2>{title}</h2>"
        f"<p><strong>Nguồn:</strong> {html.escape(str(doc.get('source_type', 'document')))} | "
        f"<strong>Kỹ năng:</strong> {skill} | <strong>Phạm vi:</strong> {chunk_count} đoạn nguồn | "
        f"<strong>Thời gian đọc:</strong> khoảng {estimated_minutes} phút</p>"
        f"<section><h3>Mục tiêu học tập</h3><ul>"
        f"<li>Giải thích được các khái niệm và luận điểm chính bằng ngôn ngữ của người học.</li>"
        f"<li>Liên hệ từng phần nội dung với kỹ năng/CLO <strong>{skill}</strong> đang được đề xuất.</li>"
        f"<li>Vận dụng kiến thức vào ví dụ, bài tập hoặc tình huống tương tự.</li>"
        f"<li>Đối chiếu câu trả lời với đúng đoạn nguồn thay vì suy đoán ngoài tài liệu.</li>"
        f"</ul></section>"
        f"<section><h3>Tóm tắt có căn cứ</h3><p>{intro}</p></section>"
        f"{body}"
        f"<section><h3>Thuật ngữ và ý cần ghi nhớ</h3><ul>{keywords}</ul></section>"
        f"<section><h3>Câu hỏi tự kiểm tra</h3><ol>"
        f"<li>Ba luận điểm quan trọng nhất của tài liệu là gì? Nêu đoạn nguồn hỗ trợ.</li>"
        f"<li>Nội dung nào liên quan trực tiếp đến kỹ năng/CLO {skill} và liên quan như thế nào?</li>"
        f"<li>Hãy tạo một ví dụ đúng và một phản ví dụ cho khái niệm trung tâm.</li>"
        f"<li>Nếu áp dụng vào bài tập thực hành, bạn sẽ làm các bước nào và kiểm tra kết quả ra sao?</li>"
        f"<li>Phần nào bạn còn chưa chắc? Hãy mở tài liệu gốc và ghi lại trang/đoạn cần xem lại.</li>"
        f"</ol></section>"
        f"</article>"
    )


@app.get("/documents/{doc_id}/content")
@app.get("/api/documents/{doc_id}/content")
def get_rag_document_content(doc_id: str):
    content = get_document_content(doc_id)
    if not content:
        raise HTTPException(404, "Document not found")
    doc = content["document"]
    chunks = content["chunks"]
    public_url = _public_upload_url(doc.get("file_path", ""), doc.get("url", ""))
    resolved_file = _resolve_rag_file(doc.get("file_path", ""), doc.get("filename", ""))
    if not public_url and resolved_file:
        public_url = f"/api/documents/{doc_id}/file"
    return {
        "doc_id": doc_id,
        "document": doc,
        "chunks": [
            {
                "chunk_idx": chunk.get("chunk_idx", index),
                "source_label": chunk.get("source_label", ""),
                "text": str(chunk.get("text", ""))[:2500],
            }
            for index, chunk in enumerate(chunks)
        ],
        "public_url": public_url,
        "study_guide_html": _build_study_guide_html(doc, chunks),
    }


@app.get("/documents/{doc_id}/file")
@app.get("/api/documents/{doc_id}/file")
def get_rag_document_file(doc_id: str):
    content = get_document_content(doc_id)
    if not content:
        raise HTTPException(404, "Document not found")
    document = content["document"]
    file_path = document.get("file_path", "")
    filename = document.get("filename", "")
    if not file_path and not filename:
        raise HTTPException(404, "Document has no local file")
    path = _resolve_rag_file(file_path, filename)
    if path is None:
        raise HTTPException(404, "File not found")
    return FileResponse(str(path), filename=path.name, content_disposition_type="inline")


@app.get("/kb/search")
def kb_search(q: str = Query(...), skill_id: str = Query(default=""), top_k: int = Query(default=5)):
    chunks = search_chunks(query=q, skill_id=skill_id or None, top_k=top_k)
    return {"query": q, "results": [{"text": c['text'][:300], "score": c['score'], "source_label": c['source_label'], "doc_id": c['doc_id']} for c in chunks]}

@app.post("/videos/generate", status_code=202)
def create_document_video(request: VideoGenerateRequest, background_tasks: BackgroundTasks):
    if request.max_scenes < 3 or request.max_scenes > 12: raise HTTPException(400, "max_scenes must be between 3 and 12")
    try: job = create_video_job(request.doc_id, request.max_scenes)
    except ValueError as exc: raise HTTPException(404, str(exc)) from exc
    background_tasks.add_task(generate_video, job["job_id"], request.doc_id, request.max_scenes)
    return job

@app.get("/videos/{job_id}")
def get_document_video_job(job_id: str):
    job = VIDEO_JOBS.get(job_id)
    if job: return job
    manifest = VIDEO_DIR / f"{job_id}.json"
    if manifest.exists(): return {"job_id":job_id,"status":"completed","result":json.loads(manifest.read_text(encoding="utf-8"))}
    raise HTTPException(404, "Video job not found")

@app.get("/videos/{job_id}/file")
def download_document_video(job_id: str):
    output = VIDEO_DIR / f"{job_id}.mp4"
    if not output.exists(): raise HTTPException(404, "Video is not ready")
    return FileResponse(str(output), media_type="video/mp4", filename=f"rag-lesson-{job_id[:8]}.mp4", content_disposition_type="inline")

@app.post("/rag/ask", response_model=RagAskResponse)
@app.post("/api/rag/ask", response_model=RagAskResponse)
async def rag_ask(request: RagAskRequest):
    q = request.question.strip()
    if len(q) < 3:
        raise HTTPException(400, "Question is too short")
    if len(q) > 1000:
        raise HTTPException(400, "Question is too long")
    return await answer_with_grounded_rag(question=q, course_code=request.course_code.upper(), skill_id=request.skill_id.strip(), top_k=request.top_k)

@app.get("/quiz/health")
def health():
    kb_stats_data = get_knowledge_base_stats()
    return {"status":"ok","openai_available":OPENAI_AVAILABLE,"openai_configured":bool(OPENAI_API_KEY),"openai_base_url_configured":bool(os.getenv("OPENAI_BASE_URL", "").strip()),"gemini_available":GEMINI_AVAILABLE,"gemini_configured":bool(GEMINI_API_KEY),"total_documents":kb_stats_data.get('total_documents',0),"total_chunks":kb_stats_data.get('total_chunks',0),"timestamp":datetime.utcnow().isoformat()}

@app.get("/")
def root():
    return {"name":"TVU LMS Quiz API v2","version":"2.0.0","docs":"/docs"}

if __name__ == "__main__":
    import uvicorn
    print("="*55)
    print("[AI] TVU LMS Quiz API v2 - RAG-Enhanced")
    print("="*55)
    print(f"Gemini available: {GEMINI_AVAILABLE} configured: {bool(GEMINI_API_KEY)}")
    print("[>>] http://localhost:8001/docs")
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=False)
