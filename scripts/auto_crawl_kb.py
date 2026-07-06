#!/usr/bin/env python3
"""
TVU LMS Auto-Crawl Script
Tự động thêm và crawl các URL nguồn vào knowledge base của LMS Quiz API.
"""

import os
import sys
import time
import json
import requests
from collections import defaultdict

# ─── ANSI Color Codes ───────────────────────────────────────────────────────
GREEN  = "\033[92m"
YELLOW = "\033[93m"
RED    = "\033[91m"
CYAN   = "\033[96m"
BOLD   = "\033[1m"
RESET  = "\033[0m"

# ─── Config ─────────────────────────────────────────────────────────────────
BASE_URL = os.environ.get("QUIZ_API_URL", "http://localhost:8001")
CRAWL_DELAY = 1.5   # seconds between crawls
TIMEOUT     = 30    # request timeout seconds

# ─── URL Sources ─────────────────────────────────────────────────────────────
URL_SOURCES = [
    # QLDA_CNTT - PLO2: Quản lý phạm vi và rủi ro
    {"url": "https://vi.wikipedia.org/wiki/Quản_lý_dự_án", "title": "Quản lý dự án - Wikipedia", "skill_id": "PLO2", "subject": "QLDA_CNTT"},
    {"url": "https://vi.wikipedia.org/wiki/Rủi_ro", "title": "Quản lý rủi ro - Wikipedia", "skill_id": "PLO2", "subject": "QLDA_CNTT"},
    # QLDA_CNTT - PLO3: PERT/CPM/COCOMO
    {"url": "https://vi.wikipedia.org/wiki/PERT", "title": "Phương pháp PERT - Wikipedia", "skill_id": "PLO3", "subject": "QLDA_CNTT"},
    {"url": "https://en.wikipedia.org/wiki/COCOMO", "title": "COCOMO Model - Wikipedia", "skill_id": "PLO3", "subject": "QLDA_CNTT"},
    {"url": "https://en.wikipedia.org/wiki/Function_point", "title": "Function Point Analysis - Wikipedia", "skill_id": "PLO3", "subject": "QLDA_CNTT"},
    {"url": "https://en.wikipedia.org/wiki/Critical_path_method", "title": "Critical Path Method (CPM) - Wikipedia", "skill_id": "PLO3", "subject": "QLDA_CNTT"},
    {"url": "https://en.wikipedia.org/wiki/Program_evaluation_and_review_technique", "title": "PERT - Program Evaluation Review Technique", "skill_id": "PLO3", "subject": "QLDA_CNTT"},
    # QLDA_CNTT - PLO4: Theo dõi tiến độ Gantt
    {"url": "https://en.wikipedia.org/wiki/Gantt_chart", "title": "Gantt Chart - Wikipedia", "skill_id": "PLO4", "subject": "QLDA_CNTT"},
    # SOA - soa_LO3: SOAP/Web Services
    {"url": "https://en.wikipedia.org/wiki/SOAP", "title": "SOAP Protocol - Wikipedia", "skill_id": "soa_LO3", "subject": "SOA"},
    {"url": "https://en.wikipedia.org/wiki/Web_Services_Description_Language", "title": "WSDL - Web Services Description Language", "skill_id": "soa_LO3", "subject": "SOA"},
    {"url": "https://www.w3schools.com/xml/xml_soap.asp", "title": "W3Schools SOAP Tutorial", "skill_id": "soa_LO3", "subject": "SOA"},
    # SOA - soa_LO4: Microservices
    {"url": "https://microservices.io/patterns/microservices.html", "title": "Microservices Pattern - microservices.io", "skill_id": "soa_LO4", "subject": "SOA"},
    {"url": "https://martinfowler.com/articles/microservices.html", "title": "Microservices - Martin Fowler", "skill_id": "soa_LO4", "subject": "SOA"},
    {"url": "https://en.wikipedia.org/wiki/Microservices", "title": "Microservices Architecture - Wikipedia", "skill_id": "soa_LO4", "subject": "SOA"},
    # DBS - dbs_LO2: SQL
    {"url": "https://www.w3schools.com/sql/sql_intro.asp", "title": "SQL Introduction - W3Schools", "skill_id": "dbs_LO2", "subject": "DBS"},
    {"url": "https://www.w3schools.com/sql/sql_select.asp", "title": "SQL SELECT Statement - W3Schools", "skill_id": "dbs_LO2", "subject": "DBS"},
    {"url": "https://en.wikipedia.org/wiki/SQL", "title": "SQL - Wikipedia", "skill_id": "dbs_LO2", "subject": "DBS"},
    # DBS - dbs_LO3: Tối ưu truy vấn
    {"url": "https://en.wikipedia.org/wiki/Query_optimization", "title": "Query Optimization - Wikipedia", "skill_id": "dbs_LO3", "subject": "DBS"},
    {"url": "https://en.wikipedia.org/wiki/Database_index", "title": "Database Index - Wikipedia", "skill_id": "dbs_LO3", "subject": "DBS"},
    # DBS - dbs_LO4: Giao dịch/ACID
    {"url": "https://en.wikipedia.org/wiki/ACID", "title": "ACID Properties - Wikipedia", "skill_id": "dbs_LO4", "subject": "DBS"},
    {"url": "https://en.wikipedia.org/wiki/Database_transaction", "title": "Database Transaction - Wikipedia", "skill_id": "dbs_LO4", "subject": "DBS"},
    # WEB - web_LO1: HTML
    {"url": "https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML/Getting_started", "title": "HTML Getting Started - MDN", "skill_id": "web_LO1", "subject": "WEB"},
    {"url": "https://www.w3schools.com/html/html_intro.asp", "title": "HTML Introduction - W3Schools", "skill_id": "web_LO1", "subject": "WEB"},
    # WEB - web_LO2: CSS Responsive
    {"url": "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design", "title": "CSS Responsive Design - MDN", "skill_id": "web_LO2", "subject": "WEB"},
    {"url": "https://www.w3schools.com/css/css_rwd_intro.asp", "title": "CSS Responsive - W3Schools", "skill_id": "web_LO2", "subject": "WEB"},
    # WEB - web_LO3: JavaScript DOM
    {"url": "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction", "title": "DOM Introduction - MDN", "skill_id": "web_LO3", "subject": "WEB"},
    {"url": "https://www.w3schools.com/js/js_htmldom.asp", "title": "JavaScript HTML DOM - W3Schools", "skill_id": "web_LO3", "subject": "WEB"},
    # WEB - web_LO4: Accessibility
    {"url": "https://developer.mozilla.org/en-US/docs/Web/Accessibility", "title": "Web Accessibility - MDN", "skill_id": "web_LO4", "subject": "WEB"},
    {"url": "https://www.w3schools.com/accessibility/index.php", "title": "Web Accessibility - W3Schools", "skill_id": "web_LO4", "subject": "WEB"},
]


