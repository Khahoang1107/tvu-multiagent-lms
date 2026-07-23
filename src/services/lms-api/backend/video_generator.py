"""
Grounded document-to-MP4 generation for the LMS RAG service.
LLM-Enhanced: dùng Gemini để tạo nội dung bài giảng thật sự thay vì copy thô.

Pipeline:
  PDF/RAG chunks → Gemini → scenes (title + bullets + narration)
               → PIL slide render → WAV narration → ffmpeg MP4
"""
from __future__ import annotations

import json
import logging
import os
import re
import shutil
import subprocess
import sys
import textwrap
import unicodedata
import uuid
import wave
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageFont

try:
    from knowledge_base import get_document_content
except ImportError:
    from .knowledge_base import get_document_content

log = logging.getLogger(__name__)

VIDEO_DIR = Path(__file__).resolve().parent.parent / "data" / "generated_videos"
VIDEO_DIR.mkdir(parents=True, exist_ok=True)
VIDEO_JOBS: Dict[str, Dict[str, Any]] = {}

# ─────────────────────────────────────────────────────────────────────────────
# Màu sắc slide theo chủ đề học thuật
# ─────────────────────────────────────────────────────────────────────────────
THEME = {
    "bg":          "#0a1628",   # nền tối navy
    "card":        "#0f2240",   # card
    "header":      "#1a3a6e",   # header chương
    "accent":      "#3b82f6",   # xanh accent border
    "accent2":     "#f59e0b",   # vàng bullet
    "title_text":  "#ffffff",
    "body_text":   "#dbeafe",
    "caption":     "#93c5fd",
    "intro_header":"#1d4ed8",   # header trang bìa
    "outro_bg":    "#0f172a",
}

W, H = 1280, 720  # độ phân giải slide


# ─────────────────────────────────────────────────────────────────────────────
# Gemini LLM
# ─────────────────────────────────────────────────────────────────────────────
_gemini_client = None
_llm_available = False


def _init_gemini() -> bool:
    global _gemini_client, _llm_available
    if _llm_available:
        return True
    try:
        import google.generativeai as genai
        api_key = (
            os.getenv("GEMINI_API_KEY")
            or os.getenv("GOOGLE_API_KEY")
            or os.getenv("GOOGLE_GENERATIVEAI_API_KEY")
        )
        if api_key:
            genai.configure(api_key=api_key)
            model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
            _gemini_client = genai.GenerativeModel(model)
            _llm_available = True
            log.info(f"[video_gen] Gemini ({model}) initialized ✅")
            return True
        log.warning("[video_gen] GEMINI_API_KEY không có – dùng rule-based fallback")
    except ImportError:
        log.warning("[video_gen] google-generativeai chưa cài")
    return False


_LLM_SCENE_PROMPT_PREFIX = """\
Ban la giang vien dai hoc dang soan bai giang dien tu bang tieng Viet.
Dua vao doan noi dung tai lieu sau, hay tao 1 SLIDE bai giang gom:

- "title"    : Tieu de ngan gon mo ta chu de chinh (<=10 tu, khong dung so thu tu)
- "bullets"  : Danh sach 3-4 diem kien thuc quan trong nhat, viet lai bang ngon ngu
               giang day tu nhien, gon (<=25 tu/diem). Neu co cong thuc, hay giu lai.
- "narration": Loi giang tu nhien 3-4 cau ngan, nhu giao vien Viet Nam dang giai
               thich cho sinh vien. Khong doc lai nguyen van bullet, khong bat dau
               bang so thu tu. Neu nguon la tieng Anh, phai dich va dien giai sang
               tieng Viet. Su dung dau cau de tao khoang nghi tu nhien. Thuat ngu
               tieng Anh quan trong duoc giu trong ngoac sau phan giai thich.

Chi tra ve JSON hop le (khong co markdown):
{"title": "...", "bullets": ["...", "...", "..."], "narration": "..."}

--- NOI DUNG TAI LIEU ---
"""


