from backend.quiz_api import _normalize_and_ground_question
from backend.knowledge_base import search_chunks
from backend.document_processor import process_document


def test_long_document_is_classified_per_chunk_into_multiple_clos(tmp_path):
    sections = [
        "SOA service oriented architecture loose coupling service contract " * 35,
        "RESTful API HTTP method endpoint resource status code OpenAPI " * 35,
        "SOAP WSDL XML XSD web service envelope UDDI " * 35,
        "Microservices Docker Kubernetes API gateway circuit breaker deployment " * 35,
    ]
    source = tmp_path / "soa-book.txt"
    source.write_text("\n\n".join(sections), encoding="utf-8")

    result = process_document(
        str(source), "doc-multi", source.name, "__auto__", "SOA", "teacher"
    )

    assert result["total_chunks"] > 1
    assert len(result["clo_ids"]) >= 3
    assert result["skill_id"] == "MULTI_CLO"
    assert all(chunk.get("clo_id") for chunk in result["chunks"])


def test_retrieval_removes_duplicate_chunks():
    results = search_chunks("REST API HTTP", subject="SOA", top_k=10, min_score=0.01)
    texts = [" ".join(item["text"].lower().split())[:500] for item in results]
    assert results
    assert len(texts) == len(set(texts))
    assert all(item.get("doc_id") and item.get("source_label") for item in results)


def test_quiz_question_is_normalized_and_grounded():
    raw = {
        "question": "Theo tài liệu, RESTful API sử dụng giao thức nào?",
        "options": [
            {"id": "x", "text": "HTTP"},
            {"id": "y", "text": "SMTP"},
            {"id": "z", "text": "FTP"},
            {"id": "w", "text": "Bluetooth"},
        ],
        "correct_answer": "A",
        "explanation": "Tài liệu khẳng định RESTful API là giao diện lập trình dựa trên HTTP.",
        "bloom_level": "invalid-level",
        "difficulty": "impossible",
    }
    sources = [{
        "source_id": "SRC-1", "label": "slide-rest.pdf", "url": "",
        "text": "RESTful API là giao diện lập trình dựa trên HTTP và sử dụng các HTTP method.",
    }]
    result = _normalize_and_ground_question(raw, sources, "soa_LO2", "apply", "hard")
    assert result is not None
    assert [option["id"] for option in result["options"]] == list("ABCD")
    assert result["source_id"] == "SRC-1"
    assert result["bloom_level"] == "apply"
    assert result["difficulty"] == "hard"
    assert "AI Adaptive Quiz" in result["difficulty_reason"]
    assert result["grounding_score"] >= 0.08


def test_quiz_question_without_evidence_is_rejected():
    raw = {
        "question": "Thủ đô của một quốc gia không liên quan là gì?",
        "options": ["Một", "Hai", "Ba", "Bốn"],
        "correct_answer": "A",
        "explanation": "Nội dung này hoàn toàn không xuất hiện trong tài liệu học tập.",
    }
    sources = [{"source_id": "SRC-1", "label": "soa.txt", "text": "REST API dùng HTTP methods."}]
    assert _normalize_and_ground_question(raw, sources, "soa_LO2") is None


def test_duplicate_options_are_rejected():
    raw = {
        "question": "REST API sử dụng giao thức nào theo tài liệu?",
        "options": ["HTTP", "HTTP", "FTP", "SMTP"],
        "correct_answer": "A",
        "explanation": "Theo tài liệu REST API sử dụng HTTP.",
    }
    sources = [{"source_id": "SRC-1", "label": "soa.txt", "text": "REST API sử dụng HTTP."}]
    assert _normalize_and_ground_question(raw, sources, "soa_LO2") is None
