
# ĐỀ CƯƠNG CHI TIẾT ĐỒ ÁN TỐT NGHIỆP
## NGÀNH CÔNG NGHỆ THÔNG TIN

---

| Thông tin | Chi tiết |
|---|---|
| **Họ tên sinh viên** | Phạm Hoàng Kha |
| **MSSV** | 110122008 |
| **Lớp** | DA22TTA |
| **Khóa** | 2022 – 2026 |
| **Giảng viên hướng dẫn** | [ĐIỀN TÊN GIẢNG VIÊN VÀO ĐÂY] |
| **Khoa/Bộ môn** | Công nghệ Thông tin |
| **Học kỳ thực hiện** | [ĐIỀN HỌC KỲ, VD: Học kỳ 2, 2025-2026] |

---

## TÊN ĐỀ TÀI

**Xây dựng hệ thống Multi-Agent hỗ trợ cá nhân hóa lộ trình học tập cho sinh viên trên nền tảng LMS tại Đại học Trà Vinh**

*(Tiếng Anh: Building a Multi-Agent System to Support Personalized Learning Pathways for Students on the LMS Platform at Tra Vinh University)*

---

## 1. LÝ DO CHỌN ĐỀ TÀI

Trong bối cảnh chuyển đổi số giáo dục ngày càng mạnh mẽ, các hệ thống quản lý học tập (LMS – Learning Management System) đã trở thành nền tảng quan trọng trong dạy và học tại các trường đại học. Tuy nhiên, hầu hết các hệ thống LMS hiện tại vẫn hoạt động theo mô hình "một cỡ phù hợp cho tất cả" (one-size-fits-all), chưa thực sự đáp ứng được nhu cầu học tập cá nhân hóa của từng sinh viên.

Tại Đại học Trà Vinh, hệ thống LMS đang được triển khai và sử dụng rộng rãi, song việc khai thác dữ liệu học tập để hỗ trợ sinh viên theo học trình cá nhân hóa vẫn còn hạn chế. Sinh viên thường gặp khó khăn trong việc xác định tài nguyên phù hợp, lập kế hoạch học tập hiệu quả và nhận được sự hỗ trợ kịp thời khi có nguy cơ học kém.

Hệ thống Multi-Agent (MAS) với khả năng phối hợp giữa nhiều tác tử thông minh, kết hợp với các kỹ thuật học máy và phân tích dữ liệu học tập (Learning Analytics), mở ra cơ hội xây dựng một hệ thống hỗ trợ học tập thông minh, tự động và cá nhân hóa cao. Đây là hướng nghiên cứu tiên tiến, phù hợp với xu hướng EdTech toàn cầu và nhu cầu thực tiễn tại trường.

Vì vậy, đề tài này được chọn nhằm đề xuất và xây dựng một hệ thống Multi-Agent tích hợp với LMS, góp phần nâng cao chất lượng đào tạo và trải nghiệm học tập của sinh viên Đại học Trà Vinh.

---

## 2. MỤC TIÊU CỦA ĐỀ TÀI

### 2.1. Mục tiêu tổng quát

Xây dựng một hệ thống Multi-Agent thông minh tích hợp với nền tảng LMS, có khả năng cá nhân hóa lộ trình học tập cho sinh viên dựa trên hành vi, năng lực và kết quả học tập thực tế.

### 2.2. Mục tiêu cụ thể

- Đề xuất mô hình Multi-Agent kết hợp Learning Analytics và Recommendation System cho bài toán cá nhân hóa học tập.
- Xây dựng **Student Modeling Agent** nhằm tạo hồ sơ người học động (dynamic profile) dựa trên hành vi, năng lực và kết quả học tập.
- Phát triển **Recommendation Agent** sử dụng các kỹ thuật AI/ML (Collaborative Filtering, Content-based, Embedding-based).
- Xây dựng **Planning Agent** tối ưu hóa lộ trình học theo thời gian (deadline, workload, năng lực tiếp thu).
- Xây dựng **Monitoring & Intervention Agent** để phát hiện nguy cơ học kém và đề xuất can thiệp kịp thời.
- Thiết kế cơ chế giao tiếp giữa các agent (Agent Communication Protocol) nhằm phối hợp ra quyết định.
- Đánh giá hệ thống dựa trên các chỉ số học thuật và thực nghiệm (Precision, Recall, NDCG).

---