def _llm_make_scene(chunk_text: str, chunk_idx: int) -> Tuple[dict, bool]:
    """
    Dùng Gemini tạo scene từ chunk text.
    Trả về (scene_dict, llm_used).
    """
    _init_gemini()

    if _llm_available and _gemini_client:
        # Build prompt bằng concatenation tránh lỗi KeyError do {} trong JSON example
        prompt = _LLM_SCENE_PROMPT_PREFIX + chunk_text[:3000]
        try:
            response = _gemini_client.generate_content(prompt)
            raw = response.text.strip()
            # Xử lý nếu LLM bọc trong markdown code block
            if "```" in raw:
                raw = re.sub(r"```(?:json)?", "", raw).strip().rstrip("```").strip()
            data = json.loads(raw)
            title   = str(data.get("title",   "")).strip() or f"Nội dung {chunk_idx}"
            bullets = [str(b).strip() for b in data.get("bullets", []) if str(b).strip()][:4]
            narr    = str(data.get("narration", "")).strip()
            if not bullets:
                bullets = [chunk_text[:120]]
            if not narr:
                narr = " ".join(bullets)[:900]
            log.info(f"  [video_gen] LLM scene {chunk_idx}: '{title}'")
            return {"title": title, "bullets": bullets, "narration": narr}, True
        except Exception as e:
            log.warning(f"  [video_gen] LLM thất bại chunk {chunk_idx}: {e} – fallback")

    # Rule-based fallback
    sentences = re.split(r"(?<=[.!?])\s+", chunk_text)
    bullets = [s[:180].strip(" -·•") for s in sentences if len(s.strip()) > 20][:4]
    if not bullets:
        bullets = textwrap.wrap(chunk_text, 120)[:4]
    narr = " ".join(bullets)[:900]
    return {
        "title":    f"Nội dung trọng tâm {chunk_idx}",
        "bullets":  bullets,
        "narration": narr,
    }, False


# ─────────────────────────────────────────────────────────────────────────────
# Text helpers
# ─────────────────────────────────────────────────────────────────────────────

def _clean(value: str) -> str:
    text = unicodedata.normalize("NFC", value or "").replace("ï»¿", "").replace("\ufeff", "")
    # Repair common UTF-8 text accidentally decoded as Windows-1252 before it
    # reaches the slide renderer or Vietnamese TTS engine.
    if any(marker in text for marker in ("Ã", "Â", "â€", "á»", "áº")):
        try:
            repaired = text.encode("cp1252").decode("utf-8")
            if sum(repaired.count(marker) for marker in ("Ã", "Â", "â€", "á»", "áº")) < sum(
                text.count(marker) for marker in ("Ã", "Â", "â€", "á»", "áº")
            ):
                text = repaired
        except (UnicodeEncodeError, UnicodeDecodeError):
            pass
    return re.sub(r"\s+", " ", text).strip()


def _font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    names = ["arialbd.ttf" if bold else "arial.ttf",
             "segoeuib.ttf" if bold else "segoeui.ttf",
             "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"]
    font_dirs = [Path("C:/Windows/Fonts"), Path("/usr/share/fonts/truetype/dejavu")]
    for name in names:
        for d in font_dirs:
            p = d / name
            if p.exists():
                return ImageFont.truetype(str(p), size=size)
    return ImageFont.load_default()


def _wrap_text(draw: ImageDraw.Draw, text: str, font, max_width: int) -> List[str]:
    lines, current = [], ""
    for word in text.split():
        candidate = f"{current} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=font)[2] <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines or [""]


# ─────────────────────────────────────────────────────────────────────────────
# Scene builder
# ─────────────────────────────────────────────────────────────────────────────

