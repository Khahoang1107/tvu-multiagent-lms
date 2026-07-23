"""Import teacher-authored multiple-choice text files into MongoDB question_bank."""

from __future__ import annotations

import argparse
import hashlib
import re
from datetime import datetime, timezone
from pathlib import Path

from pymongo import ASCENDING, MongoClient, UpdateOne


QUESTION_RE = re.compile(
    r"(?ms)^Câu\s+(\d+)\s*[\.:]\s*(.*?)\n"
    r"A\.\s*(.*?)\nB\.\s*(.*?)\nC\.\s*(.*?)\nD\.\s*(.*?)\n+"
    r"Đáp\s+án\s*:\s*([A-D])\s*(?=\n|$)"
)
TEST_RE = re.compile(r"ĐỀ\s+KIỂM\s+TRA\s+SỐ\s+(\d+)", re.IGNORECASE)


def clean(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def fingerprint(question: str, options: list[dict[str, str]]) -> str:
    canonical = "|".join(
        [question.casefold(), *(option["text"].casefold() for option in options)]
    )
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def parse_file(path: Path, course: str) -> list[dict]:
    text = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    test_match = TEST_RE.search(text)
    if not test_match:
        raise ValueError(f"{path}: không tìm thấy số đề")
    test_number = int(test_match.group(1))
    test_id = f"{course}_TEST_{test_number:02d}"
    matches = list(QUESTION_RE.finditer(text))
    if len(matches) != 40:
        raise ValueError(f"{path}: có {len(matches)} câu, yêu cầu đúng 40")

    numbers = [int(match.group(1)) for match in matches]
    if numbers != list(range(1, 41)):
        raise ValueError(f"{path}: số câu phải liên tục từ 1 đến 40")

    now = datetime.now(timezone.utc).isoformat()
    records = []
    for match in matches:
        number = int(match.group(1))
        question = clean(match.group(2))
        options = [
            {"id": label, "text": clean(match.group(index))}
            for index, label in zip(range(3, 7), "ABCD")
        ]
        answer = match.group(7).upper()
        quest_id = f"Q{number:03d}"
        records.append(
            {
                "QuestionBankID": f"{course}:{test_id}:{quest_id}",
                "CourseID": course,
                "TestID": test_id,
                "QuestID": quest_id,
                "QuestionText": question,
                "Options": options,
                "CorrectAnswer": answer,
                "CLOID": "UNCLASSIFIED",
                "CLOName": "Chưa phân loại theo chuẩn đầu ra học phần",
                "Explanation": None,
                "Difficulty": None,
                "BloomLevel": None,
                "IsActive": True,
                "ValidationStatus": "ready",
                "Source": "teacher_import",
                "SchemaVersion": 2,
                "Fingerprint": fingerprint(question, options),
                "created_at": now,
                "updated_at": now,
            }
        )
    return records


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("files", nargs="+", type=Path)
    parser.add_argument("--course", required=True)
    parser.add_argument("--uri", default="mongodb://localhost:27017")
    parser.add_argument("--database", default="mas_lms_learning")
    args = parser.parse_args()

    course = args.course.strip().upper()
    records = [record for path in args.files for record in parse_file(path, course)]
    keys = {(r["CourseID"], r["TestID"], r["QuestID"]) for r in records}
    fingerprints = {r["Fingerprint"] for r in records}
    if len(keys) != len(records):
        raise ValueError("Phát hiện trùng CourseID/TestID/QuestID trong dữ liệu nhập")
    if len(fingerprints) != len(records):
        raise ValueError("Phát hiện câu hỏi trùng nội dung trong dữ liệu nhập")

    client = MongoClient(args.uri, serverSelectionTimeoutMS=3000)
    client.admin.command("ping")
    collection = client[args.database].question_bank
    operations = [
        UpdateOne(
            {
                "CourseID": record["CourseID"],
                "TestID": record["TestID"],
                "QuestID": record["QuestID"],
            },
            {"$set": record},
            upsert=True,
        )
        for record in records
    ]
    result = collection.bulk_write(operations, ordered=False)
    collection.create_index(
        [("CourseID", ASCENDING), ("TestID", ASCENDING), ("QuestID", ASCENDING)],
        unique=True,
        name="uq_question_bank_course_test_question",
    )
    collection.create_index("QuestionBankID", unique=True, name="uq_question_bank_id")

    print(
        {
            "course": course,
            "parsed": len(records),
            "inserted": result.upserted_count,
            "updated": result.modified_count,
            "stored": collection.count_documents({"CourseID": course}),
            "ready": collection.count_documents(
                {"CourseID": course, "ValidationStatus": "ready"}
            ),
        }
    )


if __name__ == "__main__":
    main()