## 3. ĐỐI TƯỢNG VÀ PHẠM VI NGHIÊN CỨU

### 3.1. Đối tượng nghiên cứu

- Hệ thống Multi-Agent (MAS) và ứng dụng trong giáo dục.
- Hệ thống gợi ý (Recommendation System) và các kỹ thuật cá nhân hóa học tập.
- Dữ liệu hành vi học tập của sinh viên trên nền tảng LMS.
- Các thuật toán học máy phục vụ phân tích và dự đoán kết quả học tập.

### 3.2. Phạm vi nghiên cứu

- **Phạm vi về hệ thống**: Tích hợp với hệ thống LMS của Đại học Trà Vinh (Moodle hoặc hệ thống nội bộ tương đương).
- **Phạm vi về dữ liệu**: Dữ liệu học tập của sinh viên trong các học kỳ gần nhất, bao gồm lịch sử truy cập, kết quả kiểm tra, thời gian học tập.
- **Phạm vi về người dùng**: Tập trung vào đối tượng sinh viên đại học và hỗ trợ một phần cho giảng viên trong việc theo dõi tiến độ học tập.
- **Phạm vi về kỹ thuật**: Áp dụng các kỹ thuật Machine Learning, Deep Learning, và Optimization trong ngữ cảnh cá nhân hóa học tập.
- **Không bao gồm**: Phát triển toàn bộ hệ thống LMS từ đầu; chỉ xây dựng lớp Multi-Agent tích hợp phía trên LMS có sẵn.

---

## 4. NỘI DUNG THỰC HIỆN

### 4.1. Nghiên cứu tổng quan lý thuyết

- Tìm hiểu về hệ thống quản lý học tập (LMS) và bài toán cá nhân hóa học tập.
- Nghiên cứu mô hình hệ đa tác tử (Multi-Agent System) và cơ chế giao tiếp giữa các tác tử.
- Khảo sát các phương pháp xây dựng hệ gợi ý (Recommendation System) như Collaborative Filtering, Content-based và Hybrid.
- Nghiên cứu các kỹ thuật học thích nghi (Adaptive Learning) và theo dõi tri thức (Knowledge Tracing).
- Tìm hiểu các phương pháp phân tích dữ liệu học tập (Learning Analytics).

### 4.2. Phân tích yêu cầu hệ thống

- Xác định các tác nhân tham gia hệ thống (sinh viên, giảng viên, hệ thống LMS).
- Phân tích các chức năng chính: gợi ý học tập, theo dõi tiến độ, lập kế hoạch học.
- Xây dựng mô hình dữ liệu bao gồm: hồ sơ người học (Student Profile), lịch sử học tập, thông tin khóa học.
- Xác định các yêu cầu phi chức năng như hiệu năng, khả năng mở rộng và bảo mật.

### 4.3. Thiết kế hệ thống

- Thiết kế kiến trúc tổng thể gồm các thành phần: Frontend, Backend, AI Service và Agent Layer.
- Thiết kế hệ Multi-Agent với các tác tử:
  - **Student Modeling Agent**: Thu thập và cập nhật hồ sơ người học động.
  - **Recommendation Agent**: Gợi ý tài nguyên và khóa học phù hợp.
  - **Learning Coach Agent (LLM-based)**: Tương tác tự nhiên, tối ưu hóa lộ trình và giải đáp thắc mắc.
  - **Monitoring & Intervention Agent**: Theo dõi tiến độ học tập, phát hiện và xử lý nguy cơ học kém.
- Xây dựng cơ chế giao tiếp giữa các tác tử (Agent Communication Protocol – ACP).
- Thiết kế các sơ đồ UML: Use Case, Sequence, Activity và Class Diagram.
- Thiết kế cơ sở dữ liệu phục vụ lưu trữ và xử lý thông tin học tập.

### 4.4. Xây dựng hệ thống

- Phát triển Backend xử lý nghiệp vụ và cung cấp API RESTful.
- Phát triển Frontend cung cấp giao diện người dùng thân thiện và trực quan.
- Xây dựng dịch vụ AI phục vụ cho việc gợi ý và phân tích dữ liệu.
- Cài đặt và tích hợp các tác tử trong hệ Multi-Agent.

### 4.5. Xây dựng mô hình gợi ý và tối ưu hóa