def _make_scenes(doc_id: str, max_scenes: int) -> Dict[str, Any]:
    content = get_document_content(doc_id)
    if not content:
        raise ValueError("Không tìm thấy tài liệu trong kho RAG")

    doc, chunks = content["document"], content["chunks"]
    useful_chunks = [
        (c, _clean(str(c.get("text", ""))))
        for c in chunks
        if len(_clean(str(c.get("text", "")))) >= 40
    ]
    if not useful_chunks:
        raise ValueError("Tài liệu không có đủ nội dung để tạo video")

    title = _clean(doc.get("title") or doc.get("filename") or "Bài giảng AI")
    subject = doc.get("subject") or doc.get("course_code") or "Chưa phân loại"
    skill   = doc.get("skill_id") or "Tổng quan"

    llm_used_count = 0

    # Scene 0 — Trang bìa (intro)
    scenes = [{
        "type":      "intro",
        "title":     title,
        "bullets":   [f"Môn học: {subject}", f"Kỹ năng: {skill}"],
        "narration": f"Xin chào các bạn sinh viên. Trong bài học hôm nay, chúng ta sẽ cùng tìm hiểu về {title}. Hãy chuẩn bị sẵn sàng để tiếp thu kiến thức nhé.",
        "source":    doc.get("filename", title),
    }]

    # Scenes nội dung — mỗi chunk → 1 scene qua LLM
    content_chunks = useful_chunks[: max_scenes - 2]
    for i, (chunk, text) in enumerate(content_chunks, 1):
        scene_data, llm_used = _llm_make_scene(text, i)
        if llm_used:
            llm_used_count += 1
        scenes.append({
            "type":      "content",
            "title":     scene_data["title"],
            "bullets":   scene_data["bullets"],
            "narration": scene_data["narration"],
            "source":    chunk.get("source_label", doc.get("filename", title)),
        })

    # Scene cuối — Tổng kết
    scenes.append({
        "type":    "outro",
        "title":   "Tổng kết bài học",
        "bullets": [
            "Ôn lại các khái niệm đã học trong bài",
            "Đối chiếu với tài liệu nguồn để củng cố",
            "Thực hành bằng bài trắc nghiệm thích ứng",
        ],
        "narration": (
            "Chúng ta vừa hoàn thành bài giảng về "
            f"{title}. "
            "Hãy dành thời gian ôn lại các khái niệm trọng tâm, "
            "đọc thêm tài liệu tham khảo và làm bài trắc nghiệm để kiểm tra mức độ hiểu bài. "
            "Chúc các bạn học tốt!"
        ),
        "source":  doc.get("filename", title),
    })

    log.info(
        f"[video_gen] Tạo {len(scenes)} scenes cho '{title}' "
        f"(LLM: {llm_used_count}/{len(content_chunks)} chunks)"
    )
    return {
        "title":    title,
        "document": doc,
        "scenes":   scenes[:max_scenes],
        "llm_used": llm_used_count > 0,
    }


# ─────────────────────────────────────────────────────────────────────────────
# Slide Renderer — Thiết kế bài giảng chuyên nghiệp
# ─────────────────────────────────────────────────────────────────────────────

def _hex(color: str) -> Tuple[int, int, int]:
    color = color.lstrip("#")
    return tuple(int(color[i:i+2], 16) for i in (0, 2, 4))  # type: ignore