def print_header():
    print(f"\n{BOLD}{CYAN}=== TVU LMS Auto-Crawl Script ==={RESET}")
    print(f"🔗 API: {BASE_URL}")
    print(f"📋 Sẽ crawl {len(URL_SOURCES)} URLs\n")


def check_server_health():
    """Kiểm tra server còn sống không."""
    try:
        resp = requests.get(f"{BASE_URL}/quiz/health", timeout=TIMEOUT)
        if resp.status_code == 200:
            print(f"{GREEN}✅ Server alive: {BASE_URL}/quiz/health → {resp.status_code}{RESET}\n")
            return True
        else:
            print(f"{RED}❌ Server trả về status {resp.status_code} tại /quiz/health{RESET}")
            return False
    except requests.exceptions.ConnectionError:
        print(f"{RED}❌ Không thể kết nối tới {BASE_URL} — server chưa chạy?{RESET}")
        return False
    except requests.exceptions.Timeout:
        print(f"{RED}❌ Timeout khi kiểm tra health check{RESET}")
        return False


def get_existing_sources():
    """Lấy danh sách các source đã tồn tại trong DB."""
    try:
        resp = requests.get(f"{BASE_URL}/sources", timeout=TIMEOUT)
        if resp.status_code == 200:
            data = resp.json()
            # Hỗ trợ cả list trực tiếp hoặc {"items": [...]}
            if isinstance(data, list):
                sources = data
            elif isinstance(data, dict):
                sources = data.get("items", data.get("sources", data.get("data", [])))
            else:
                sources = []
            return sources
        else:
            print(f"{YELLOW}⚠️  Không lấy được danh sách sources (status {resp.status_code}), sẽ thêm tất cả{RESET}")
            return []
    except Exception as e:
        print(f"{YELLOW}⚠️  Lỗi khi lấy sources: {e}{RESET}")
        return []


