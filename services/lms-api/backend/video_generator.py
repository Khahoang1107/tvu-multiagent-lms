"""Grounded document-to-MP4 generation for the LMS RAG service."""
from __future__ import annotations
import json, re, shutil, subprocess, textwrap, uuid, wave
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List
from PIL import Image, ImageDraw, ImageFont
try:
    from knowledge_base import get_document_content
except ImportError:
    from .knowledge_base import get_document_content

VIDEO_DIR = Path(__file__).resolve().parent.parent / "data" / "generated_videos"
VIDEO_DIR.mkdir(parents=True, exist_ok=True)
VIDEO_JOBS: Dict[str, Dict[str, Any]] = {}

def _clean(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip().replace("ï»¿", "").replace("\ufeff", "")

def _font(size: int, bold: bool = False):
    names = ["arialbd.ttf" if bold else "arial.ttf", "segoeuib.ttf" if bold else "segoeui.ttf"]
    for name in names:
        path = Path("C:/Windows/Fonts") / name
        if path.exists(): return ImageFont.truetype(str(path), size=size)
    return ImageFont.load_default()

def _wrap(draw, text: str, font, width: int) -> List[str]:
    lines, current = [], ""
    for word in text.split():
        candidate = f"{current} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=font)[2] <= width: current = candidate
        else:
            if current: lines.append(current)
            current = word
    if current: lines.append(current)
    return lines

def _make_scenes(doc_id: str, max_scenes: int) -> Dict[str, Any]:
    content = get_document_content(doc_id)
    if not content: raise ValueError("Không tìm thấy tài liệu trong kho RAG")
    doc, chunks = content["document"], content["chunks"]
    useful = [_clean(str(c.get("text", ""))) for c in chunks]
    useful = [x for x in useful if len(x) >= 40]
    if not useful: raise ValueError("Tài liệu không có đủ nội dung để tạo video")
    title = _clean(doc.get("title") or doc.get("filename") or "Bài giảng AI")
    scenes = [{"title": title, "bullets": [f"Môn học: {doc.get('subject') or doc.get('course_code') or 'Chưa phân loại'}", f"Kỹ năng: {doc.get('skill_id') or 'Tổng quan'}"], "narration": f"Xin chào. Trong bài học này, chúng ta cùng tìm hiểu tài liệu {title}.", "source": doc.get("filename", title)}]
    for i, (chunk, text) in enumerate(zip(chunks, useful[:max_scenes-2]), 1):
        sentences = re.split(r"(?<=[.!?])\s+", text)
        bullets = [s[:180].strip(" -") for s in sentences if len(s.strip()) > 20][:4] or textwrap.wrap(text, 120)[:4]
        scenes.append({"title": f"Nội dung trọng tâm {i}", "bullets": bullets, "narration": " ".join(bullets)[:900], "source": chunk.get("source_label", doc.get("filename", title))})
    scenes.append({"title": "Tổng kết", "bullets": ["Ôn lại các khái niệm trọng tâm", "Đối chiếu với tài liệu nguồn", "Thực hành bằng bài trắc nghiệm thích ứng"], "narration": "Bạn vừa hoàn thành phần nội dung chính. Hãy xem lại tài liệu nguồn và làm bài trắc nghiệm để củng cố kiến thức.", "source": doc.get("filename", title)})
    return {"title": title, "document": doc, "scenes": scenes[:max_scenes]}

def _render(scene, output: Path, number: int, total: int):
    image = Image.new("RGB", (1280, 720), "#07152b"); draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((55,45,1225,675), 28, fill="#0d2342", outline="#2f80ed", width=3)
    draw.rectangle((55,45,1225,145), fill="#0b5cab")
    title_font, body_font, small_font = _font(38, True), _font(27), _font(19)
    y = 62
    for line in _wrap(draw, scene["title"], title_font, 1050)[:2]: draw.text((95,y), line, font=title_font, fill="white"); y += 43
    y = 180
    for bullet in scene.get("bullets", [])[:5]:
        draw.ellipse((98,y+8,114,y+24), fill="#ffbf3f")
        for line in _wrap(draw, bullet, body_font, 1000)[:3]: draw.text((135,y), line, font=body_font, fill="#eef5ff"); y += 39
        y += 18
    draw.text((90,625), f"Nguồn: {_clean(scene.get('source','Tài liệu RAG'))[:105]}", font=small_font, fill="#9fc5ef")
    draw.text((1110,625), f"{number}/{total}", font=small_font, fill="#9fc5ef")
    image.save(output, "PNG")

def _silent(path: Path, seconds: float):
    rate = 16000
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1); out.setsampwidth(2); out.setframerate(rate); out.writeframes(b"\x00\x00" * int(rate*seconds))

