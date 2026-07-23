"""
web_crawler.py – Crawl URL, cache kết quả, whitelist domain
"""

import json
import re
import os
import hashlib
from pathlib import Path
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timedelta
from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup

# ─── Config ───────────────────────────────────────────────────

DATA_DIR   = Path(__file__).parent.parent / "data"
CACHE_FILE = DATA_DIR / "url_cache.json"
CACHE_TTL_HOURS = 168  # 7 ngày

DATA_DIR.mkdir(parents=True, exist_ok=True)

# Whitelist: chỉ crawl các domain tin cậy
ALLOWED_DOMAINS = {
    # Học thuật
    "wikipedia.org", "vi.wikipedia.org", "en.wikipedia.org",
    "wikimedia.org", "wikibooks.org",
    # Kỹ thuật
    "stackoverflow.com", "github.com", "github.io",
    "developer.mozilla.org", "w3schools.com", "w3.org",
    "docs.python.org", "docs.microsoft.com", "learn.microsoft.com",
    "docs.aws.amazon.com", "cloud.google.com",
    "postgresql.org", "dev.mysql.com", "mysql.com", "oracle.com",
    "ibm.com", "atlassian.com", "projectmanagement.com",
    "projectmanager.com", "pmi.org", "usability.gov",
    "nngroup.com", "interaction-design.org", "nasa.gov",
    "dau.edu",
    # Trường đại học
    "tvu.edu.vn", "edu.vn",
    # Standards
    "ietf.org", "rfc-editor.org",
    # IT/Tech docs
    "spring.io", "nodejs.org", "reactjs.org",
    "microservices.io", "martinfowler.com",
    # Open access
    "arxiv.org", "researchgate.net",
    "towardsdatascience.com", "medium.com",
}

BLOCKED_PATTERNS = [
    r'\.exe$', r'\.zip$', r'\.pdf$',  # Binary files (PDF handled separately)
    r'facebook\.com', r'tiktok\.com', r'youtube\.com',
    r'twitter\.com', r'instagram\.com',
    r'/login', r'/signin', r'/register',
    r'ads\.', r'tracker\.', r'analytics\.',
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (educational bot; TVU LMS) AppleWebKit/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "vi,en-US;q=0.9,en;q=0.8",
}


# ─── URL Validation ───────────────────────────────────────────

def is_url_allowed(url: str) -> Tuple[bool, str]:
    """Check if URL is on whitelist. Returns (allowed, reason)"""
    try:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        # Remove www.
        domain = re.sub(r'^www\.', '', domain)

        # Check blocked patterns
        for pattern in BLOCKED_PATTERNS:
            if re.search(pattern, url, re.IGNORECASE):
                return False, f"URL bị chặn bởi pattern: {pattern}"

        # Check whitelist
        for allowed in ALLOWED_DOMAINS:
            if domain == allowed or domain.endswith('.' + allowed) or allowed.endswith('.' + domain):
                return True, "OK"

        # Check edu domains broadly
        if '.edu' in domain or '.ac.' in domain or '.edu.vn' in domain:
            return True, "Educational domain"

        return False, f"Domain '{domain}' không có trong whitelist"
    except Exception as e:
        return False, f"URL không hợp lệ: {e}"


# ─── Cache ────────────────────────────────────────────────────

