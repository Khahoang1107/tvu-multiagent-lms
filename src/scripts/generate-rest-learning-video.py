"""Build the local REST constraints lesson video used by the recommendation UI."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "services" / "lms-api" / "backend"))

from video_generator import _duration, _ffmpeg, _render, _speak  # noqa: E402


SCENES = [
    {
        "title": "6 ràng buộc cốt lõi của REST",
        "bullets": [
            "Mục tiêu: giải thích và nhận diện 6 ràng buộc REST",
            "Liên hệ trực tiếp PLO2 / soa_LO2",
            "Minh họa bằng API quản lý khóa học",
        ],
        "narration": "Chào bạn. Bài học này giải thích sáu ràng buộc cốt lõi của kiến trúc REST và cách áp dụng chúng vào API quản lý khóa học.",
        "source": "Học liệu SOA - REST constraints",
    },
    {
        "title": "1. Client - Server",
        "bullets": [
            "Client phụ trách giao diện và trải nghiệm người dùng",
            "Server quản lý dữ liệu và quy tắc nghiệp vụ",
            "Hai phía phát triển độc lập thông qua hợp đồng API",
        ],
        "narration": "Ràng buộc client server tách giao diện khỏi dữ liệu và nghiệp vụ. Trình duyệt gọi API, còn server xác thực, xử lý và trả biểu diễn tài nguyên. Sự phân tách này giúp hai phía thay đổi độc lập.",
        "source": "REST architectural style",
    },
    {
        "title": "2. Stateless",
        "bullets": [
            "Mỗi request chứa đủ thông tin để server xử lý",
            "Server không giữ phiên hội thoại của client",
            "JWT hoặc access token được gửi trong từng request",
        ],
        "narration": "Stateless nghĩa là mỗi yêu cầu phải tự mô tả đầy đủ. Ví dụ, access token được gửi trong header Authorization của từng request. Server không dựa vào ngữ cảnh của yêu cầu trước, nên dễ mở rộng theo chiều ngang.",
        "source": "REST architectural style",
    },
    {
        "title": "3. Cacheable",
        "bullets": [
            "Response phải nói rõ có được cache hay không",
            "Cache-Control và ETag giảm request lặp lại",
            "Không cache dữ liệu cá nhân hoặc thay đổi liên tục",
        ],
        "narration": "Cacheable yêu cầu response công bố chính sách bộ nhớ đệm. Cache Control max age ba trăm cho phép tái sử dụng response trong năm phút. ETag hỗ trợ kiểm tra dữ liệu đã thay đổi hay chưa.",
        "source": "HTTP caching semantics",
    },
    {
        "title": "4. Uniform Interface",
        "bullets": [
            "URL định danh tài nguyên: /courses/42",
            "GET, POST, PUT, PATCH, DELETE có ngữ nghĩa thống nhất",
            "Representation tự mô tả qua status, header và body",
        ],
        "narration": "Uniform interface là ràng buộc trung tâm của REST. API dùng URI để định danh tài nguyên, HTTP method để biểu đạt thao tác, và response tự mô tả bằng status code, header cùng nội dung JSON.",
        "source": "REST architectural style",
    },
    {
        "title": "5. Layered System",
        "bullets": [
            "Client không cần biết đang nối trực tiếp tới server nào",
            "API Gateway, proxy và load balancer là các lớp trung gian",
            "Mỗi lớp chỉ nhìn thấy lớp kế cận",
        ],
        "narration": "Layered system cho phép thêm API Gateway, reverse proxy, cache hoặc load balancer giữa client và dịch vụ. Client vẫn dùng cùng hợp đồng API và không cần biết cấu trúc triển khai phía sau.",
        "source": "REST architectural style",
    },
    {
        "title": "6. Code on Demand (tùy chọn)",
        "bullets": [
            "Server có thể gửi mã thực thi cho client",
            "Ví dụ: JavaScript tải về từ máy chủ",
            "Đây là ràng buộc REST duy nhất không bắt buộc",
        ],
        "narration": "Code on demand cho phép server mở rộng chức năng client bằng mã được tải về, thường là JavaScript. Đây là ràng buộc duy nhất mang tính tùy chọn trong REST.",
        "source": "REST architectural style",
    },
    {
        "title": "Tự kiểm tra và áp dụng",
        "bullets": [
            "JWT mỗi request minh họa Stateless",
            "Cache-Control minh họa Cacheable",
            "API Gateway minh họa Layered System",
            "Thiết kế /courses/{id} theo Uniform Interface",
        ],
        "narration": "Hãy tự kiểm tra. JWT trong mỗi request liên quan đến stateless. Cache Control liên quan đến cacheable. API Gateway là một lớp trong layered system. Khi thiết kế endpoint, hãy giữ giao diện thống nhất và hướng tài nguyên.",
        "source": "Bài tập củng cố soa_LO2",
    },
]


def main() -> None:
    output = ROOT / "web" / "frontend" / "frontend" / "assets" / "videos" / "rest-constraints.mp4"
    work = ROOT / ".cache" / "rest-video"
    output.parent.mkdir(parents=True, exist_ok=True)
    work.mkdir(parents=True, exist_ok=True)
    ffmpeg = _ffmpeg()
    segments = []
    for index, scene in enumerate(SCENES, 1):
        slide = work / f"slide_{index:02d}.png"
        audio = work / f"audio_{index:02d}.wav"
        segment = work / f"segment_{index:02d}.mp4"
        _render(scene, slide, index, len(SCENES))
        _speak(scene["narration"], audio)
        duration = max(3, _duration(audio) + 0.5)
        subprocess.run(
            [ffmpeg, "-y", "-loop", "1", "-i", str(slide), "-i", str(audio),
             "-t", f"{duration:.3f}", "-c:v", "libx264", "-preset", "veryfast",
             "-pix_fmt", "yuv420p", "-r", "25", "-c:a", "aac", "-b:a", "128k",
             "-shortest", str(segment)],
            check=True,
            capture_output=True,
        )
        segments.append(segment)
    listing = work / "segments.txt"
    listing.write_text("\n".join(f"file '{part.as_posix()}'" for part in segments), encoding="utf-8")
    subprocess.run([ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", str(output)], check=True, capture_output=True)
    print(output)


if __name__ == "__main__":
    main()