def _speak(text: str, path: Path) -> str:
    text_file = path.with_suffix(".txt")
    text_file.write_text(text, encoding="utf-8")
    script = Path(__file__).resolve().parent / "synthesize_speech.ps1"
    try:
        subprocess.run(["powershell.exe","-NoProfile","-ExecutionPolicy","Bypass","-File",str(script),"-TextFile",str(text_file),"-OutputFile",str(path)], check=True, timeout=120, capture_output=True)
        if path.exists() and path.stat().st_size > 1000: return "windows_sapi"
    except Exception: pass
    espeak = shutil.which("espeak-ng") or shutil.which("espeak")
    if espeak:
        try:
            subprocess.run([espeak, "-v", "vi", "-s", "145", "-w", str(path), text], check=True, timeout=120, capture_output=True)
            if path.exists() and path.stat().st_size > 1000: return "espeak_vi"
        except Exception: pass
    _silent(path, max(4, min(18, len(text.split())/2.3))); return "silent_fallback"

def _duration(path: Path) -> float:
    with wave.open(str(path), "rb") as stream: return stream.getnframes()/float(stream.getframerate())

def _ffmpeg() -> str:
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception as exc: raise RuntimeError("Thiếu imageio-ffmpeg") from exc

def generate_video(job_id: str, doc_id: str, max_scenes: int = 6):
    job = VIDEO_JOBS[job_id]; job["status"] = "running"; work = VIDEO_DIR/job_id; work.mkdir(parents=True, exist_ok=True)
    try:
        lesson, ffmpeg, segments, engines = _make_scenes(doc_id,max_scenes), _ffmpeg(), [], []
        for i, scene in enumerate(lesson["scenes"],1):
            slide, audio, segment = work/f"slide_{i:02d}.png", work/f"audio_{i:02d}.wav", work/f"segment_{i:02d}.mp4"
            _render(scene,slide,i,len(lesson["scenes"])); engines.append(_speak(scene["narration"],audio)); duration=max(2,_duration(audio)+.4)
            subprocess.run([ffmpeg,"-y","-loop","1","-i",str(slide),"-i",str(audio),"-t",f"{duration:.3f}","-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p","-r","25","-c:a","aac","-b:a","128k","-shortest",str(segment)], check=True, timeout=180, capture_output=True); segments.append(segment)
        listing=work/"segments.txt"; listing.write_text("\n".join(f"file '{p.as_posix()}'" for p in segments),encoding="utf-8")
        output=VIDEO_DIR/f"{job_id}.mp4"; subprocess.run([ffmpeg,"-y","-f","concat","-safe","0","-i",str(listing),"-c","copy",str(output)],check=True,timeout=180,capture_output=True)
        manifest={"job_id":job_id,"doc_id":doc_id,"title":lesson["title"],"scenes":lesson["scenes"],"voice_engine":engines[0] if engines else "none","created_at":datetime.now(timezone.utc).isoformat(),"video_url":f"/videos/{job_id}/file"}
        (VIDEO_DIR/f"{job_id}.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8"); job.update({"status":"completed","result":manifest})
    except Exception as exc: job.update({"status":"failed","error":str(exc)})

def create_video_job(doc_id: str, max_scenes: int = 6):
    if not get_document_content(doc_id): raise ValueError("Document not found")
    job_id=uuid.uuid4().hex; job={"job_id":job_id,"doc_id":doc_id,"status":"pending","result":None,"created_at":datetime.now(timezone.utc).isoformat()}; VIDEO_JOBS[job_id]=job; return job