- Áp dụng các phương pháp gợi ý: Collaborative Filtering, Content-based và Embedding-based.
- Xây dựng mô hình biểu diễn dữ liệu người học và khóa học.
- Mô hình hóa bài toán lập kế hoạch học tập như một bài toán tối ưu.
- Đề xuất phương pháp cải thiện chất lượng gợi ý và lộ trình học.

### 4.6. Tích hợp hệ thống với LMS

- Thu thập dữ liệu thực tế từ hệ thống LMS (Moodle hoặc hệ thống nội bộ).
- Thực hiện tăng cường dữ liệu (data augmentation) nhằm mở rộng tập dữ liệu phục vụ phân tích.
- Chuẩn hóa và đồng bộ dữ liệu để sử dụng cho các mô hình phân tích và gợi ý.

### 4.7. Thử nghiệm và đánh giá hệ thống

- Thực hiện kiểm thử chức năng và hiệu năng hệ thống.
- Đánh giá chất lượng gợi ý dựa trên các chỉ số như Precision, Recall, NDCG.
- So sánh hiệu quả giữa hệ thống gợi ý có cá nhân hóa (Hybrid) và không cá nhân hóa (Random Baseline).
- Ứng dụng phương pháp A/B Testing để đo lường mức độ cải thiện năng lực (Learning Gain) trước và sau khi được hệ thống can thiệp.
- Phân tích kết quả và đề xuất hướng cải tiến.

---

## 5. PHƯƠNG PHÁP THỰC HIỆN

### 5.1. Phương pháp nghiên cứu tài liệu

- Thu thập và tổng hợp các tài liệu khoa học từ IEEE, Springer, Google Scholar liên quan đến Multi-Agent System, Recommendation System và Learning Analytics.
- Phân tích và lựa chọn các mô hình, thuật toán phù hợp với bài toán cá nhân hóa học tập.

### 5.2. Phương pháp phân tích và thiết kế hệ thống

- Áp dụng phương pháp phân tích hệ thống hướng đối tượng (OOA/OOD).
- Sử dụng các sơ đồ UML (Use Case, Sequence, Activity, Class Diagram) để mô hình hóa hệ thống.
- Thiết kế kiến trúc hệ thống theo hướng phân lớp và dễ mở rộng (Layered & Scalable Architecture).

### 5.3. Phương pháp phát triển phần mềm

- Áp dụng mô hình **Agile/Scrum** để tổ chức và quản lý tiến độ thực hiện.
- Chia nhỏ hệ thống thành các module và phát triển theo từng giai đoạn (Sprint).
- Sử dụng công cụ quản lý mã nguồn (GitHub) và quản lý công việc (Jira/Trello).

### 5.4. Phương pháp xây dựng hệ Multi-Agent

- Thiết kế các tác tử với chức năng độc lập và có khả năng phối hợp.
- Áp dụng cơ chế giao tiếp giữa các tác tử dựa trên trao đổi thông điệp (message passing).
- Triển khai kiến trúc hướng sự kiện (event-driven architecture) để đảm bảo tính linh hoạt và mở rộng.

### 5.5. Phương pháp áp dụng trí tuệ nhân tạo

Sử dụng các kỹ thuật xây dựng hệ gợi ý:

| Kỹ thuật | Mô tả |
|---|---|
| Collaborative Filtering | Lọc cộng tác dựa trên hành vi của nhóm người dùng tương tự |
| Content-based Filtering | Gợi ý dựa trên đặc trưng nội dung tài nguyên học tập |
| Hybrid / Embedding-based (FAISS) | Kết hợp nhiều phương pháp, biểu diễn vector để tìm kiếm tương tự |

- Xây dựng mô hình biểu diễn dữ liệu người học và khóa học.
- Áp dụng các phương pháp phân tích dữ liệu học tập (Learning Analytics).

### 5.6. Phương pháp tối ưu hóa (Reranking)

- Mô hình hóa bài toán lập lộ trình học tập như một bài toán tối ưu (Optimization Problem).
- Áp dụng thuật toán **MMR (Maximal Marginal Relevance)** để cân bằng giữa độ chính xác (Relevance) và tính đa dạng (Diversity) của danh sách tài liệu gợi ý.
- Cân bằng giữa khối lượng học tập, thời gian và hiệu quả tiếp thu dựa trên mô hình BKT/DKT.

### 5.7. Phương pháp kiểm thử và đánh giá

