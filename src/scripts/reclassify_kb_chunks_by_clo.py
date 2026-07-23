"""Reclassify existing long RAG documents at chunk level by course CLO."""

from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "services" / "lms-api" / "backend"
sys.path.insert(0, str(BACKEND))

from document_processor import detect_skill_from_text  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--course", default="QLDA_CNTT")
    parser.add_argument("--min-chunks", type=int, default=2)
    args = parser.parse_args()

    kb_path = ROOT / "services" / "lms-api" / "data" / "knowledge_base.json"
    data = json.loads(kb_path.read_text(encoding="utf-8"))
    documents = data.get("documents", {})
    chunks = data.get("chunks", [])
    changed_docs = {}

    for doc_id, document in documents.items():
        subject = str(document.get("subject") or "").upper()
        doc_chunks = [chunk for chunk in chunks if chunk.get("doc_id") == doc_id]
        if subject != args.course.upper() or len(doc_chunks) < args.min_chunks:
            continue

        analyses = [
            detect_skill_from_text(
                str(chunk.get("text") or ""),
                subject=subject,
                allow_fallback=False,
            )
            for chunk in doc_chunks
        ]
        classified = [index for index, item in enumerate(analyses) if item.get("skill_id")]
        fallback = detect_skill_from_text(
            " ".join(str(chunk.get("text") or "") for chunk in doc_chunks),
            filename=str(document.get("filename") or ""),
            subject=subject,
        ).get("skill_id", "")

        for index, (chunk, analysis) in enumerate(zip(doc_chunks, analyses)):
            if not analysis.get("skill_id") and classified:
                nearest = min(classified, key=lambda pos: abs(pos - index))
                analysis = {
                    **analyses[nearest],
                    "confidence": 0.25,
                    "method": "section_inheritance",
                }
            clo_id = analysis.get("skill_id") or fallback
            chunk.update({
                "skill_id": clo_id,
                "clo_id": clo_id,
                "clo_confidence": analysis.get("confidence", 0.0),
                "clo_method": analysis.get("method", "fallback"),
                "matched_keywords": analysis.get("matched_keywords", []),
            })

        counts = Counter(chunk.get("clo_id") for chunk in doc_chunks if chunk.get("clo_id"))
        clo_ids = sorted(counts)
        document.update({
            "skill_id": clo_ids[0] if len(clo_ids) == 1 else "MULTI_CLO",
            "skill_ids": clo_ids,
            "clo_ids": clo_ids,
            "clo_distribution": dict(counts),
            "skill_auto_detected": True,
        })
        changed_docs[doc_id] = {
            "filename": document.get("filename"),
            "chunks": len(doc_chunks),
            "clo_distribution": dict(counts),
        }

    kb_path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print({"course": args.course, "documents": changed_docs})


if __name__ == "__main__":
    main()
