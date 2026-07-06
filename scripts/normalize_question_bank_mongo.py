"""Normalize question content out of test_system into question_bank.

question_bank contains one canonical document per CourseID/TestID/QuestID.
test_system remains the per-student attempt/result collection and references
the canonical question through QuestionBankID.
"""

from __future__ import annotations

import argparse
import hashlib
import re
from datetime import datetime, timezone
from typing import Any

from pymongo import ASCENDING, MongoClient, UpdateMany, UpdateOne


def split_mcq(raw_text: str) -> tuple[str, list[dict[str, str]]]:
    text = re.sub(r"\s+", " ", str(raw_text or "")).strip()
    if not text:
        return "", []

    # Select the first ordered A -> B -> C -> D sequence. Out-of-order tokens
    # inside option text (for example "D. 500" before the C label) are skipped.
    markers = list(re.finditer(r"([A-D])\.\s*", text))
    ordered: list[re.Match[str]] = []
    next_label = "A"
    for marker in markers:
        if marker.group(1) == next_label:
            ordered.append(marker)
            if next_label == "D":
                break
            next_label = chr(ord(next_label) + 1)
    if len(ordered) != 4:
        return text, []

    stem = text[: ordered[0].start()].strip()
    options = []
    for index, marker in enumerate(ordered):
        end = ordered[index + 1].start() if index < 3 else len(text)
        options.append(
            {
                "id": marker.group(1),
                "text": text[marker.end() : end].strip(),
            }
        )
    if not stem or any(not item["text"] for item in options):
        return text, []
    return stem, options


def bank_id(course_id: str, test_id: str, question_id: str) -> str:
    return f"{course_id}:{test_id}:{question_id}"


def fingerprint(question: str, options: list[dict[str, str]]) -> str:
    canonical = "|".join(
        [question.casefold(), *(item["text"].casefold() for item in options)]
    )
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--uri", default="mongodb://localhost:27017")
    parser.add_argument("--database", default="mas_lms_learning")
    parser.add_argument("--course", default="QLDA_CNTT")
    parser.add_argument(
        "--normalize-attempts",
        action="store_true",
        help="Remove duplicated question content from test_system after migration.",
    )
    args = parser.parse_args()

    client = MongoClient(args.uri, serverSelectionTimeoutMS=3000)
    client.admin.command("ping")
    db = client[args.database]
    now = datetime.now(timezone.utc).isoformat()

    rows = list(
        db.test_system.aggregate(
            [
                {"$match": {"CourseID": args.course}},
                {
                    "$group": {
                        "_id": {
                            "CourseID": "$CourseID",
                            "TestID": "$TestID",
                            "QuestID": "$QuestID",
                        },
                        "Questtext": {"$first": "$Questtext"},
                        "PLOID": {"$first": "$PLOID"},
                        "PLOName": {"$first": "$PLOName"},
                        "CorrectAnswer": {"$first": "$CorrectAnswer"},
                        "created_at": {"$min": "$created_at"},
                    }
                },
                {"$sort": {"_id.TestID": 1, "_id.QuestID": 1}},
            ]
        )
    )

    bank_ops: list[UpdateOne] = []
    attempt_ops: list[UpdateMany] = []
    complete = 0
    gradable = 0
    for row in rows:
        key = row["_id"]
        existing = db.question_bank.find_one(
            {
                "CourseID": key["CourseID"],
                "TestID": key["TestID"],
                "QuestID": key["QuestID"],
            }
        )
        raw_question = row.get("Questtext") or (existing or {}).get("QuestionText", "")
        existing_options = (existing or {}).get("Options") or []
        if existing_options:
            question = str(raw_question).strip()
            options = existing_options
        else:
            question, options = split_mcq(raw_question)
        correct = str(
            row.get("CorrectAnswer") or (existing or {}).get("CorrectAnswer") or ""
        ).strip().upper()[:1]
        if correct not in {"A", "B", "C", "D"}:
            correct = None
        parse_complete = len(options) == 4
        complete += int(parse_complete)
        gradable += int(parse_complete and correct is not None)
        canonical_id = bank_id(key["CourseID"], key["TestID"], key["QuestID"])
        document: dict[str, Any] = {
            "QuestionBankID": canonical_id,
            "CourseID": key["CourseID"],
            "TestID": key["TestID"],
            "QuestID": key["QuestID"],
            "CLOID": row.get("CLOID") or row.get("PLOID") or "UNKNOWN",
            "CLOName": (
                row.get("CLOName")
                or row.get("PLOName")
                or row.get("CLOID")
                or row.get("PLOID")
                or "UNKNOWN"
            ),
            "QuestionText": question,
            "Options": options,
            "CorrectAnswer": correct,
            "Explanation": None,
            "Difficulty": None,
            "BloomLevel": None,
            "IsActive": True,
            "ValidationStatus": (
                "ready"
                if parse_complete and correct
                else "missing_answer"
                if parse_complete
                else "invalid_options"
            ),
            "SchemaVersion": 2,
            "Source": "migrated_from_test_system",
            "Fingerprint": fingerprint(question, options),
            "created_at": row.get("created_at") or now,
            "updated_at": now,
        }
        bank_ops.append(
            UpdateOne(
                {
                    "CourseID": key["CourseID"],
                    "TestID": key["TestID"],
                    "QuestID": key["QuestID"],
                },
                {"$set": document},
                upsert=True,
            )
        )

        if args.normalize_attempts:
            attempt_ops.append(
                UpdateMany(
                    {
                        "CourseID": key["CourseID"],
                        "TestID": key["TestID"],
                        "QuestID": key["QuestID"],
                    },
                    {
                        "$set": {
                            "QuestionBankID": canonical_id,
                            "SchemaVersion": 2,
                            "updated_at": now,
                        },
                        "$unset": {
                            "Questtext": "",
                            "CorrectAnswer": "",
                        },
                    },
                )
            )

    if bank_ops:
        db.question_bank.bulk_write(bank_ops, ordered=False)
    if attempt_ops:
        db.test_system.bulk_write(attempt_ops, ordered=False)

    db.question_bank.create_index(
        [("CourseID", ASCENDING), ("TestID", ASCENDING), ("QuestID", ASCENDING)],
        unique=True,
        name="uq_question_bank_course_test_question",
    )
    db.question_bank.create_index(
        "QuestionBankID",
        unique=True,
        name="uq_question_bank_id",
    )
    db.question_bank.create_index(
        [("CourseID", ASCENDING), ("CLOID", ASCENDING), ("IsActive", ASCENDING)],
        name="ix_question_bank_course_clo_active",
    )
    db.question_bank.create_index(
        [("CourseID", ASCENDING), ("Fingerprint", ASCENDING)],
        name="ix_question_bank_course_fingerprint",
    )

    print(
        {
            "course": args.course,
            "source_unique_questions": len(rows),
            "question_bank_documents": db.question_bank.count_documents(
                {"CourseID": args.course}
            ),
            "complete_options": complete,
            "gradable": gradable,
            "attempts_normalized": (
                db.test_system.count_documents(
                    {"CourseID": args.course, "SchemaVersion": 2}
                )
                if args.normalize_attempts
                else 0
            ),
        }
    )


if __name__ == "__main__":
    main()