- Thực hiện kiểm thử chức năng (Functional Testing) và kiểm thử hệ thống (System Testing).
- Đánh giá hiệu quả hệ thống dựa trên các chỉ số:

| Chỉ số | Ý nghĩa |
|---|---|
| Precision | Tỉ lệ gợi ý chính xác trong tổng số gợi ý |
| Recall | Tỉ lệ gợi ý đúng được tìm ra trong tổng số mục phù hợp |
| Accuracy | Độ chính xác tổng thể của hệ thống dự đoán |
| NDCG | Normalized Discounted Cumulative Gain – đánh giá chất lượng xếp hạng |
| F1-Score | Trung bình điều hòa của Precision và Recall |

- Phân tích đối chứng (A/B Testing) để đánh giá tác động của can thiệp cá nhân hóa đối với sự tiến bộ của người học.
- So sánh kết quả giữa các phương pháp và mô hình khác nhau.

---

## 6. CÔNG NGHỆ VÀ CÔNG CỤ SỬ DỤNG

### 6.1. Ngôn ngữ lập trình & Framework

| Thành phần | Công nghệ | Lý do lựa chọn |
|---|---|---|
| Backend | Python (FastAPI) | Hỗ trợ tốt cho AI/ML, hiệu năng cao, bất đồng bộ |
| Frontend | React.js / Streamlit | Giao diện hiện đại, phát triển nhanh chóng |
| AI/ML Service | PyTorch, NumPy, Gemini 2.0 Flash API | Huấn luyện DKT/BKT và cốt lõi ngôn ngữ cho Agent |
| Agent Framework | LangGraph | Hỗ trợ thiết kế luồng đồ thị trạng thái (StateGraph) có bộ nhớ |
| Vector Search | FAISS | Tìm kiếm embedding hiệu quả |

### 6.2. Cơ sở dữ liệu

| Loại | Công nghệ | Mục đích |
|---|---|---|
| Relational DB | PostgreSQL / MySQL | Lưu trữ dữ liệu học tập, hồ sơ sinh viên |
| NoSQL | MongoDB | Lưu trữ log hành vi, dữ liệu phi cấu trúc |
| Cache | Redis | Caching kết quả gợi ý, session management |
| Vector DB | FAISS / Pinecone | Lưu trữ embedding cho hệ gợi ý |

### 6.3. Công cụ hỗ trợ

| Công cụ | Mục đích |
|---|---|
| Docker / Docker Compose | Triển khai và quản lý container |
| GitHub | Quản lý mã nguồn, version control |
| Jupyter Notebook | Phân tích và thực nghiệm mô hình ML |
| Postman | Kiểm thử API |
| Draw.io / Lucidchart | Vẽ sơ đồ UML và kiến trúc hệ thống |
| Jira / Trello | Quản lý tiến độ theo Agile/Scrum |

### 6.4. Nền tảng tích hợp

- **LMS**: Moodle (sử dụng Moodle REST API) hoặc hệ thống LMS nội bộ của Đại học Trà Vinh.
- **Message Queue**: RabbitMQ / Apache Kafka (cho giao tiếp bất đồng bộ giữa các agent).

---

## 7. DỰ KIẾN KẾT QUẢ ĐẠT ĐƯỢC

### 7.1. Sản phẩm hệ thống

- **Hệ thống Multi-Agent** hoàn chỉnh bao gồm 4 khối tác tử chính: Student Modeling, Recommendation, Learning Coach (LLM), và Monitoring/Intervention Agent.
- **Backend API** cung cấp các dịch vụ phân tích học tập và gợi ý lộ trình.
- **Giao diện Frontend** thân thiện với người dùng, hiển thị lộ trình học tập được cá nhân hóa.
- **Module tích hợp LMS** cho phép đồng bộ dữ liệu từ Moodle.

### 7.2. Kết quả nghiên cứu

- Báo cáo đánh giá hiệu quả hệ thống với các chỉ số Precision, Recall, NDCG.
- So sánh kết quả trước và sau khi áp dụng cá nhân hóa.
- Phân tích điểm mạnh, hạn chế và hướng phát triển tiếp theo.

### 7.3. Tài liệu

- Báo cáo đồ án tốt nghiệp đầy đủ.
- Tài liệu hướng dẫn triển khai và sử dụng hệ thống.
- Mã nguồn được tổ chức rõ ràng trên GitHub.

