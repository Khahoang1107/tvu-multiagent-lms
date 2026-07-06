"""Apply the manually reviewed answer key to the QLDA question bank."""

from __future__ import annotations

from datetime import datetime, timezone

from pymongo import MongoClient, UpdateOne


ANSWER_KEYS = {
    "QLDA_TEST_01": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "QLDA_TEST_02": "BBBABBBCBDBABBBBBBBBBBBBBCBCACBBABBBBBAB",
    "QLDA_TEST_03": (
        "AAABBABBAB"
        "BABBBABABA"
        "BAABABAABB"
        "BCBBABABBB"
    ),
    "QLDA_TEST_04": "BBBBABBBBBBBBBBBBBABBBBABBBAABBCBABBABBB",
}


def main() -> None:
    client = MongoClient("mongodb://localhost:27017", serverSelectionTimeoutMS=3000)
    client.admin.command("ping")
    collection = client.mas_lms_learning.question_bank
    now = datetime.now(timezone.utc).isoformat()
    operations = []

    for test_id, answers in ANSWER_KEYS.items():
        if len(answers) != 40 or any(answer not in "ABCD" for answer in answers):
            raise ValueError(f"Khóa đáp án {test_id} không hợp lệ: {len(answers)} ký tự")
        for number, answer in enumerate(answers, start=1):
            quest_id = f"Q{number:02d}"
            operations.append(
                UpdateOne(
                    {
                        "CourseID": "QLDA_CNTT",
                        "TestID": test_id,
                        "QuestID": quest_id,
                    },
                    {
                        "$set": {
                            "CorrectAnswer": answer,
                            "ValidationStatus": "ready",
                            "AnswerSource": "manual_content_review",
                            "AnswerReviewedAt": now,
                            "updated_at": now,
                        }
                    },
                )
            )

    result = collection.bulk_write(operations, ordered=True)
    if result.matched_count != 160:
        raise RuntimeError(
            f"Chỉ tìm thấy {result.matched_count}/160 câu; đã dừng xác nhận hoàn tất"
        )
    print(
        {
            "matched": result.matched_count,
            "modified": result.modified_count,
            "ready": collection.count_documents(
                {"CourseID": "QLDA_CNTT", "ValidationStatus": "ready"}
            ),
            "missing_answer": collection.count_documents(
                {
                    "CourseID": "QLDA_CNTT",
                    "CorrectAnswer": {"$nin": ["A", "B", "C", "D"]},
                }
            ),
        }
    )


if __name__ == "__main__":
    main()