def add_source(entry: dict) -> dict | None:
    """POST /sources/url để thêm source mới. Trả về source object hoặc None nếu lỗi."""
    payload = {
        "url": entry["url"],
        "title": entry["title"],
        "skill_id": entry["skill_id"],
        "subject": entry["subject"],
    }
    try:
        resp = requests.post(f"{BASE_URL}/sources/url", json=payload, timeout=TIMEOUT)
        if resp.status_code in (200, 201):
            return resp.json()
        elif resp.status_code == 409:
            # Already exists — try to return existing
            return resp.json() if resp.content else None
        else:
            print(f"    {RED}Lỗi POST /sources/url: {resp.status_code} — {resp.text[:200]}{RESET}")
            return None
    except requests.exceptions.Timeout:
        print(f"    {RED}Timeout khi POST /sources/url{RESET}")
        return None
    except Exception as e:
        print(f"    {RED}Exception POST /sources/url: {e}{RESET}")
        return None


def crawl_source(src_id: str) -> dict | None:
    """POST /sources/{src_id}/crawl. Trả về kết quả hoặc None nếu lỗi."""
    try:
        resp = requests.post(f"{BASE_URL}/sources/{src_id}/crawl", timeout=TIMEOUT)
        if resp.status_code in (200, 201):
            return resp.json()
        else:
            print(f"    {RED}Lỗi POST /sources/{src_id}/crawl: {resp.status_code} — {resp.text[:200]}{RESET}")
            return None
    except requests.exceptions.Timeout:
        print(f"    {RED}Timeout khi crawl src_id={src_id}{RESET}")
        return None
    except Exception as e:
        print(f"    {RED}Exception crawl: {e}{RESET}")
        return None


def is_already_crawled(source_obj: dict) -> bool:
    """Kiểm tra source này đã được crawl chưa dựa vào trạng thái hoặc chunk_count."""
    if not source_obj:
        return False
    status = source_obj.get("status", "").lower()
    chunk_count = source_obj.get("chunk_count", 0) or 0
    crawled_at = source_obj.get("crawled_at") or source_obj.get("last_crawled_at")
    # Đã crawl nếu status là crawled/done/completed hoặc có chunks
    if status in ("crawled", "done", "completed", "success"):
        return True
    if chunk_count > 0:
        return True
    if crawled_at:
        return True
    return False


def extract_src_id(source_obj: dict) -> str | None:
    """Lấy src_id từ response object."""
    if not source_obj:
        return None
    for key in ("id", "src_id", "source_id", "_id"):
        val = source_obj.get(key)
        if val:
            return str(val)
    return None


def extract_chunk_count(crawl_result: dict) -> int:
    """Lấy số chunks từ kết quả crawl."""
    if not crawl_result:
        return 0
    for key in ("chunk_count", "chunks", "total_chunks", "num_chunks"):
        val = crawl_result.get(key)
        if isinstance(val, int):
            return val
        if isinstance(val, list):
            return len(val)
    # Thử đọc nested
    data = crawl_result.get("data") or crawl_result.get("result") or {}
    if isinstance(data, dict):
        for key in ("chunk_count", "chunks", "total_chunks"):
            val = data.get(key)
            if isinstance(val, int):
                return val
    return 0


def print_summary(results: list):
    """In bảng tóm tắt kết quả theo từng môn."""
    print(f"\n{BOLD}{CYAN}=== KẾT QUẢ ==={RESET}")

    # Gom theo subject
    by_subject: dict[str, dict] = defaultdict(lambda: {"ok": 0, "skip": 0, "fail": 0})
    total = {"ok": 0, "skip": 0, "fail": 0}

    for r in results:
        subj = r["subject"]
        status = r["status"]
        by_subject[subj][status] += 1
        total[status] += 1

    # Header
    col_w = max(len(s) for s in by_subject.keys()) + 2
    col_w = max(col_w, 10)
    header = f"{'Môn':<{col_w}} | {'OK':>4} | {'Skip':>5} | {'Fail':>5}"
    sep    = "-" * len(header)
    print(header)
    print(sep)

    for subj in sorted(by_subject.keys()):
        d = by_subject[subj]
        ok_str   = f"{GREEN}{d['ok']:>4}{RESET}"
        skip_str = f"{YELLOW}{d['skip']:>5}{RESET}"
        fail_str = f"{RED}{d['fail']:>5}{RESET}"
        print(f"{subj:<{col_w}} | {ok_str} | {skip_str} | {fail_str}")

    print(sep)
    ok_str   = f"{GREEN}{total['ok']:>4}{RESET}"
    skip_str = f"{YELLOW}{total['skip']:>5}{RESET}"
    fail_str = f"{RED}{total['fail']:>5}{RESET}"
    print(f"{'Tổng':<{col_w}} | {ok_str} | {skip_str} | {fail_str}")
    print()