---

## 8. KẾ HOẠCH THỰC HIỆN

### 8.1. Phân chia giai đoạn

| Giai đoạn | Nội dung | Thời gian dự kiến |
|---|---|---|
| **Giai đoạn 1** | Nghiên cứu lý thuyết, thu thập tài liệu, khảo sát hiện trạng LMS | Tuần 1 – 4 |
| **Giai đoạn 2** | Phân tích yêu cầu, thiết kế kiến trúc, vẽ sơ đồ UML | Tuần 5 – 7 |
| **Giai đoạn 3** | Xây dựng Backend, thiết kế CSDL, xây dựng API | Tuần 8 – 11 |
| **Giai đoạn 4** | Phát triển các Agent, tích hợp AI/ML models | Tuần 12 – 16 |
| **Giai đoạn 5** | Phát triển Frontend, tích hợp với LMS | Tuần 17 – 19 |
| **Giai đoạn 6** | Kiểm thử, đánh giá, thu thập kết quả thực nghiệm | Tuần 20 – 22 |
| **Giai đoạn 7** | Viết báo cáo, hoàn thiện tài liệu, chuẩn bị bảo vệ | Tuần 23 – 25 |

### 8.2. Sơ đồ Gantt (tóm tắt)

```
Tuần:       1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25
Giai đoạn 1 ████████████████
Giai đoạn 2                 ████████████
Giai đoạn 3                             ████████████████
Giai đoạn 4                                             ████████████████████
Giai đoạn 5                                                             ████████████
Giai đoạn 6                                                                     ████████████
Giai đoạn 7                                                                             ██████████
```

---

## 9. TÀI LIỆU THAM KHẢO DỰ KIẾN

### Sách và tài liệu chuyên ngành

1. Russell, S., & Norvig, P. (2021). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson.
2. Wooldridge, M. (2009). *An Introduction to MultiAgent Systems* (2nd ed.). Wiley.
3. Ricci, F., Rokach, L., & Shapira, B. (2015). *Recommender Systems Handbook* (2nd ed.). Springer.

### Bài báo khoa học

4. Baker, R. S., & Inventado, P. S. (2014). Educational data mining and learning analytics. *Learning Analytics: From Research to Practice*, 61-75.
5. Corbett, A. T., & Anderson, J. R. (1994). Knowledge tracing: Modeling the acquisition of procedural knowledge. *User Modeling and User-Adapted Interaction*, 4(4), 253-278.
6. Piech, C., et al. (2015). Deep knowledge tracing. *Advances in Neural Information Processing Systems*, 28.
7. Khanal, S. S., et al. (2020). A systematic review: Machine learning based recommendation systems for e-learning. *Education and Information Technologies*, 25(4), 2635-2664.
8. Troussas, C., et al. (2019). Multi-agent recommendation system for personalized learning using an ontology. *Computers in Human Behavior*, 100, 1-9.

### Tài liệu kỹ thuật và chuẩn

9. FIPA (Foundation for Intelligent Physical Agents). (2002). *FIPA ACL Message Structure Specification*. IEEE Computer Society.
10. Moodle Documentation. (2023). *Moodle Web Services API*. Retrieved from https://docs.moodle.org

---

## 10. LỜI CAM KẾT

Tôi xin cam kết rằng đề tài này là công trình nghiên cứu độc lập của cá nhân tôi, dưới sự hướng dẫn của giảng viên hướng dẫn. Các nội dung và kết quả trình bày trong đề cương là trung thực và chưa được công bố trong bất kỳ công trình nào khác.

---

## 11. XÁC NHẬN VÀ PHÊ DUYỆT

| | Sinh viên thực hiện | Giảng viên hướng dẫn | Trưởng Bộ môn/Khoa |
|---|---|---|---|
| **Ký tên** | | | |
| **Họ tên** | Phạm Hoàng Kha | [ĐIỀN TÊN GIẢNG VIÊN] | [ĐIỀN TÊN TRƯỞNG BỘ MÔN] |
| **Ngày** | &nbsp; &nbsp; /&nbsp; &nbsp; /2026 | &nbsp; &nbsp; /&nbsp; &nbsp; /2026 | &nbsp; &nbsp; /&nbsp; &nbsp; /2026 |

---

*Đề cương này được lập theo mẫu của Đại học Trà Vinh, Khoa Công nghệ Thông tin.*