def _render_intro(scene: dict, output: Path, total: int):
    """Slide bìa — đặc biệt hơn slide nội dung."""
    img = Image.new("RGB", (W, H), _hex(THEME["bg"]))
    draw = ImageDraw.Draw(img)

    # Dải gradient effect (dùng rectangle layers)
    for y in range(H):
        ratio = y / H
        r = int(10  + 20  * ratio)
        g = int(22  + 30  * ratio)
        b = int(40  + 50  * ratio)
        draw.line([(0, y), (W, y)], fill=(r, g, b))

    # Đường accent trên + dưới
    draw.rectangle([(0, 0),   (W, 6)],   fill=_hex(THEME["accent"]))
    draw.rectangle([(0, H-6), (W, H)],   fill=_hex(THEME["accent"]))

    # Box tiêu đề trung tâm
    box_top, box_bot = 180, 460
    draw.rounded_rectangle(
        [(80, box_top), (W-80, box_bot)],
        radius=20,
        fill=_hex(THEME["intro_header"]),
        outline=_hex(THEME["accent"]),
        width=3,
    )

    # Tiêu đề tài liệu
    title_font = _font(42, bold=True)
    sub_font   = _font(26)
    cap_font   = _font(20)

    title_text = _clean(scene["title"])
    draw_lines = _wrap_text(draw, title_text, title_font, W - 240)
    y = box_top + 30
    for line in draw_lines[:3]:
        draw.text((W // 2, y), line, font=title_font, fill=_hex(THEME["title_text"]),
                  anchor="mm")
        y += 54

    # Bullets (môn học, kỹ năng)
    y = max(y + 20, box_top + 170)
    for bullet in scene.get("bullets", [])[:3]:
        # Arrow bullet dùng polygon thay cho unicode
        arrow_x, arrow_y = W // 2 - 220, y + 8
        draw.polygon([
            (arrow_x, arrow_y + 4),
            (arrow_x + 10, arrow_y + 10),
            (arrow_x, arrow_y + 16),
        ], fill=_hex(THEME["accent2"]))
        draw.text((arrow_x + 18, y), bullet, font=sub_font,
                  fill=_hex(THEME["body_text"]))
        y += 44

    # Footer
    draw.text((W // 2, H - 30), "Trường Đại học Trà Vinh · LMS AI",
              font=cap_font, fill=_hex(THEME["caption"]), anchor="mm")
    draw.text((W - 60, H - 30), f"1/{total}",
              font=cap_font, fill=_hex(THEME["caption"]), anchor="mm")

    img.save(output, "PNG")


def _render_content(scene: dict, output: Path, number: int, total: int):
    """Slide nội dung chính — bullet list bài giảng."""
    img = Image.new("RGB", (W, H), _hex(THEME["bg"]))
    draw = ImageDraw.Draw(img)

    # Đường accent trên/dưới
    draw.rectangle([(0, 0),   (W, 5)],   fill=_hex(THEME["accent"]))
    draw.rectangle([(0, H-5), (W, H)],   fill=_hex(THEME["accent"]))

    # Header bar
    draw.rounded_rectangle([(30, 20), (W-30, 120)],
                            radius=12,
                            fill=_hex(THEME["header"]),
                            outline=_hex(THEME["accent"]),
                            width=2)

    # Tiêu đề chương (được LLM tạo)
    title_font = _font(36, bold=True)
    body_font  = _font(26)
    cap_font   = _font(18)

    title_text = _clean(scene.get("title", "Nội dung bài giảng"))
    title_lines = _wrap_text(draw, title_text, title_font, W - 140)
    ty = 38
    for line in title_lines[:2]:
        draw.text((80, ty), line, font=title_font, fill=_hex(THEME["title_text"]))
        ty += 46

    # Card nền cho bullet area
    draw.rounded_rectangle([(30, 135), (W-30, H-65)],
                            radius=14,
                            fill=_hex(THEME["card"]),
                            outline=_hex(THEME["accent"]),
                            width=1)

    # Bullet points
    by = 158
    for bullet in scene.get("bullets", [])[:5]:
        if by > H - 100:
            break
        # Diamond bullet
        draw.polygon([(50, by+10), (62, by+2), (74, by+10), (62, by+18)],
                     fill=_hex(THEME["accent2"]))
        # Text bullet (có thể nhiều dòng)
        bullet_lines = _wrap_text(draw, _clean(bullet), body_font, W - 210)
        for bl in bullet_lines[:3]:
            if by > H - 85:
                break
            draw.text((90, by), bl, font=body_font, fill=_hex(THEME["body_text"]))
            by += 38
        by += 14  # khoảng cách giữa bullets

    # Số trang + nguồn
    src = _clean(scene.get("source", ""))[:90]
    draw.text((55, H - 40), f"Nguồn: {src}", font=cap_font,
              fill=_hex(THEME["caption"]))
    draw.text((W - 55, H - 40), f"{number}/{total}", font=cap_font,
              fill=_hex(THEME["caption"]), anchor="ra")

    img.save(output, "PNG")


def _render_outro(scene: dict, output: Path, total: int):
    """Slide tổng kết."""
    img = Image.new("RGB", (W, H), _hex(THEME["outro_bg"]))
    draw = ImageDraw.Draw(img)

    draw.rectangle([(0, 0),   (W, 5)],   fill=_hex(THEME["accent2"]))
    draw.rectangle([(0, H-5), (W, H)],   fill=_hex(THEME["accent2"]))

    draw.rounded_rectangle([(60, 160), (W-60, H-100)],
                            radius=18,
                            fill=_hex(THEME["card"]),
                            outline=_hex(THEME["accent2"]),
                            width=3)

    title_font = _font(40, bold=True)
    sub_font   = _font(27)
    cap_font   = _font(19)

    # Checkmark box bên trái tiêu đề (dùng polygon thay unicode ✅)
    cx, cy = W // 2 - 160, 78
    draw.rounded_rectangle([(cx-22, cy-18), (cx+22, cy+18)],
                            radius=5, fill=_hex(THEME["accent2"]))
    draw.line([(cx-10, cy), (cx-3, cy+8), (cx+12, cy-8)],
              fill="white", width=3)

    draw.text((W // 2 + 20, 100), "Tong ket bai hoc",
              font=title_font, fill=_hex(THEME["accent2"]), anchor="mm")

    y = 210
    for bullet in scene.get("bullets", []):
        # Diamond bullet polygon
        bx = W // 2 - 200
        draw.polygon([
            (bx, y + 10), (bx + 9, y + 2),
            (bx + 18, y + 10), (bx + 9, y + 18),
        ], fill=_hex(THEME["accent2"]))
        draw.text((bx + 28, y), bullet,
                  font=sub_font, fill=_hex(THEME["body_text"]))
        y += 58

    draw.text((W // 2, H - 55), "Trường Đại học Trà Vinh · LMS AI",
              font=cap_font, fill=_hex(THEME["caption"]), anchor="mm")
    draw.text((W - 60, H - 55), f"{total}/{total}",
              font=cap_font, fill=_hex(THEME["caption"]), anchor="mm")

    img.save(output, "PNG")


def _render(scene: dict, output: Path, number: int, total: int):
    """Dispatch sang đúng renderer theo type."""
    scene_type = scene.get("type", "content")
    if scene_type == "intro":
        _render_intro(scene, output, total)
    elif scene_type == "outro":
        _render_outro(scene, output, total)
    else:
        _render_content(scene, output, number, total)


# ─────────────────────────────────────────────────────────────────────────────
# Audio
# ─────────────────────────────────────────────────────────────────────────────

def _silent(path: Path, seconds: float):
    rate = 16000
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(rate)
        out.writeframes(b"\x00\x00" * int(rate * seconds))


def _prepare_narration(text: str) -> str:
    """Làm sạch lời đọc để TTS tiếng Việt phát âm và ngắt nghỉ dễ nghe hơn."""
    value = _clean(text)
    value = re.sub(r"\[(?:Trang|Page)\s*\d+\]", " ", value, flags=re.IGNORECASE)
    value = re.sub(r"https?://\S+|www\.\S+", " đường dẫn tài liệu ", value)
    value = value.replace("&", " và ")

    # Phiên âm một số viết tắt kỹ thuật thường gặp. Chỉ thay nguyên từ để không
    # làm hỏng các từ tiếng Việt có cùng chuỗi ký tự.
    pronunciations = {
        "AI": "ây ai",
        "API": "ây pi ai",
        "CLO": "xê eo ô",
        "PLO": "pi eo ô",
        "PERT": "pớt",
        "CPM": "xê pi em",
        "EVM": "i vi em",
        "CPI": "xê pi ai",
        "SPI": "ét pi ai",
        "PV": "pi vi",
        "EV": "i vi",
        "AC": "ây xi",
        "BAC": "bi ây xi",
        "EAC": "i ây xi",
        "ETC": "i ti xi",
        "TCPI": "ti xê pi ai",
        "HTTP": "hát ti ti pi",
        "HTTPS": "hát ti ti pi ét",
        "SQL": "ét kiu eo",
        "SOA": "ét ô ây",
        "REST": "rést",
        "WSDL": "đắp liu ét đi eo",
        "XML": "ích em eo",
        "UI": "diu ai",
        "UX": "diu ích",
    }
    acronym_pattern = "|".join(
        re.escape(key) for key in sorted(pronunciations, key=len, reverse=True)
    )
    value = re.sub(
        rf"\b(?:{acronym_pattern})\b",
        lambda match: pronunciations[match.group(0).upper()],
        value,
        flags=re.IGNORECASE,
    )

    value = re.sub(r"\s*([,;:])\s*", r"\1 ", value)
    value = re.sub(r"\s*([.!?])\s*", r"\1 ", value)
    value = re.sub(r"\s+", " ", value).strip()
    if value and value[-1] not in ".!?":
        value += "."
    return value


def _edge_speak(text: str, path: Path) -> bool:
    """Tạo giọng Việt Neural; trả False để caller dùng bộ đọc dự phòng."""
    try:
        import edge_tts  # noqa: F401
    except ImportError:
        return False

    media = path.with_suffix(".mp3")
    voice = os.getenv("VIDEO_TTS_VOICE", "vi-VN-HoaiMyNeural")
    rate = os.getenv("VIDEO_TTS_RATE", "-10%")
    pitch = os.getenv("VIDEO_TTS_PITCH", "-2Hz")
    volume = os.getenv("VIDEO_TTS_VOLUME", "+10%")
    try:
        subprocess.run(
            [
                sys.executable, "-m", "edge_tts",
                "--voice", voice,
                f"--rate={rate}",
                f"--pitch={pitch}",
                f"--volume={volume}",
                "--text", text,
                "--write-media", str(media),
            ],
            check=True,
            timeout=120,
            capture_output=True,
        )
        if not media.exists() or media.stat().st_size <= 1000:
            return False
        subprocess.run(
            [
                _ffmpeg(), "-y", "-i", str(media),
                "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", str(path),
            ],
            check=True,
            timeout=120,
            capture_output=True,
        )
        return path.exists() and path.stat().st_size > 1000
    except Exception as exc:
        log.warning("[video_gen] Edge TTS không dùng được: %s", exc)
        return False
    finally:
        media.unlink(missing_ok=True)


def _speak(text: str, path: Path) -> str:
    text = _prepare_narration(text)
    text_file = path.with_suffix(".txt")
    text_file.write_text(text, encoding="utf-8")

    # Ưu tiên giọng Việt Neural. Windows SAPI trên nhiều máy chỉ có en-US,
    # khiến tiếng Việt bị đọc sai giọng và rất khó nghe.
    if _edge_speak(text, path):
        return "edge_tts_vi-VN-HoaiMyNeural"

    script = Path(__file__).resolve().parent / "synthesize_speech.ps1"
    try:
        subprocess.run(
            ["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass",
             "-File", str(script), "-TextFile", str(text_file), "-OutputFile", str(path)],
            check=True, timeout=120, capture_output=True,
        )
        if path.exists() and path.stat().st_size > 1000:
            return "windows_sapi"
    except Exception:
        pass

    espeak = shutil.which("espeak-ng") or shutil.which("espeak")
    if espeak:
        try:
            subprocess.run([espeak, "-v", "vi", "-s", "145", "-w", str(path), text],
                           check=True, timeout=120, capture_output=True)
            if path.exists() and path.stat().st_size > 1000:
                return "espeak_vi"
        except Exception:
            pass

    # Fallback silent
    word_count = len(text.split())
    _silent(path, max(4, min(20, word_count / 2.2)))
    return "silent_fallback"


def _duration(path: Path) -> float:
    with wave.open(str(path), "rb") as stream:
        return stream.getnframes() / float(stream.getframerate())


# ─────────────────────────────────────────────────────────────────────────────
# FFmpeg
# ─────────────────────────────────────────────────────────────────────────────

def _ffmpeg() -> str:
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception as exc:
        raise RuntimeError("Thiếu imageio-ffmpeg. Chạy: pip install imageio-ffmpeg") from exc


# ─────────────────────────────────────────────────────────────────────────────
# Main Job
# ─────────────────────────────────────────────────────────────────────────────

def generate_video(job_id: str, doc_id: str, max_scenes: int = 7):
    job = VIDEO_JOBS[job_id]
    job["status"] = "running"
    work = VIDEO_DIR / job_id
    work.mkdir(parents=True, exist_ok=True)

    try:
        lesson  = _make_scenes(doc_id, max_scenes)
        ffmpeg  = _ffmpeg()
        segments: List[Path] = []
        engines:  List[str]  = []

        for i, scene in enumerate(lesson["scenes"], 1):
            slide   = work / f"slide_{i:02d}.png"
            audio   = work / f"audio_{i:02d}.wav"
            segment = work / f"segment_{i:02d}.mp4"

            _render(scene, slide, i, len(lesson["scenes"]))
            engine = _speak(scene["narration"], audio)
            engines.append(engine)

            duration = max(2.5, _duration(audio) + 0.5)
            subprocess.run(
                [ffmpeg, "-y",
                 "-loop", "1", "-i", str(slide),
                 "-i",    str(audio),
                 "-t",    f"{duration:.3f}",
                 "-c:v",  "libx264", "-preset", "veryfast",
                 "-pix_fmt", "yuv420p", "-r", "25",
                 "-c:a",  "aac", "-b:a", "128k",
                 "-shortest", str(segment)],
                check=True, timeout=180, capture_output=True,
            )
            segments.append(segment)

        # Ghép tất cả segments
        listing = work / "segments.txt"
        listing.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in segments),
            encoding="utf-8",
        )
        output = VIDEO_DIR / f"{job_id}.mp4"
        subprocess.run(
            [ffmpeg, "-y", "-f", "concat", "-safe", "0",
             "-i", str(listing), "-c", "copy", str(output)],
            check=True, timeout=180, capture_output=True,
        )

        # Tóm tắt cấu trúc video (chapters)
        chapter_summary = [
            {"index": i, "title": s["title"], "type": s.get("type", "content")}
            for i, s in enumerate(lesson["scenes"], 1)
        ]

        manifest = {
            "job_id":       job_id,
            "doc_id":       doc_id,
            "title":        lesson["title"],
            "scenes":       lesson["scenes"],
            "chapters":     chapter_summary,
            "voice_engine": engines[0] if engines else "none",
            "llm_used":     lesson.get("llm_used", False),
            "created_at":   datetime.now(timezone.utc).isoformat(),
            "video_url":    f"/videos/{job_id}/file",
        }
        (VIDEO_DIR / f"{job_id}.json").write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        job.update({"status": "completed", "result": manifest})
        log.info(
            f"[video_gen] ✅ Job {job_id} hoàn thành: "
            f"{len(segments)} scenes, LLM={'yes' if lesson.get('llm_used') else 'no'}"
        )

    except Exception as exc:
        log.exception(f"[video_gen] ❌ Job {job_id} thất bại: {exc}")
        job.update({"status": "failed", "error": str(exc)})


def create_video_job(doc_id: str, max_scenes: int = 7) -> Dict[str, Any]:
    if not get_document_content(doc_id):
        raise ValueError("Document not found")
    job_id = uuid.uuid4().hex
    job = {
        "job_id":     job_id,
        "doc_id":     doc_id,
        "status":     "pending",
        "result":     None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    VIDEO_JOBS[job_id] = job
    return job