def main():
    print_header()

    # 1. Health check
    if not check_server_health():
        sys.exit(1)

    # 2. Lấy danh sách sources hiện có để skip
    print(f"📂 Đang lấy danh sách sources hiện có...")
    existing_sources = get_existing_sources()
    # Map URL → source object
    existing_by_url: dict[str, dict] = {}
    for src in existing_sources:
        url = src.get("url") or src.get("source_url") or ""
        if url:
            existing_by_url[url] = src
    print(f"   → Tìm thấy {len(existing_by_url)} sources đã có trong DB\n")

    results = []

    for idx, entry in enumerate(URL_SOURCES, start=1):
        url     = entry["url"]
        title   = entry["title"]
        skill   = entry["skill_id"]
        subject = entry["subject"]

        print(f"[{idx}/{len(URL_SOURCES)}] {BOLD}{subject}/{skill}{RESET} | {title}")

        # ── Bước 1: Thêm source (hoặc lấy ID nếu đã tồn tại) ──────────────
        existing = existing_by_url.get(url)

        if existing:
            src_id = extract_src_id(existing)
            if src_id:
                print(f"  ℹ️  Source đã tồn tại, src_id={src_id}")
            else:
                print(f"  ℹ️  Source đã tồn tại nhưng không đọc được ID, thử POST lại...")
                source_obj = add_source(entry)
                src_id = extract_src_id(source_obj) if source_obj else None
        else:
            print(f"  POST /sources/url ...", end=" ", flush=True)
            source_obj = add_source(entry)
            if source_obj:
                src_id = extract_src_id(source_obj)
                print(f"src_id={src_id}")
                # Cập nhật vào map để tránh thêm lại
                existing_by_url[url] = source_obj
                existing = source_obj
            else:
                print(f"\n  {RED}❌ FAIL — không thể thêm source{RESET}")
                results.append({"subject": subject, "skill": skill, "title": title, "status": "fail"})
                continue

        if not src_id:
            print(f"  {RED}❌ FAIL — không lấy được src_id{RESET}")
            results.append({"subject": subject, "skill": skill, "title": title, "status": "fail"})
            continue

        # ── Bước 2: Kiểm tra đã crawl chưa ────────────────────────────────
        src_obj_to_check = existing or existing_by_url.get(url, {})
        if is_already_crawled(src_obj_to_check):
            print(f"  {YELLOW}⚠️  SKIP (đã crawl trước đó){RESET}")
            results.append({"subject": subject, "skill": skill, "title": title, "status": "skip"})
            continue

        # ── Bước 3: Crawl ──────────────────────────────────────────────────
        print(f"  POST /sources/{src_id}/crawl ...", end=" ", flush=True)
        crawl_result = crawl_source(src_id)

        if crawl_result is not None:
            chunks = extract_chunk_count(crawl_result)
            if chunks > 0:
                print(f"{GREEN}✅ OK ({chunks} chunks){RESET}")
            else:
                # Crawl thành công nhưng không đếm được chunks
                print(f"{GREEN}✅ OK{RESET}")
            results.append({"subject": subject, "skill": skill, "title": title, "status": "ok"})
        else:
            print(f"{RED}❌ FAIL{RESET}")
            results.append({"subject": subject, "skill": skill, "title": title, "status": "fail"})

        # Delay giữa các lần crawl
        time.sleep(CRAWL_DELAY)

    # ── Tóm tắt ─────────────────────────────────────────────────────────────
    print_summary(results)


if __name__ == "__main__":
    main()
