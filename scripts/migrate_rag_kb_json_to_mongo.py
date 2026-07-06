"""Migrate RAG JSON knowledge base into MongoDB collections.

Collections:
- mas_lms_learning.rag_documents
- mas_lms_learning.rag_chunks
- mas_lms_learning.rag_sources
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from pymongo import ASCENDING, MongoClient, ReplaceOne


def strip_id(row: dict) -> dict:
    row = dict(row)
    row.pop("_id", None)
    return row


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--uri", default="mongodb://localhost:27017")
    parser.add_argument("--database", default="mas_lms_learning")
    parser.add_argument(
        "--kb-json",
        default="services/lms-api/data/knowledge_base.json",
        type=Path,
    )
    parser.add_argument(
        "--sources-json",
        default="services/lms-api/data/sources.json",
        type=Path,
    )
    parser.add_argument("--replace", action="store_true", help="Drop existing RAG Mongo collections first.")
    args = parser.parse_args()

    if not args.kb_json.exists():
        raise FileNotFoundError(args.kb_json)

    kb = json.loads(args.kb_json.read_text(encoding="utf-8"))
    documents = [
        strip_id(doc)
        for doc in (kb.get("documents") or {}).values()
        if doc.get("doc_id")
    ]
    chunks = [
        strip_id(chunk)
        for chunk in (kb.get("chunks") or [])
        if chunk.get("doc_id") is not None
    ]

    sources = []
    if args.sources_json.exists():
        source_data = json.loads(args.sources_json.read_text(encoding="utf-8"))
        sources = [
            strip_id(source)
            for source in (source_data.get("sources") or [])
            if source.get("src_id")
        ]

    client = MongoClient(args.uri, serverSelectionTimeoutMS=3000)
    client.admin.command("ping")
    db = client[args.database]

    if args.replace:
        db.rag_documents.delete_many({})
        db.rag_chunks.delete_many({})
        db.rag_sources.delete_many({})

    db.rag_documents.create_index("doc_id", unique=True, name="uq_rag_document_doc_id")
    db.rag_documents.create_index([("subject", ASCENDING), ("skill_id", ASCENDING)], name="idx_rag_document_subject_skill")
    db.rag_chunks.create_index([("doc_id", ASCENDING), ("chunk_idx", ASCENDING)], unique=True, name="uq_rag_chunk_doc_chunk")
    db.rag_chunks.create_index([("subject", ASCENDING), ("skill_id", ASCENDING), ("clo_id", ASCENDING)], name="idx_rag_chunk_subject_skill_clo")
    db.rag_sources.create_index("src_id", unique=True, name="uq_rag_source_src_id")

    if documents:
        db.rag_documents.bulk_write(
            [ReplaceOne({"doc_id": doc["doc_id"]}, doc, upsert=True) for doc in documents],
            ordered=False,
        )
    if chunks:
        doc_ids = sorted({chunk["doc_id"] for chunk in chunks})
        db.rag_chunks.delete_many({"doc_id": {"$in": doc_ids}})
        db.rag_chunks.insert_many(chunks, ordered=False)
    if sources:
        db.rag_sources.bulk_write(
            [ReplaceOne({"src_id": source["src_id"]}, source, upsert=True) for source in sources],
            ordered=False,
        )

    print(
        {
            "database": args.database,
            "rag_documents": db.rag_documents.count_documents({}),
            "rag_chunks": db.rag_chunks.count_documents({}),
            "rag_sources": db.rag_sources.count_documents({}),
            "migrated_documents": len(documents),
            "migrated_chunks": len(chunks),
            "migrated_sources": len(sources),
        }
    )


if __name__ == "__main__":
    main()