def _load_cache() -> Dict:
    if CACHE_FILE.exists():
        try:
            with open(CACHE_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            pass
    return {}


def _save_cache(cache: Dict):
    with open(CACHE_FILE, 'w', encoding='utf-8') as f:
        json.dump(cache, f, ensure_ascii=False, indent=2)


def _cache_key(url: str) -> str:
    return hashlib.md5(url.encode()).hexdigest()


def _get_cached(url: str) -> Optional[str]:
    cache = _load_cache()
    key   = _cache_key(url)
    entry = cache.get(key)
    if not entry:
        return None
    # Check TTL
    cached_at = datetime.fromisoformat(entry["cached_at"])
    if datetime.utcnow() - cached_at > timedelta(hours=CACHE_TTL_HOURS):
        return None  # Expired
    return entry["text"]


def _set_cached(url: str, text: str):
    cache = _load_cache()
    key   = _cache_key(url)
    cache[key] = {
        "url":       url,
        "text":      text[:50000],  # Max 50KB per URL
        "cached_at": datetime.utcnow().isoformat()
    }
    _save_cache(cache)


# ─── HTML Extraction ──────────────────────────────────────────

def extract_text_from_html(html: str, url: str = "") -> str:
    """Extract meaningful text from HTML, removing nav/ads/footer"""
    soup = BeautifulSoup(html, 'lxml')

    # Remove noise elements
    for tag in soup.find_all(['script', 'style', 'nav', 'footer', 'header',
                               'aside', 'advertisement', 'iframe', 'noscript']):
        tag.decompose()

    # Try to find main content area
    main_content = (
        soup.find('main') or
        soup.find('article') or
        soup.find(id=re.compile(r'content|main|article', re.I)) or
        soup.find(class_=re.compile(r'content|main|article|post', re.I)) or
        soup.find('body')
    )

    if not main_content:
        main_content = soup

    # Extract text
    text = main_content.get_text(separator='\n', strip=True)

    # Clean up excessive blank lines
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    text  = '\n'.join(lines)

    # Remove lines that are too short (likely nav items)
    lines = [line for line in text.splitlines() if len(line) > 20 or line.startswith('#')]
    text  = '\n'.join(lines)

    return text[:30000]  # Max 30K chars per page


# ─── Main Crawler ─────────────────────────────────────────────

async def crawl_url(url: str, timeout: int = 15) -> Tuple[str, str]:
    """
    Crawl a URL and return (text, error_message).
    Uses cache if available.
    """
    # Check cache first
    cached = _get_cached(url)
    if cached:
        return cached, ""

    # Validate URL
    allowed, reason = is_url_allowed(url)
    if not allowed:
        return "", f"URL không được phép: {reason}"

    try:
        async with httpx.AsyncClient(
            headers=HEADERS,
            follow_redirects=True,
            timeout=timeout,
            verify=False  # Some edu sites have cert issues
        ) as client:
            resp = await client.get(url)
            resp.raise_for_status()

            content_type = resp.headers.get('content-type', '').lower()

            if 'text/html' not in content_type and 'text/plain' not in content_type:
                return "", f"Content-type không hỗ trợ: {content_type}"

            html   = resp.text
            text   = extract_text_from_html(html, url)

            if not text.strip():
                return "", "Không thể extract nội dung từ trang này"

            _set_cached(url, text)
            return text, ""

    except httpx.TimeoutException:
        return "", f"Timeout khi crawl {url}"
    except httpx.HTTPStatusError as e:
        return "", f"HTTP {e.response.status_code}: {e.response.reason_phrase}"
    except Exception as e:
        return "", f"Lỗi crawl: {str(e)}"


def crawl_url_sync(url: str, timeout: int = 15) -> Tuple[str, str]:
    """Synchronous wrapper for crawl_url"""
    import asyncio
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            # In async context – use thread pool
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor() as pool:
                future = pool.submit(asyncio.run, crawl_url(url, timeout))
                return future.result(timeout=timeout + 5)
        else:
            return loop.run_until_complete(crawl_url(url, timeout))
    except Exception as e:
        return "", str(e)


# ─── Internet Search Fallback ─────────────────────────────────

async def search_and_crawl(
    query: str,
    max_pages: int = 3,
    skill_id: str = ""
) -> List[Dict]:
    """
    Search DuckDuckGo and crawl top results.
    Used as fallback for high-BKT students (>70%).
    Returns list of {url, text, title}
    """
    # DuckDuckGo instant answer API (no key needed)
    search_url = f"https://api.duckduckgo.com/?q={query}&format=json&no_redirect=1&no_html=1"

    results = []
    try:
        async with httpx.AsyncClient(headers=HEADERS, timeout=10, follow_redirects=True) as client:
            resp = await client.get(search_url)
            data = resp.json()

            # Extract abstract
            if data.get("Abstract"):
                results.append({
                    "url":   data.get("AbstractURL", ""),
                    "title": data.get("Heading", query),
                    "text":  data.get("Abstract", "")
                })

            # Extract related topics
            for topic in data.get("RelatedTopics", [])[:max_pages]:
                if isinstance(topic, dict) and topic.get("Text"):
                    results.append({
                        "url":   topic.get("FirstURL", ""),
                        "title": topic.get("Text", "")[:80],
                        "text":  topic.get("Text", "")
                    })

    except Exception:
        pass

    # Also try crawling Wikipedia directly
    wiki_query = query.replace(' ', '_')
    wiki_url   = f"https://vi.wikipedia.org/wiki/{wiki_query}"
    text, err  = await crawl_url(wiki_url)
    if text and not err:
        results.append({"url": wiki_url, "title": f"Wikipedia: {query}", "text": text})

    # English Wikipedia as fallback
    if not results:
        wiki_en = f"https://en.wikipedia.org/wiki/{wiki_query}"
        text, err = await crawl_url(wiki_en)
        if text:
            results.append({"url": wiki_en, "title": f"Wikipedia (EN): {query}", "text": text})

    return results[:max_pages]


def get_cache_stats() -> Dict:
    cache = _load_cache()
    return {
        "total_cached_urls": len(cache),
        "total_chars": sum(len(v.get("text", "")) for v in cache.values())
    }


def clear_expired_cache():
    cache = _load_cache()
    now   = datetime.utcnow()
    fresh = {
        k: v for k, v in cache.items()
        if now - datetime.fromisoformat(v["cached_at"]) <= timedelta(hours=CACHE_TTL_HOURS)
    }
    _save_cache(fresh)
    return len(cache) - len(fresh)
