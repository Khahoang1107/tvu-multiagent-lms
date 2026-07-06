"""Migrate course-outcome terminology from PLO to CLO in every Mongo collection."""

from __future__ import annotations

import argparse
import re
from typing import Any

from pymongo import MongoClient, ReplaceOne


KEY_MAP = {
    "PLOID": "CLOID",
    "PLOName": "CLOName",
    "plo_id": "clo_id",
    "plo_name": "clo_name",
    "related_plos": "related_clos",
    "weak_plos": "weak_clos",
    "plos": "clos",
    "ploStats": "cloStats",
}
PLO_TOKEN = re.compile(r"(?<![A-Za-z])PLO(?=\d|\b)")


def migrate_value(value: Any) -> Any:
    if isinstance(value, dict):
        migrated = {}
        for key, item in value.items():
            new_key = KEY_MAP.get(key, key)
            if new_key in migrated and key != new_key:
                continue
            migrated[new_key] = migrate_value(item)
        return migrated
    if isinstance(value, list):
        return [migrate_value(item) for item in value]
    if isinstance(value, str):
        return PLO_TOKEN.sub("CLO", value)
    return value


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--uri", default="mongodb://localhost:27017")
    parser.add_argument("--database", default="mas_lms_learning")
    args = parser.parse_args()

    client = MongoClient(args.uri, serverSelectionTimeoutMS=3000)
    client.admin.command("ping")
    db = client[args.database]
    result = {}
    for name in db.list_collection_names():
        collection = db[name]
        operations = []
        scanned = 0
        changed = 0
        for document in collection.find({}):
            scanned += 1
            migrated = migrate_value(document)
            if migrated != document:
                changed += 1
                operations.append(ReplaceOne({"_id": document["_id"]}, migrated))
            if len(operations) >= 1000:
                collection.bulk_write(operations, ordered=False)
                operations.clear()
        if operations:
            collection.bulk_write(operations, ordered=False)
        if changed:
            result[name] = {"scanned": scanned, "changed": changed}

    print({"database": args.database, "collections_changed": result})


if __name__ == "__main__":
    main()
