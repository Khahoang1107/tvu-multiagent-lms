"""Rename course question-bank outcome fields from PLO to CLO."""

from __future__ import annotations

import argparse

from pymongo import ASCENDING, MongoClient, UpdateOne


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--uri", default="mongodb://localhost:27017")
    parser.add_argument("--database", default="mas_lms_learning")
    args = parser.parse_args()

    client = MongoClient(args.uri, serverSelectionTimeoutMS=3000)
    client.admin.command("ping")
    collection = client[args.database].question_bank
    rows = list(
        collection.find(
            {},
            {
                "_id": 1,
                "PLOID": 1,
                "PLOName": 1,
                "CLOID": 1,
                "CLOName": 1,
            },
        )
    )
    operations = []
    for row in rows:
        clo_id = row.get("CLOID") or row.get("PLOID") or "UNCLASSIFIED"
        clo_name = (
            row.get("CLOName")
            or row.get("PLOName")
            or (
                "Chưa phân loại theo chuẩn đầu ra học phần"
                if clo_id in {"UNKNOWN", "UNCLASSIFIED"}
                else clo_id
            )
        )
        operations.append(
            UpdateOne(
                {"_id": row["_id"]},
                {
                    "$set": {"CLOID": clo_id, "CLOName": clo_name},
                    "$unset": {"PLOID": "", "PLOName": ""},
                },
            )
        )

    if operations:
        collection.bulk_write(operations, ordered=False)
    collection.create_index(
        [("CourseID", ASCENDING), ("CLOID", ASCENDING), ("IsActive", ASCENDING)],
        name="ix_question_bank_course_clo_active",
    )
    if "ix_question_bank_course_plo_active" in collection.index_information():
        collection.drop_index("ix_question_bank_course_plo_active")

    print(
        {
            "documents": len(rows),
            "with_clo": collection.count_documents({"CLOID": {"$exists": True}}),
            "legacy_plo_fields": collection.count_documents(
                {"$or": [{"PLOID": {"$exists": True}}, {"PLOName": {"$exists": True}}]}
            ),
        }
    )


if __name__ == "__main__":
    main()
