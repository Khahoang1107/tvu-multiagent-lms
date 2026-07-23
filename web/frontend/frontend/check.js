

// API Configurations
const LOCAL_DEVELOPMENT = ['localhost', '127.0.0.1'].includes(window.location.hostname);
let MAS_API = LOCAL_DEVELOPMENT ? 'http://localhost:8000/api' : '/mas/api';
let LMS_API = LOCAL_DEVELOPMENT ? 'http://localhost:8001' : '/lms';
let QUIZ_API = LOCAL_DEVELOPMENT ? 'http://localhost:8002' : '/quiz-api';

// Global Session State
let currentUser = null;
let currentRole = 'student';
let selectedCourse = 'soa';
let activeStudentCourse = 'QLDA_CNTT';
let isApiOnline = false;
let teacherContentCache = { docs: [], urls: [] };
let latestQuizSkillStates = [];
let teacherClassDataset = null;
let teacherStudentCache = [];
let studentBktZoom = 1;
let latestStudentBktMastery = {};
let studentProgressCourseInitialized = false;
const QUIZ_QUESTION_COUNT = 20;

const STUDENT_PROGRESS_COURSES = {
  SOA: {
    name: 'Kiến trúc hướng dịch vụ',
    mastery: { soa_LO1: 0.72, soa_LO2: 0.28, soa_LO3: 0.51, soa_LO4: 0.38 },
    skill_names: { soa_LO1: 'Nguyên lý SOA', soa_LO2: 'Thiết kế RESTful API', soa_LO3: 'SOAP và Web Services', soa_LO4: 'Microservices' }
  },
  QLDA_CNTT: {
    name: 'Quản trị dự án CNTT',
    mastery: { CLO1: 0.74, CLO2: 0.64, CLO3: 0.52, CLO4: 0.56 },
    skill_names: { CLO1: 'Lập kế hoạch dự án', CLO2: 'Quản lý phạm vi và rủi ro', CLO3: 'Ước lượng thời gian và chi phí', CLO4: 'Theo dõi tiến độ' }
  },
  DBS: {
    name: 'Cơ sở dữ liệu',
    mastery: { dbs_LO1: 0.78, dbs_LO2: 0.69, dbs_LO3: 0.55, dbs_LO4: 0.62 },
    skill_names: { dbs_LO1: 'Mô hình dữ liệu', dbs_LO2: 'SQL', dbs_LO3: 'Tối ưu truy vấn', dbs_LO4: 'Giao dịch và phục hồi' }
  },
  WEB: {
    name: 'Thiết kế Web',
    mastery: { web_LO1: 0.82, web_LO2: 0.76, web_LO3: 0.68, web_LO4: 0.72 },
    skill_names: { web_LO1: 'HTML ngữ nghĩa', web_LO2: 'CSS responsive', web_LO3: 'JavaScript DOM', web_LO4: 'Khả năng truy cập' }
  }
};

// Mock Database (Fallback engine for absolute safety)
const dbMock = {
  students: {
    1001: {
      student_id: 1001, moodle_student_id: "110122008", name: "Nguyễn Văn Minh", email: "minh.nguyen@tvu.edu.vn",
      skill_mastery: { "CLO1": 0.74, "CLO2": 0.64, "CLO3": 0.52, "CLO4": 0.56 },
      avg_grade: 6.1, total_submissions: 4, no_submission_days: 1, risk_level: "MEDIUM", risk_score: 0.39
    },
    1002: {
      student_id: 1002, name: "Trần Thị B", email: "b.tran@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.85, "soa_LO2": 0.92, "soa_LO3": 0.78, "soa_LO4": 0.88 },
      avg_grade: 8.5, total_submissions: 15, no_submission_days: 0, risk_level: "LOW", risk_score: 0.12
    },
    1003: {
      student_id: 1003, name: "Lê Văn C", email: "c.le@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.45, "soa_LO2": 0.35, "soa_LO3": 0.22, "soa_LO4": 0.18 },
      avg_grade: 3.1, total_submissions: 4, no_submission_days: 10, risk_level: "HIGH", risk_score: 0.78
    },
    1004: {
      student_id: 1004, name: "Phạm Thị D", email: "d.pham@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.62, "soa_LO2": 0.55, "soa_LO3": 0.48, "soa_LO4": 0.58 },
      avg_grade: 6.8, total_submissions: 11, no_submission_days: 1, risk_level: "LOW", risk_score: 0.22
    },
    1005: {
      student_id: 1005, name: "Hoàng Văn E", email: "e.hoang@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.31, "soa_LO2": 0.19, "soa_LO3": 0.42, "soa_LO4": 0.25 },
      avg_grade: 4.5, total_submissions: 6, no_submission_days: 8, risk_level: "HIGH", risk_score: 0.72
    }
  },
  courses: {
    "soa": { code: "SOA", name: "Service Oriented Architecture", teacher: "ThS. Trần Minh K", difficulty: "Intermediate", target_skills: ["soa_LO1", "soa_LO2", "soa_LO3", "soa_LO4"] },
    "qlda": { code: "QLDA_CNTT", name: "Quản trị dự án CNTT", teacher: "TS. Lê Văn X", difficulty: "Intermediate", target_skills: ["CLO1", "CLO2", "CLO3", "CLO4"] },
    "dbs": { code: "DBS", name: "Database Systems", teacher: "TS. Nguyễn Thị Y", difficulty: "Advanced", target_skills: ["dbs_LO1", "dbs_LO2", "dbs_LO3", "dbs_LO4"] },
    "web": { code: "WEB", name: "Thiết kế Web", teacher: "ThS. Phạm Thu H", difficulty: "Beginner", target_skills: ["web_LO1", "web_LO2", "web_LO3", "web_LO4"] }
  },
  docs: [
    { doc_id: "doc_01", title: "Slide 01 - Nguyên lý Kiến trúc Hướng Dịch vụ", filename: "soa_slide_lo1.pdf", type: "slide", skill_id: "soa_LO1", added_at: "2026-05-20T10:00:00Z", url: "#" },
    { doc_id: "doc_02", title: "Slide 02 - Thiết kế RESTful API đúng chuẩn", filename: "soa_slide_lo2.pdf", type: "slide", skill_id: "soa_LO2", added_at: "2026-05-22T08:30:00Z", url: "#" },
    { doc_id: "doc_03", title: "Tài liệu - Web Services SOAP và WSDL mô tả", filename: "soa_doc_lo3.pdf", type: "exercise", skill_id: "soa_LO3", added_at: "2026-05-24T14:20:00Z", url: "#" },
    { doc_id: "doc_04", title: "Slide 04 - Kiến trúc Microservices & Docker", filename: "soa_slide_lo4.pdf", type: "slide", skill_id: "soa_LO4", added_at: "2026-05-25T11:15:00Z", url: "#" }
  ],
  urls: [
    { src_id: "url_01", title: "Microsoft REST API Guidelines", url: "https://github.com/microsoft/api-guidelines", skill_id: "soa_LO2", status: "crawled", added_at: "2026-05-28T16:00:00Z" },
    { src_id: "url_02", title: "Martin Fowler - Microservices Architecture Guide", url: "https://martinfowler.com/articles/microservices.html", skill_id: "soa_LO4", status: "added", added_at: "2026-05-29T09:00:00Z" }
  ],
  recommendations: {
    1001: [
      { rank: 1, item_id: "soa_slide_lo2", title: "Slide bài giảng: RESTful API Design", item_type: "slide", bloom_level: "understand", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_slide_lo2", score: 0.95, related_clos: ["CLO2"], competency_basis: [{ clo_id: "CLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.72, teacher_material_quality: 0.75, urgency: 0.92 }, matched_questions: [{ question_id: "SOA_Q08" }, { question_id: "SOA_Q11" }], source: "LMS demo", reason: "Bạn chưa nắm vững 'RESTful API' (BKT: 28%). Học liệu này giúp bạn nắm bắt cơ sở khái niệm tốt nhất." },
      { rank: 2, item_id: "soa_video_lo2", title: "Video tutorial: REST constraints", item_type: "video", bloom_level: "understand", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_video_lo2", score: 0.88, related_clos: ["CLO2"], competency_basis: [{ clo_id: "CLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.61, teacher_material_quality: 0.68, urgency: 0.86 }, matched_questions: [{ question_id: "SOA_Q08" }], source: "LMS demo", reason: "Video minh họa trực quan 6 ràng buộc cốt lõi của REST." },
      { rank: 3, item_id: "soa_assignment_lo2", title: "Bài tập thực hành: Thiết kế REST API", item_type: "exercise", bloom_level: "apply", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_assignment_lo2", score: 0.82, related_clos: ["CLO2"], competency_basis: [{ clo_id: "CLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.55, teacher_material_quality: 0.64, urgency: 0.82 }, matched_questions: [{ question_id: "SOA_Q11" }], source: "LMS demo", reason: "Bài thực hành giúp bạn áp dụng kiến thức thiết kế API vào code thực tế." },
      { rank: 4, item_id: "soa_demo_lo2", title: "Demo Code: REST API with Flask", item_type: "demo", bloom_level: "apply", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_demo_lo2", score: 0.76, related_clos: ["CLO2"], competency_basis: [{ clo_id: "CLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.46, teacher_material_quality: 0.60, urgency: 0.78 }, matched_questions: [{ question_id: "SOA_Q11" }], source: "LMS demo", reason: "Mẫu mã nguồn trực quan sinh động hỗ trợ tự thực hành." }
    ]
  },
  plans: {
    1001: [
      { step_id: 1, skill_id: "soa_LO1", skill_name: "Kiến trúc SOA cơ bản", content_type: "slide", title: "Slide: Nguyên lý Kiến trúc Hướng Dịch vụ", estimated_hours: 2, priority: 0.6, mastery_before: 0.72, expected_mastery: 0.85, bloom_level: "understand", is_completed: true, deadline: "T2 sau" },
      { step_id: 2, skill_id: "soa_LO2", skill_name: "Thiết kế RESTful API", content_type: "slide", title: "Slide bài giảng: RESTful API Design", estimated_hours: 4, priority: 0.95, mastery_before: 0.28, expected_mastery: 0.65, bloom_level: "understand", is_completed: false, deadline: "T4 sau" },
      { step_id: 3, skill_id: "soa_LO2", skill_name: "Thiết kế RESTful API", content_type: "exercise", title: "Bài tập: Thiết kế API RESTful", estimated_hours: 6, priority: 0.9, mastery_before: 0.28, expected_mastery: 0.72, bloom_level: "apply", is_completed: false, deadline: "T6 sau" },
      { step_id: 4, skill_id: "soa_LO4", skill_name: "Thiết kế Microservices", content_type: "slide", title: "Slide: Kiến trúc Microservices", estimated_hours: 4, priority: 0.8, mastery_before: 0.38, expected_mastery: 0.68, bloom_level: "understand", is_completed: false, deadline: "Tuần tới" }
    ]
  },
  interventions: [
    { student_id: 1001, student_name: "Nguyễn Văn A", risk_level: "MEDIUM", problem: "BKT Mastery LO2 (REST API) cực thấp (28%) và điểm trung bình tích lũy hiện tại là 4.2", intervention_type: "ACADEMIC_SUPPORT", urgency: "HIGH", title: "Gửi kèm tài liệu bổ túc & Tạo lại lộ trình học", description: "Intervention Agent đề xuất gửi Slide REST API nâng cao và tự động kích hoạt Re-planning Agent để giảm tải thời gian học của LO4, tăng thời gian học thực hành cho LO2.", specific_steps: ["Gửi email nhắc nhở học viên", "Giao bài tập bổ trợ REST API", "Bổ sung lịch hẹn cố vấn online 1-1"], expected_outcome: "Nâng cao mức nắm vững LO2 lên trên 60% trong 2 tuần.", resources: ["soa_slide_lo2.pdf", "soa_demo_lo2.zip"], assigned_to: "TS. Lê Văn X" },
    { student_id: 1003, student_name: "Lê Văn C", risk_level: "HIGH", problem: "Không nộp bài liên tục trong 10 ngày qua, BKT Mastery 3/4 kỹ năng bị báo động đỏ dưới 30%", intervention_type: "TEACHER_ALERT", urgency: "CRITICAL", title: "Liên hệ trực tiếp & Cảnh báo học tập nghiêm trọng", description: "Yêu cầu Giảng viên bộ môn gọi điện cố vấn hoặc gửi thư khẩn từ hệ thống đào tạo để hỗ trợ rào cản học tập, ngăn ngừa nguy cơ tự ý bỏ học giữa kỳ.", specific_steps: ["Gọi điện trực tiếp cố vấn sinh viên", "Gửi thông báo khẩn cấp hệ thống", "Yêu cầu sinh viên báo cáo tiến độ trực tiếp"], expected_outcome: "Sinh viên nộp bài trở lại và cải thiện điểm tích lũy đạt trên 5.0.", resources: ["Học bạ số BKT", "Bảng điểm chi tiết"], assigned_to: "TS. Lê Văn X" }
  ],
  grades: {
    1001: [],
    1002: [
      { subject: "Quiz 01 - SOAP Web Services", grade: "9.0 / 10", date: "27/05/2026" },
      { subject: "Bài tập 01 - Phân tích SOA", grade: "8.5 / 10", date: "25/05/2026" }
    ]
  }
};

// State trackers
let chatHistory = [];
let greetingLoaded = false;
let quizQuestions = [];
let quizAnswers = {};
let quizCurrentIndex = 0;
let quizElapsedSeconds = 0;
let quizTimerInterval = null;
let pendingQuizPlan = null;

// Initialize clock & UI triggers
function startClock() {
  const timeEl = document.getElementById('currentTime');
  const dateEl = document.getElementById('currentDate');
  setInterval(() => {
    const d = new Date();
    if(timeEl) timeEl.textContent = d.toLocaleTimeString('vi-VN');
    if(dateEl) dateEl.textContent = d.toLocaleDateString('vi-VN');
  }, 1000);
}
startClock();

// Connect status checker
async function checkApiPings() {
  try {
    const res = await fetch(`${LMS_API}/health`);
    if(res.ok) {
      isApiOnline = true;
      const apiStatusEl = document.getElementById('apiStatus');
      if (apiStatusEl) {
        apiStatusEl.innerHTML = '<div class="status-dot"></div> LMS API Online';
        apiStatusEl.className = 'status-badge';
      }
    } else {
      throw new Error();
    }
  } catch(e) {
    isApiOnline = false;
    const apiStatusEl = document.getElementById('apiStatus');
    if (apiStatusEl) {
      apiStatusEl.innerHTML = '<div class="status-dot"></div> Offline - Sim Active';
      apiStatusEl.className = 'status-badge offline';
    }
  }
  
  // Update Gemini badge status dynamically
  const gemBadge = document.getElementById('adminAgentGeminiBadge');
  if(gemBadge) {
    gemBadge.textContent = isApiOnline ? 'Online' : 'Simulating';
    gemBadge.className = isApiOnline ? 'badge badge-success' : 'badge badge-warning';
  }
}
checkApiPings();
setInterval(checkApiPings, 6000);

// ═════════════════════════════════════════════════════════════
// UI Helpers: Global Alert + Student Dashboard Renderer
// ═════════════════════════════════════════════════════════════
function showGlobalAlert(message, type='info', timeout=6000) {
  const el = document.getElementById('globalAlert');
  if(!el) return;
  el.className = 'alert-box ' + (type === 'error' ? 'alert-box-danger' : type === 'warn' ? 'alert-box-warning' : 'alert-box-info');
  el.innerHTML = `<div class="alert-box-icon">${type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️'}</div><div style="flex:1">${message}</div>`;
  el.classList.remove('hidden');
  if(timeout && timeout > 0) {
    setTimeout(()=>{ el.classList.add('hidden'); }, timeout);
  }
}

function normalizeStudentCourseCode(value) {
  const code = String(value || '').trim().toUpperCase();
  if(code === 'QLDA' || code === 'QLDA-CNTT') return 'QLDA_CNTT';
  if(code === 'SOA') return 'SOA';
  if(code === 'DBS') return 'DBS';
  if(code === 'WEB') return 'WEB';
  if(code === '220245') return '220245';
  return STUDENT_PROGRESS_COURSES[code] ? code : 'QLDA_CNTT';
}

function getActiveStudentCourse() {
  return normalizeStudentCourseCode(activeStudentCourse || selectedCourse || 'QLDA_CNTT');
}

function syncStudentCourseSelectors(courseId = getActiveStudentCourse()) {
  const normalized = normalizeStudentCourseCode(courseId);
  activeStudentCourse = normalized;
  const dashboardSelect = document.getElementById('studentDashboardCourse');
  const quizSelect = document.getElementById('quiz-course-select');
  const progressSelect = document.getElementById('studentProgressCourse');
  [dashboardSelect, quizSelect, progressSelect].forEach(select => {
    if(select && Array.from(select.options || []).some(option => normalizeStudentCourseCode(option.value) === normalized)) {
      select.value = normalized;
    }
  });
  return normalized;
}

function onStudentCourseChange(courseId, source = '') {
  const normalized = syncStudentCourseSelectors(courseId);
  if(source === 'dashboard') renderStudentDashboard();
  if(source === 'quiz') refreshQuizSetupForCourse();
  if(source === 'progress') loadStudentBktData({ preserveSelection: true });
  return normalized;
}

function renderStudentDashboard() {
  try {
    const sid = currentUser && currentUser.student_id ? currentUser.student_id : 1001;
    const student = dbMock.students[sid] || dbMock.students[1001];
    const courseSelect = document.getElementById('studentDashboardCourse');
    const courseCode = syncStudentCourseSelectors(courseSelect ? courseSelect.value : getActiveStudentCourse());
    const profile = STUDENT_PROGRESS_COURSES[courseCode] || STUDENT_PROGRESS_COURSES.QLDA_CNTT;
    const masteryEntries = Object.entries(profile.mastery || {});
    const averageMastery = getAverageMastery(profile.mastery);
    const weakest = [...masteryEntries].sort((a, b) => a[1] - b[1])[0] || ['', 0];
    const weakCount = masteryEntries.filter(([, value]) => Number(value) < 0.6).length;

    // Stat cards (basic)
    const grades = dbMock.grades[sid] || [];
    const plans = dbMock.plans[sid] || [];
    const interventions = dbMock.interventions.filter(i => i.student_id === sid) || [];

    const masteryPct = Math.round(averageMastery * 1000) / 10;
    const hour = new Date().getHours();
    const greeting = hour < 11 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

    document.getElementById('studentHeroGreeting').textContent = `${greeting}, ${student.name}`;
    document.getElementById('studentHeroMessage').textContent = `Môn ${profile.name}. Nội dung cần cải thiện: ${weakest[0]} - ${profile.skill_names?.[weakest[0]] || weakest[0]}.`;
    document.getElementById('heroMastery').textContent = `${Math.round(masteryPct)}%`;
    document.getElementById('heroPredictedScore').textContent = `${(masteryPct / 10).toFixed(1)}/10`;
    document.getElementById('heroStreak').textContent = '1 ngày';
    document.getElementById('heroCorrectAnswers').textContent = '--';

    document.getElementById('s-total-courses').textContent = '4';
    document.getElementById('s-avg-mastery').textContent = `${masteryPct.toFixed(1)}%`;
    document.getElementById('s-completed-quizzes').textContent = '4';
    const riskBadge = document.getElementById('s-risk-badge');
    if(riskBadge) riskBadge.textContent = weakCount ? `${weakCount} kỹ năng cần cải thiện` : 'Đang ổn định';

    // Course progress list
    const prog = document.getElementById('studentCourseProgressList');
    prog.innerHTML = '';
    const skillRows = masteryEntries.map(([skill, mastery]) => {
      const hash = skill.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const classMastery = 0.55 + (hash % 30) / 100; // generates a consistent value between 0.55 and 0.84
      return {
        skill_id: skill,
        skill_name: profile.skill_names?.[skill] || skill,
        mastery: Number(mastery) || 0,
        class_mastery: classMastery,
      };
    });
    skillRows.forEach(p => {
      const node = document.createElement('div');
      node.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-muted);';
      node.innerHTML = `<span>${p.skill_id} · ${p.skill_name}</span><strong style="color:${p.mastery < .6 ? '#0ea5e9' : '#0f766e'}">${Math.round(p.mastery * 100)}%</strong>`;
      prog.appendChild(node);
    });

    renderStudentPortalRadar(skillRows);
    loadStudentPortalRadarFromApi(courseCode, skillRows);
    renderStudentWeeklyPlan(courseCode, profile, weakest, masteryPct);

    // Alerts
    const alertsCont = document.getElementById('studentAlertsContainer');
    if(alertsCont) {
      alertsCont.innerHTML = '';
      interventions.forEach(it => {
        const div = document.createElement('div');
        div.className = 'alert-box alert-box-warning';
        div.innerHTML = `<div class="alert-box-icon">🚨</div><div><strong>${it.title}</strong><div style=\"font-size:13px;color:var(--text-secondary);margin-top:6px;\">${it.problem}</div></div>`;
        alertsCont.appendChild(div);
      });
    }

    // Grades table
    const gradesT = document.getElementById('studentGradesTable');
    if(gradesT) {
      gradesT.innerHTML = '';
      (grades || []).forEach(g => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${g.subject}</td><td>${g.grade}</td><td>${g.date}</td>`;
        gradesT.appendChild(tr);
      });
    }

  } catch (e) {
    console.error('renderStudentDashboard error', e);
  }
}

async function loadStudentPortalRadarFromApi(courseCode, fallbackRows = []) {
  const sid = getActiveMoodleStudentId();
  const activeCourseAtRequest = normalizeStudentCourseCode(courseCode);
  try {
    const res = await fetch(`${MAS_API}/moodle/students/${sid}/competency-dashboard?course_id=${encodeURIComponent(activeCourseAtRequest)}`);
    if(!res.ok) throw new Error(`competency-dashboard ${res.status}`);
    const data = await res.json();
    const apiRows = (data.radar || []).map(item => ({
      skill_id: item.clo_id || item.skill_id,
      skill_name: item.clo_name || item.skill_name || item.clo_id || item.skill_id,
      mastery: Number(item.student_percent || 0) / 100,
      class_mastery: Number(item.class_percent || 0) / 100
    })).filter(row => row.skill_id);
    if(activeCourseAtRequest !== getActiveStudentCourse() || !apiRows.length) return;

    renderStudentPortalRadar(apiRows);
    const prog = document.getElementById('studentCourseProgressList');
    if(prog) {
      prog.innerHTML = '';
      apiRows.forEach(row => {
        const mastery = Math.max(0, Math.min(1, Number(row.mastery) || 0));
        const classMastery = Number.isFinite(Number(row.class_mastery)) ? Math.max(0, Math.min(1, Number(row.class_mastery))) : null;
        const node = document.createElement('div');
        node.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-muted);';
        node.innerHTML = `<span>${escapeHtml(row.skill_id)} · ${escapeHtml(row.skill_name || row.skill_id)}</span><strong style="color:${mastery < .6 ? '#0ea5e9' : '#0f766e'}">SV ${Math.round(mastery * 100)}%${classMastery !== null ? ` · Lớp ${Math.round(classMastery * 100)}%` : ''}</strong>`;
        prog.appendChild(node);
      });
    }
  } catch(e) {
    console.warn('Student portal competency data unavailable, using local fallback', e);
    if(fallbackRows.length && activeCourseAtRequest === getActiveStudentCourse()) renderStudentPortalRadar(fallbackRows);
  }
}

function renderStudentWeeklyPlan(courseCode, profile, weakest, masteryPct) {
  const list = document.getElementById('studentWeeklyPlan');
  if(!list) return;
  const skillId = weakest?.[0] || Object.keys(profile.mastery || {})[0] || 'LO';
  const skillMastery = Math.round(Number(weakest?.[1] || 0) * 100);
  const skillName = profile.skill_names?.[skillId] || skillId;
  const courseName = profile.name || getCourseDisplayName(courseCode);
  const masteryText = `${Math.round(masteryPct)}%`;
  const targetMastery = 60;
  const masteryGap = Math.max(0, targetMastery - skillMastery);
  const studyMinutes = masteryGap >= 25 ? 35 : masteryGap >= 10 ? 25 : 15;
  const summary = document.getElementById('studentWeeklyPlanSummary');
  if(summary) {
    summary.innerHTML = `<strong>Vì sao AI lập lịch này:</strong> ${escapeHtml(skillId)} đang thấp nhất ở <strong>${skillMastery}%</strong>, thấp hơn mục tiêu ${targetMastery}% ${masteryGap} điểm. AI ưu tiên học liệu đúng môn ${escapeHtml(courseCode)}, sau đó kiểm tra lại để cập nhật BKT.`;
  }
  list.innerHTML = `
    <button class="portal-week-item done" type="button" onclick="openStudentPortalChat(); sendStudentPortalMessage('Giải thích vì sao AI lập lộ trình tuần này cho tôi')">
      <div class="portal-week-num">✓</div>
      <div>
        <div class="portal-week-title">AI đã phân tích hồ sơ ${escapeHtml(courseName)}</div>
        <div class="portal-week-sub">BKT trung bình ${escapeHtml(masteryText)} · phát hiện ${escapeHtml(skillId)} là kỹ năng cần ưu tiên</div>
        <div class="portal-week-meta"><span>Đã hoàn tất</span><span>Student Modeling Agent</span></div>
      </div>
      <div class="portal-week-arrow">›</div>
    </button>
    <button class="portal-week-item" type="button" onclick="switchPage('progress')">
      <div class="portal-week-num">2</div>
      <div>
        <div class="portal-week-title">Học ${escapeHtml(skillId)} · ${escapeHtml(skillName)}</div>
        <div class="portal-week-sub">AI chọn học liệu RAG thuộc ${escapeHtml(courseCode)} để bù khoảng trống ${masteryGap} điểm mastery</div>
        <div class="portal-week-meta"><span>${studyMinutes} phút</span><span>Ưu tiên cao</span><span>RAG Agent</span></div>
      </div>
      <div class="portal-week-arrow">›</div>
    </button>
    <button class="portal-week-item" type="button" onclick='openPlannedAdaptiveQuiz(${JSON.stringify(courseCode)}, ${JSON.stringify(skillId)}, ${JSON.stringify(skillName)}, ${skillMastery})'>
      <div class="portal-week-num">3</div>
      <div>
        <div class="portal-week-title">Làm quiz thích ứng cho ${escapeHtml(skillId)}</div>
        <div class="portal-week-sub">Câu hỏi lấy từ embedding của học liệu môn ${escapeHtml(courseCode)} và điều chỉnh theo mức ${skillMastery}%</div>
        <div class="portal-week-meta"><span>10 câu</span><span>15 phút</span><span>Quiz Agent</span></div>
      </div>
      <div class="portal-week-arrow">›</div>
    </button>
    <button class="portal-week-item" type="button" onclick="switchPage('progress')">
      <div class="portal-week-num">4</div>
      <div>
        <div class="portal-week-title">Đánh giá lại và cập nhật lộ trình</div>
        <div class="portal-week-sub">Sau quiz, AI cập nhật mastery ${escapeHtml(skillId)} và tạo gợi ý tuần tiếp theo</div>
        <div class="portal-week-meta"><span>Sau khi làm quiz</span><span>BKT Update</span></div>
      </div>
      <div class="portal-week-arrow">›</div>
    </button>
  `;
}

function openPlannedAdaptiveQuiz(courseCode, skillId, skillName, masteryPct) {
  pendingQuizPlan = {
    course_code: normalizeQuizCourseCode(courseCode),
    skill_id: String(skillId || ''),
    skill_name: String(skillName || skillId || ''),
    p_mastery: Math.max(0, Math.min(1, Number(masteryPct || 0) / 100)),
    auto_start: true
  };
  switchPage('quiz', document.querySelector('[data-student-nav=quiz]'));
}

function toggleStudentWeeklyPlan() {
  const list = document.getElementById('studentWeeklyPlan');
  const summary = document.getElementById('studentWeeklyPlanSummary');
  const button = document.getElementById('studentWeeklyPlanToggle');
  if(!list || !button) return;
  const collapsed = list.style.display !== 'none';
  list.style.display = collapsed ? 'none' : 'grid';
  if(summary) summary.style.display = collapsed ? 'none' : 'block';
  button.textContent = collapsed ? '+' : '−';
  button.setAttribute('aria-label', collapsed ? 'Mở lộ trình' : 'Thu gọn lộ trình');
}

function renderStudentPortalRadar(rows) {
  const el = document.getElementById('studentPortalRadar');
  if(!el) return;
  if(!Array.isArray(rows) || !rows.length) {
    el.innerHTML = '<div class="empty text-muted">Chưa có dữ liệu BKT cho môn này.</div>';
    return;
  }
  if(rows.length > 8) {
    renderStudentPortalSkillList(el, rows);
    return;
  }
  const palette = ['#2563eb', '#0891b2', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0f766e', '#be123c'];
  const axes = rows.map((row, index) => {
    const rawMastery = Number(row?.mastery);
    const rawClassMastery = Number(row?.class_mastery ?? row?.class_percent);
    const classValue = Number.isFinite(rawClassMastery)
      ? Math.max(0, Math.min(1, rawClassMastery > 1 ? rawClassMastery / 100 : rawClassMastery))
      : null;
    return {
      id: row?.skill_id || `CLO${index + 1}`,
      label: row?.skill_name || row?.skill_id || `CLO${index + 1}`,
      value: Number.isFinite(rawMastery) ? Math.max(0, Math.min(1, rawMastery)) : 0,
      classValue,
      color: palette[index % palette.length]
    };
  });
  const hasClassAverage = axes.some(axis => axis.classValue !== null);
  const width = 860;
  const height = 560;
  const origin = { x: 330, y: 286 };
  const radius = 190;
  const labelRadius = 232;
  const angleFor = (index) => (index * 2 * Math.PI) / axes.length - Math.PI / 2;
  const pointAt = (radiusValue, index) => {
    const angle = angleFor(index);
    return {
      x: origin.x + radiusValue * Math.cos(angle),
      y: origin.y + radiusValue * Math.sin(angle)
    };
  };
  const pointString = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  const polygonPoints = (pts) => pts.map(pointString).join(' ');
  const truncateLabel = (text, max = 30) => {
    const value = String(text || '');
    return value.length > max ? `${value.slice(0, max - 1)}...` : value;
  };
  const gridLevels = [20, 40, 60, 80, 100];
  const grids = gridLevels.map(level => {
    const pts = axes.map((_, index) => pointAt(radius * (level / 100), index));
    const dash = level === 100 ? '' : 'stroke-dasharray="6 5"';
    return `<polygon points="${polygonPoints(pts)}" fill="none" stroke="${level === 100 ? '#334155' : '#cbd5e1'}" stroke-width="${level === 100 ? 1.4 : 1}" ${dash} opacity=".82"/>`;
  }).join('');
  const axisLines = axes.map((axis, index) => {
    const end = pointAt(radius, index);
    return `<line x1="${origin.x}" y1="${origin.y}" x2="${end.x}" y2="${end.y}" stroke="#94a3b8" stroke-width="1"/>`;
  }).join('');
  const valuePoints = axes.map((axis, index) => pointAt(radius * axis.value, index));
  const classPoints = hasClassAverage
    ? axes.map((axis, index) => pointAt(radius * (axis.classValue ?? axis.value), index))
    : [];
  const tickLabels = gridLevels.map(level => {
    const p = { x: origin.x - 8, y: origin.y - radius * (level / 100) + 4 };
    return `<text x="${p.x}" y="${p.y}" text-anchor="end" fill="#64748b" font-size="11" font-weight="700">${level}%</text>`;
  }).join('');
  const axisLabels = axes.map((axis, index) => {
    const p = pointAt(labelRadius, index);
    const anchor = Math.abs(p.x - origin.x) < 12 ? 'middle' : p.x > origin.x ? 'start' : 'end';
    return `
      <text x="${p.x}" y="${p.y - 8}" text-anchor="${anchor}" fill="${axis.color}" font-size="13" font-weight="900">${escapeHtml(axis.id)}</text>
      <text x="${p.x}" y="${p.y + 9}" text-anchor="${anchor}" fill="#475569" font-size="11" font-weight="700">${escapeHtml(truncateLabel(axis.label))}</text>
      <text x="${p.x}" y="${p.y + 25}" text-anchor="${anchor}" fill="${axis.color}" font-size="12" font-weight="900">SV ${Math.round(axis.value * 100)}%</text>
      ${axis.classValue !== null ? `<text x="${p.x}" y="${p.y + 41}" text-anchor="${anchor}" fill="#f59e0b" font-size="11" font-weight="800">Lớp ${Math.round(axis.classValue * 100)}%</text>` : ''}
    `;
  }).join('');
  const valueLabels = axes.map((axis, index) => {
    const p = valuePoints[index];
    return `
      <circle cx="${p.x}" cy="${p.y}" r="8" fill="${axis.color}" stroke="#ffffff" stroke-width="2.4"/>
      <text x="${p.x + 12}" y="${p.y - 8}" text-anchor="start" fill="${axis.color}" font-size="13" font-weight="900">${Math.round(axis.value * 100)}%</text>`;
  }).join('');
  const legendRowStart = 164;
  const legendRowStep = axes.length >= 7 ? 38 : 42;
  const legendHeight = 72 + axes.length * legendRowStep;
  const summaryY = 86 + legendHeight + 14;
  const valueList = [...axes]
    .sort((a, b) => a.value - b.value)
    .map((axis, index) => `
      <g transform="translate(632 ${legendRowStart + index * legendRowStep})">
        <circle cx="0" cy="0" r="5" fill="${axis.color}"/>
        <text x="14" y="-7" fill="#0f172a" font-size="12" font-weight="900">${escapeHtml(axis.id)} · SV ${Math.round(axis.value * 100)}%</text>
        <text x="124" y="-7" fill="#f59e0b" font-size="12" font-weight="900">${axis.classValue !== null ? `Lớp ${Math.round(axis.classValue * 100)}%` : 'Lớp --'}</text>
        <text x="14" y="12" fill="#64748b" font-size="11" font-weight="700">${escapeHtml(truncateLabel(axis.label, 28))}</text>
      </g>
    `).join('');
  const weakCount = axes.filter(axis => axis.value < 0.6).length;
  const average = axes.reduce((sum, axis) => sum + axis.value, 0) / axes.length;
  const classAverage = hasClassAverage
    ? axes.reduce((sum, axis) => sum + (axis.classValue ?? axis.value), 0) / axes.length
    : null;
  el.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Biểu đồ Radar BKT theo kỹ năng sinh viên">
      <defs>
        <linearGradient id="studentRadarFillSystem" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#2563eb" stop-opacity=".30"/>
          <stop offset="100%" stop-color="#22c55e" stop-opacity=".18"/>
        </linearGradient>
      </defs>
      ${grids}
      ${axisLines}
      ${tickLabels}
      ${hasClassAverage ? `<polygon points="${polygonPoints(classPoints)}" fill="rgba(245,158,11,.08)" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="7 5"/>` : ''}
      <polygon points="${polygonPoints(valuePoints)}" fill="url(#studentRadarFillSystem)" stroke="#2563eb" stroke-width="2.6"/>
      ${valueLabels}
      ${axisLabels}
      <rect x="606" y="86" width="220" height="${legendHeight}" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
      <text x="716" y="112" text-anchor="middle" fill="#1f2937" font-size="14" font-weight="900">Mastery BKT</text>
      <line x1="632" y1="134" x2="660" y2="134" stroke="#2563eb" stroke-width="3"/>
      <text x="668" y="138" fill="#334155" font-size="11" font-weight="800">Sinh viên</text>
      <line x1="744" y1="134" x2="772" y2="134" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="7 5"/>
      <text x="780" y="138" fill="#334155" font-size="11" font-weight="800">Lớp</text>
      ${valueList}
      <rect x="606" y="${summaryY}" width="220" height="76" rx="8" fill="#eff6ff"/>
      <text x="626" y="${summaryY + 26}" fill="#1f2937" font-size="13" font-weight="900">Tóm tắt hệ thống</text>
      <text x="626" y="${summaryY + 48}" fill="#334155" font-size="12" font-weight="700">SV TB: ${Math.round(average * 100)}%${classAverage !== null ? ` · Lớp TB: ${Math.round(classAverage * 100)}%` : ''}</text>
      <text x="626" y="${summaryY + 68}" fill="${weakCount ? '#dc2626' : '#0f766e'}" font-size="12" font-weight="800">${weakCount ? `${weakCount} kỹ năng cần cải thiện` : 'Không có kỹ năng dưới 60%'}</text>
    </svg>`;
}

function renderStudentPortalSkillList(el, rows) {
  const sorted = [...rows].sort((a, b) => Number(a.mastery || 0) - Number(b.mastery || 0));
  const weakCount = sorted.filter(row => Number(row.mastery || 0) < 0.6).length;
  const htmlRows = sorted.map(row => {
    const mastery = Math.round(Number(row.mastery || 0) * 100);
    const stateClass = mastery < 60 ? 'is-weak' : mastery < 75 ? 'is-mid' : '';
    const fill = mastery < 60 ? '#ef4444' : mastery < 75 ? '#f59e0b' : '#0f766e';
    return `
      <div class="portal-skill-row ${stateClass}" title="${escapeHtml(row.skill_id)} · ${escapeHtml(row.skill_name || row.skill_id)}">
        <div>
          <div class="portal-skill-name">${escapeHtml(row.skill_id)} · ${escapeHtml(row.skill_name || row.skill_id)}</div>
          <div class="portal-skill-sub">${mastery < 60 ? 'Cần ưu tiên trong lộ trình tuần này' : mastery < 75 ? 'Nên luyện thêm để ổn định' : 'Đang khá vững'}</div>
          <div class="portal-skill-bar"><div class="portal-skill-fill" style="width:${mastery}%; background:${fill};"></div></div>
        </div>
        <div class="portal-skill-value" style="color:${fill};">${mastery}%</div>
      </div>
    `;
  }).join('');
  el.innerHTML = `
    <div class="portal-skill-list" role="region" aria-label="Danh sách mastery BKT nhiều kỹ năng">
      <div class="portal-skill-list-head">
        <div>
          <div class="portal-skill-list-title">Mastery BKT theo kỹ năng</div>
          <div class="portal-skill-list-note">Môn có nhiều kỹ năng nên xem theo thứ tự ưu tiên thay vì ép hết vào radar.</div>
        </div>
        <div class="portal-skill-count">${rows.length} kỹ năng · ${weakCount} yếu</div>
      </div>
      <div class="portal-skill-scroll">${htmlRows}</div>
    </div>
  `;
}

function toggleStudentPortalChat() {
  const bot = document.getElementById('studentPortalBot');
  const button = document.getElementById('studentPortalBotToggle');
  if(!bot || !button) return;
  const collapsed = bot.classList.toggle('is-collapsed');
  bot.style.display = 'block';
  bot.style.visibility = 'visible';
  button.textContent = '×';
  button.setAttribute('aria-expanded', String(!collapsed));
  button.setAttribute('aria-label', collapsed ? 'Mở Trợ lý AI NOVA' : 'Đóng Trợ lý AI NOVA');
  requestAnimationFrame(() => keepStudentPortalBotInViewport(bot));
}

function openStudentPortalChat() {
  const bot = document.getElementById('studentPortalBot');
  if(bot?.classList.contains('is-collapsed')) toggleStudentPortalChat();
}

function keepStudentPortalBotInViewport(bot = document.getElementById('studentPortalBot')) {
  if(!bot) return;
  const rect = bot.getBoundingClientRect();
  const margin = 12;
  const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
  const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
  const nextLeft = Math.min(Math.max(rect.left, margin), maxLeft);
  const nextTop = Math.min(Math.max(rect.top, margin), maxTop);
  bot.style.left = `${nextLeft}px`;
  bot.style.top = `${nextTop}px`;
  bot.style.right = 'auto';
  bot.style.bottom = 'auto';
}

function resetStudentPortalBotHome(bot = document.getElementById('studentPortalBot')) {
  if(!bot) return;
  bot.classList.add('is-returning');
  bot.style.removeProperty('left');
  bot.style.removeProperty('top');
  bot.style.removeProperty('right');
  bot.style.removeProperty('bottom');
  window.setTimeout(() => bot.classList.remove('is-returning'), 240);
}

function initStudentPortalBotDrag() {
  const mascot = document.getElementById('novaMascotWrapper');
  const widget = document.getElementById('novaPremiumWidget');
  if(!mascot || !widget) return;
  
  let isDragging = false;
  let currentX;
  let currentY;
  let initialX;
  let initialY;
  let xOffset = 0;
  let yOffset = 0;

  mascot.addEventListener('mousedown', dragStart);
  document.addEventListener('mouseup', dragEnd);
  document.addEventListener('mousemove', drag);

  function dragStart(e) {
    if (e.target.closest('#novaMascotWrapper')) {
      isDragging = true;
      // Convert right/bottom to left/top if they aren't already set
      const rect = widget.getBoundingClientRect();
      if(!widget.style.left) widget.style.left = rect.left + 'px';
      if(!widget.style.top) widget.style.top = rect.top + 'px';
      widget.style.right = 'auto';
      widget.style.bottom = 'auto';
      
      initialX = e.clientX - rect.left;
      initialY = e.clientY - rect.top;
      
      widget.style.transition = 'none';
      mascot.style.transition = 'none';
    }
  }

  function dragEnd(e) {
    if(!isDragging) return;
    isDragging = false;
    
    // Check if it was a click vs drag
    const rect = widget.getBoundingClientRect();
    const finalLeft = rect.left;
    const finalTop = rect.top;
    
    widget.style.transition = '';
    mascot.style.transition = 'transform 0.1s';
    
    // Heuristic for click vs drag (if moved less than 5px)
    if(Math.abs(e.clientX - (initialX + finalLeft)) < 5 && Math.abs(e.clientY - (initialY + finalTop)) < 5) {
      toggleNovaChat();
    }
  }

  function drag(e) {
    if (isDragging) {
      e.preventDefault();
      let left = e.clientX - initialX;
      let top = e.clientY - initialY;
      
      // Boundaries
      if(left < 0) left = 0;
      if(top < 0) top = 0;
      if(left + widget.offsetWidth > window.innerWidth) left = window.innerWidth - widget.offsetWidth;
      if(top + widget.offsetHeight > window.innerHeight) top = window.innerHeight - widget.offsetHeight;

      widget.style.left = left + 'px';
      widget.style.top = top + 'px';
    }
  }

  // Remove the onclick from HTML to avoid conflicts with drag
  mascot.removeAttribute('onclick');
}
async function sendStudentPortalMessage(presetMessage = '') {
  const input = document.getElementById('studentPortalChatInput');
  const messages = document.getElementById('studentPortalChatMessages');
  if(!input || !messages) return;
  const question = String(presetMessage || input.value).trim();
  if(!question) return;

  input.value = '';
  messages.insertAdjacentHTML('beforeend', `<div class="portal-bot-message user">${escapeHtml(question)}</div>`);
  const thinkingId = `portal-thinking-${Date.now()}`;
  messages.insertAdjacentHTML('beforeend', `<div class="portal-bot-message" id="${thinkingId}">Đang phân tích hồ sơ học tập...</div>`);
  messages.scrollTop = messages.scrollHeight;

  let answer = '';
  try {
    answer = await askAgentAwareChat(question);
  } catch(error) {
    answer = buildLocalLearningCoachReply(question);
  }

  const thinking = document.getElementById(thinkingId);
  if(thinking) thinking.outerHTML = `<div class="portal-bot-message">${escapeHtml(answer).replace(/\n/g, '<br>')}</div>`;
  messages.scrollTop = messages.scrollHeight;
}

// ═════════════════════════════════════════════════════════════
// Component Helpers
// ═════════════════════════════════════════════════════════════
function createStatCard({value, label, variant='s-p'}){
  const el = document.createElement('div');
  el.className = `stat-card ${variant}`;
  el.innerHTML = `<div class="stat-value">${value}</div><div class="stat-label">${label}</div>`;
  return el;
}

function openModal(title, htmlContent, options={}){
  const modal = document.createElement('div');
  modal.className = 'login-modal';
  modal.style.zIndex = 2000;
  modal.innerHTML = `<div class="login-content" style="max-width:720px"><div class="login-header"><h3 class=\"login-title\">${title}</h3></div><div style=\"padding:12px 0 20px;\">${htmlContent}</div><div style=\"text-align:right;\"><button class=\"btn btn-secondary\" id=\"modalCloseBtn\">Đóng</button></div></div>`;
  document.body.appendChild(modal);
  document.getElementById('modalCloseBtn').onclick = ()=> { modal.remove(); };
  return modal;
}

function createEmptyState({title, subtitle}){
  const el = document.createElement('div');
  el.className = 'card';
  el.innerHTML = `<div style=\"text-align:center; padding:40px 20px; color:var(--text-muted);\"><div style=\"font-size:28px; margin-bottom:8px;\">📭</div><div style=\"font-weight:800; margin-bottom:6px;\">${title}</div><div style=\"font-size:13px;\">${subtitle}</div></div>`;
  return el;
}

function initFileUploader(containerId, inputId, onFile){
  const container = document.getElementById(containerId);
  const input = document.getElementById(inputId);
  if(!container || !input) return;
  container.addEventListener('dragover', (e)=>{ e.preventDefault(); container.style.borderColor = 'var(--accent)'; });
  container.addEventListener('dragleave', (e)=>{ container.style.borderColor = ''; });
  container.addEventListener('drop', (e)=>{ e.preventDefault(); container.style.borderColor=''; const f = e.dataTransfer.files[0]; if(f){ input.files = e.dataTransfer.files; if(onFile) onFile(f);} });
  input.addEventListener('change', ()=>{ if(input.files.length && onFile) onFile(input.files[0]); });
}


// ═════════════════════════════════════════════════════════════
// SYSTEM AUTHENTICATION
// ═════════════════════════════════════════════════════════════
function handleLogin(event) {
  event.preventDefault();
  const uname = document.getElementById('username').value.trim().toLowerCase();
  const pass = document.getElementById('password').value.trim();
  const alertEl = document.getElementById('loginAlert');
  alertEl.classList.add('hidden');

  if(!uname || !pass) {
    alertEl.textContent = 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.';
    alertEl.classList.remove('hidden');
    return;
  }
  
  // Simple check based on demo accounts
  let matchedUser = null;
  if(uname === 'sv001' && pass === '123456') matchedUser = dbMock.students[1001];
  else if(uname === 'sv002' && pass === '123456') matchedUser = dbMock.students[1002];
  else if(uname === 'gv001' && pass === '123456') matchedUser = { username: "gv001", name: "TS. Lê Văn X", email: "gv001@tvu.edu.vn", role: "teacher", id: "2001", allowed_courses: ["QLDA_CNTT"], allowed_classes: ["DA22TTA", "DA22TTB", "DA22TTC"] };
  else if(uname === 'gv002' && pass === '123456') matchedUser = { username: "gv002", name: "TS. Nguyễn Thị Y", email: "gv002@tvu.edu.vn", role: "teacher", id: "2002", allowed_courses: ["DBS"], allowed_classes: ["DBS22A", "DBS22B"] };
  else if(uname === 'gv003' && pass === '123456') matchedUser = { username: "gv003", name: "ThS. Trần Minh K", email: "gv003@tvu.edu.vn", role: "teacher", id: "2003", allowed_courses: ["SOA"], allowed_classes: ["SOA22A", "SOA22B"] };
  else if(uname === 'gv004' && pass === '123456') matchedUser = { username: "gv004", name: "ThS. Phạm Thu H", email: "gv004@tvu.edu.vn", role: "teacher", id: "2004", allowed_courses: ["WEB"], allowed_classes: ["WEB22A", "WEB22B"] };
  else if(uname === 'gv005' && pass === '123456') matchedUser = { username: "gv005", name: "ThS. Võ Thị M", email: "gv005@tvu.edu.vn", role: "teacher", id: "2005", allowed_courses: ["QLDA_CNTT"], allowed_classes: ["DA22TTD"] };
  else if(uname === 'gv006' && pass === '123456') matchedUser = { username: "gv006", name: "ThS. Nguyễn Văn G", email: "gv006@tvu.edu.vn", role: "teacher", id: "2006", allowed_courses: ["220245"], allowed_classes: ["12526"] };
  else if(uname === 'crawler' && pass === '123456') matchedUser = { username: "crawler", name: "RAG Test Crawler", email: "crawler-test@tvu.edu.vn", role: "crawler", id: "8001", allowed_courses: ["QLDA_CNTT", "SOA", "DBS", "WEB", "220245"], allowed_classes: [] };
  else if(uname === 'admin' && pass === '123456') matchedUser = { name: "Quản trị viên", email: "admin@tvu.edu.vn", role: "admin", id: "9001" };
  
  if(!matchedUser) {
    alertEl.textContent = 'Sai tên đăng nhập hoặc mật khẩu.';
    alertEl.classList.remove('hidden');
    return;
  }

  currentRole = matchedUser.role || (matchedUser.student_id ? 'student' : null);
  currentUser = {
    ...matchedUser,
    role: currentRole,
    username: uname
  };
  
  localStorage.setItem('tvu_session', JSON.stringify(currentUser));
  
  // Show Main App Layout
  document.getElementById('loginModal').style.display = 'none';
  document.getElementById('appContainer').style.display = 'flex';
  const novaBot = document.getElementById('novaMascotWrapper');
  if(novaBot && currentRole === 'student') { novaBot.style.display = 'block'; }

  
  // Update HTML elements
  document.getElementById('headerUserName').textContent = currentUser.name;
  document.getElementById('headerUserRole').textContent = getRoleText(currentUser.role);
  document.getElementById('sidebarEmail').textContent = currentUser.email;
  document.getElementById('roleBadge').textContent = getRoleText(currentUser.role);
  
  // Update Body Theme
  document.body.className = `${currentUser.role}-theme`;
  
  updateSidebarMenu();
  showDashboard();
  // Populate chat greeting banner ngay sau login
  initChatGreeting();
  
  // Boot admin logs terminal if admin
  if(currentUser.role === 'admin') {
    startAdminLogsTerminalSimulation();
    drawSystemResourceChart();
  }
}

function getRoleText(role) {
  const names = { student: '👥 Sinh viên', teacher: '👨‍🏫 Giảng viên', crawler: '🧪 RAG Test', admin: '⚙️ Admin' };
  return names[role] || role;
}

function hydrateSessionUser(user) {
  if(!user || user.role !== 'student') return user;
  const refreshed = dbMock.students[user.student_id] || dbMock.students[1001];
  return {
    ...user,
    ...refreshed,
    role: 'student'
  };
}

function logout() {
  const mascot = document.getElementById("novaMascotWrapper");
  if (mascot) mascot.style.display = "none";

  localStorage.removeItem('tvu_session');
  location.reload();
}

function updateSidebarMenu() {
  document.querySelectorAll('.role-menu').forEach(menu => menu.style.display = 'none');
  document.getElementById(`${currentUser.role}Menu`).style.display = 'block';
}

// ═════════════════════════════════════════════════════════════
// NAVIGATION & PAGE SWITCHER
// ═════════════════════════════════════════════════════════════
function switchPage(pageId, src = null) {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  
  const fullPageId = `${pageId}-${currentUser.role}`;
  const pageEl = document.getElementById(fullPageId) || document.getElementById(pageId);
  if(pageEl) {
    pageEl.style.display = 'block';
  }
  
  
  // Make sure chatbot is shown when switching pages
  const premiumWidget = document.getElementById('novaPremiumWidget');
  if(premiumWidget) {
    premiumWidget.style.display = 'flex';
  }
  
// Sidebar styling
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  if(src && src.closest('.nav-item')) {
    src.closest('.nav-item').classList.add('active');
    document.getElementById('pageTitle').textContent = src.closest('.nav-item').textContent.trim();
  }
  
  // Trigger subpage loaders
  if(currentUser.role === 'student') {
    // --- ROBOT MERGE ANIMATION LOGIC ---
    const portalBot = document.getElementById('novaMascotWrapper');
    const largeBotContainer = document.querySelector('#chat-greeting-banner .wbot-scene');
    let smokeEl = document.getElementById('mergeSmoke');
    if(!smokeEl) {
      smokeEl = document.createElement('div');
      smokeEl.id = 'mergeSmoke';
      smokeEl.className = 'smoke-cloud';
      document.body.appendChild(smokeEl);
    }
    
    if(pageId === 'alerts' && portalBot && largeBotContainer && portalBot.style.display !== 'none') {
      window.isBotMerging = true;
      
      // Đợi DOM reflow xong để lấy tọa độ chính xác
      requestAnimationFrame(() => {
        // Clear right and bottom because portalBot uses them for positioning
        const currentRect = portalBot.getBoundingClientRect();
        portalBot.style.right = 'auto';
        portalBot.style.bottom = 'auto';
        portalBot.style.left = currentRect.left + 'px';
        portalBot.style.top = currentRect.top + 'px';
        
        // Force reflow
        void portalBot.offsetWidth;
        
        const targetRect = largeBotContainer.getBoundingClientRect();
        const botRect = portalBot.getBoundingClientRect();
        
        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;
        
        const newLeft = targetCenterX - botRect.width / 2;
        const newTop = targetCenterY - botRect.height / 2;
        
        const scaleRatio = targetRect.width / botRect.width; 

        portalBot.classList.add('is-merging');
        portalBot.style.left = newLeft + 'px';
        portalBot.style.top = newTop + 'px';
        portalBot.style.transform = `scale(1)`;
        
        setTimeout(() => {
          smokeEl.style.left = targetCenterX + 'px';
          smokeEl.style.top = targetCenterY + 'px';
          smokeEl.classList.remove('explode');
          void smokeEl.offsetWidth; 
          smokeEl.classList.add('explode');
          
          setTimeout(() => {
             portalBot.style.opacity = '0';
             portalBot.style.display = 'none';
             window.isBotMerging = false;
          }, 150);
        }, 1500);
      });
      
    } else if (pageId !== 'alerts' && portalBot) {
      if(portalBot.style.display === 'none' || portalBot.style.opacity === '0') {
        window.isBotMerging = true;
        
        requestAnimationFrame(() => {
          const largeBotContainer = document.querySelector('#chat-greeting-banner .wbot-scene');
          if(largeBotContainer) {
            const targetRect = largeBotContainer.getBoundingClientRect();
            const targetCenterX = targetRect.left + targetRect.width / 2;
            const targetCenterY = targetRect.top + targetRect.height / 2;
            
            smokeEl.style.left = targetCenterX + 'px';
            smokeEl.style.top = targetCenterY + 'px';
            smokeEl.classList.remove('explode');
            void smokeEl.offsetWidth;
            smokeEl.classList.add('explode');
            
            // Đặt robot nhỏ ở chính giữa robot lớn trước khi bay về
            portalBot.style.right = 'auto';
            portalBot.style.bottom = 'auto';
            portalBot.style.left = (targetCenterX - portalBot.offsetWidth/2) + 'px';
            portalBot.style.top = (targetCenterY - portalBot.offsetHeight/2) + 'px';
            portalBot.style.transform = 'scale(1.5)'; // To bằng robot đích
          }

          portalBot.style.display = 'flex';
          void portalBot.offsetWidth; // force reflow

          setTimeout(() => {
             portalBot.style.opacity = '1';
             portalBot.style.transform = 'scale(1)';
             if(portalBot.id === 'studentPortalBot') resetStudentPortalBotHome(portalBot); else { portalBot.style.right='24px'; portalBot.style.bottom='24px'; portalBot.style.left='auto'; portalBot.style.top='auto'; }
             
             setTimeout(() => {
               portalBot.classList.remove('is-merging');
               window.isBotMerging = false;
             }, 1600);
          }, 50);
        });
      }
    }
    // ------------------------------------

    if(pageId === 'dashboard') loadStudentDashboardData();
    else if(pageId === 'quiz') loadStudentQuizSetup();
    else if(pageId === 'planning') loadPersonalizedPlan();
    else if(pageId === 'progress') loadStudentBktData();
    else if(pageId === 'alerts') loadStudentAlertsAndChat();
  } else if(currentUser.role === 'teacher') {
    if(pageId === 'dashboard') loadTeacherDashboardData();
    else if(pageId === 'students') loadTeacherStudentsManager();
    else if(pageId === 'content') loadTeacherContentManagement();
    else if(pageId === 'monitoring') loadTeacherMonitoringGrid();
    else if(pageId === 'intervention') loadTeacherInterventionWorkspace();
  } else if(currentUser.role === 'crawler') {
    if(pageId === 'content') loadTeacherContentManagement();
  } else if(currentUser.role === 'admin') {
    if(pageId === 'dashboard') loadAdminDashboardData();
    else if(pageId === 'accounts') loadAdminAccountsGrid();
    else if(pageId === 'courses') loadAdminLmsDataCenter();
    else if(pageId === 'quiz-jobs') loadAdminQuizJobs();
  }
}

function showDashboard() {
  const mascot = document.getElementById("novaMascotWrapper");
  if (mascot) mascot.style.display = "flex";

  const dashboardId = `dashboard-${currentRole}`;
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  const dashboard = document.getElementById(dashboardId);
  if (dashboard) dashboard.style.display = 'block';

  const titles = {
    student: '📊 Dashboard - Học tập cá nhân',
    teacher: '📊 Dashboard - Quản lý lớp',
    crawler: '📚 Quản lý Tài liệu & Web',
    admin: '📊 Dashboard - Hệ thống'
  };
  document.getElementById('pageTitle').textContent = titles[currentRole] || 'Dashboard';

  if (currentRole === 'teacher') {
    loadTeacherDashboardData();
  } else if (currentRole === 'crawler') {
    switchPage('content', document.querySelector('#crawlerMenu .nav-item'));
  } else if (currentRole === 'student') {
    initStudentPortalBotDrag();
    loadStudentDashboardData();
    renderStudentDashboard();
  } else if (currentRole === 'admin') {
    loadAdminDashboardData();
  }
}

// ═════════════════════════════════════════════════════════════
// SINH VIÊN: 1. DASHBOARD
// ═════════════════════════════════════════════════════════════
async function loadStudentDashboardData() {
  const sid = currentUser.student_id || 1001;
  let sObj = dbMock.students[sid];
  
  if(isApiOnline) {
    try {
      const resState = await fetch(`${MAS_API}/students/${sid}/state`);
      if(resState.ok) {
        const state = await resState.json();
        sObj.skill_mastery = {};
        state.skill_mastery.forEach(s => {
          sObj.skill_mastery[s.skill_id] = s.p_mastery;
        });
        sObj.avg_grade = state.avg_grade;
        sObj.total_submissions = state.total_submissions;
        sObj.risk_level = state.risk_level;
      }
    } catch(e) { console.warn('API error dashboard, fallback in use', e); }
  }
  
  renderStudentDashboard();
  return;

  // Calculate average mastery
  const skillValues = Object.values(sObj.skill_mastery);
  const avg = skillValues.reduce((a,b) => a+b, 0) / skillValues.length;
  
  document.getElementById('s-avg-mastery').textContent = `${(avg * 100).toFixed(1)}%`;
  document.getElementById('s-completed-quizzes').textContent = sObj.total_submissions;
  
  // Set risk badge
  const riskBadge = document.getElementById('s-risk-badge');
  const levelClass = { HIGH: 'badge-danger', MEDIUM: 'badge-warning', LOW: 'badge-success' }[sObj.risk_level] || 'badge-success';
  riskBadge.innerHTML = `<span class="badge ${levelClass}">${sObj.risk_level}</span>`;
  
  // Render course list
  const listEl = document.getElementById('studentCourseProgressList');
  listEl.innerHTML = '';
  Object.entries(sObj.skill_mastery).forEach(([skill, val]) => {
    const colorClass = val >= 0.7 ? 'g' : val >= 0.4 ? 'y' : 'r';
    listEl.innerHTML += `
      <div style="background:var(--bg-secondary); padding:16px; border-radius:12px; border:1px solid var(--border);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span style="font-size:13.5px; font-weight:700;">${getSkillLabel(skill)}</span>
          <span style="color:var(--accent); font-weight:800; font-size:14px;">${(val * 100).toFixed(0)}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill ${colorClass}" style="width: ${val * 100}%;"></div>
        </div>
      </div>
    `;
  });
  
  // Render AI alerts notification
  const alertsEl = document.getElementById('studentAlertsContainer');
  if(alertsEl) {
    alertsEl.innerHTML = '';
    if(sObj.risk_level === 'HIGH' || sObj.risk_level === 'MEDIUM') {
      alertsEl.innerHTML += `
        <div class="alert-box alert-box-danger">
          <span class="alert-box-icon">🚨</span>
          <div><strong>Monitoring Agent:</strong> Phát hiện nguy cơ học kém ở LO2/LO4. Vui lòng hoàn thành các bài học đề xuất để cải thiện điểm số.</div>
        </div>
      `;
    }
    alertsEl.innerHTML += `
      <div class="alert-box alert-box-info">
        <span class="alert-box-icon">💡</span>
        <div><strong>Recommendation Agent:</strong> Bạn có 4 tài liệu đề xuất mới cho chương trình học! Nhấp qua 'Hồ sơ & BKT' để kiểm tra học liệu.</div>
      </div>
    `;
  }
  
  // Render recent grades
  const grades = dbMock.grades[sid] || [];
  const tbody = document.getElementById('studentGradesTable');
  if(tbody) {
    tbody.innerHTML = '';
    if(grades.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-muted text-center">Chưa có điểm số ghi nhận.</td></tr>';
    } else {
      grades.forEach(g => {
        tbody.innerHTML += `
          <tr>
            <td style="font-weight:600;">${g.subject}</td>
            <td><strong style="color:var(--accent);">${g.grade}</strong></td>
            <td>${g.date}</td>
          </tr>
        `;
      });
    }
  }
}

function getSkillLabel(id) {
  const maps = {
    soa_LO1: "Kiến trúc hướng dịch vụ SOA Basics",
    soa_LO2: "Thiết kế giao tiếp RESTful API",
    soa_LO3: "Giao thức SOAP & Tiêu chuẩn WSDL",
    soa_LO4: "Kiến trúc MSA & Container Cloud",
    dbs_LO1: "Thiết kế CSDL Quan hệ ERD",
    dbs_LO2: "Truy vấn dữ liệu nâng cao SQL",
    dbs_LO3: "Chuẩn hóa dữ liệu 1NF/2NF/3NF",
    dbs_LO4: "Transactions & Tối ưu Index"
  };
  return maps[id] || id;
}

// ═════════════════════════════════════════════════════════════
// SINH VIÊN: 2. ADAPTIVE RAG QUIZ ENGINE
// ═════════════════════════════════════════════════════════════
function getActiveMoodleStudentId() {
  const sid = currentUser?.moodle_student_id || currentUser?.student_id || 1001;
  const text = String(sid);
  return text.length >= 8 ? text : '110122008';
}

function normalizeQuizCourseCode(value) {
  const code = String(value || '').trim().toUpperCase();
  if(code === 'SOA') return 'SOA';
  if(code === 'DBS') return 'DBS';
  if(code === 'WEB') return 'WEB';
  if(code === '220245') return '220245';
  return code || 'QLDA_CNTT';
}

function getCourseDisplayName(courseId) {
  const names = {
    QLDA_CNTT: 'Quản trị dự án CNTT',
    SOA: 'Service Oriented Architecture (SOA)',
    DBS: 'Database Systems (DBS)',
    WEB: 'Thiết kế Web',
    '220245': 'Tương tác người - máy'
  };
  return names[courseId] || courseId;
}

async function loadStudentQuizSetup() {
  backToQuizSetup();
  const sid = getActiveMoodleStudentId();

  await populateQuizCourseSelect(sid);
  if(pendingQuizPlan?.course_code) {
    const select = document.getElementById('quiz-course-select');
    if(select && Array.from(select.options).some(opt => normalizeQuizCourseCode(opt.value) === pendingQuizPlan.course_code)) {
      select.value = pendingQuizPlan.course_code;
      syncStudentCourseSelectors(select.value);
    }
  }
  await refreshQuizSetupForCourse();
  if(pendingQuizPlan?.auto_start) {
    pendingQuizPlan.auto_start = false;
    window.setTimeout(() => triggerQuizGeneration(), 80);
  }
}

async function populateQuizCourseSelect(studentId) {
  const select = document.getElementById('quiz-course-select');
  const previous = getActiveStudentCourse();
  const courseMap = new Map();

  Object.entries(STUDENT_PROGRESS_COURSES).forEach(([code, profile]) => courseMap.set(code, profile.name));
  try {
    const res = await fetch(`${MAS_API}/students/${currentUser?.student_id || 1001}`);
    if(res.ok) {
      const detail = await res.json();
      (detail.courses || []).forEach(course => {
        const code = typeof course === 'string' ? course : (course.code || course.course_id || '');
        if(code) courseMap.set(normalizeQuizCourseCode(code), getCourseDisplayName(code));
      });
    }
  } catch(e) {
    console.warn('Cannot load student courses', e);
  }

  select.innerHTML = Array.from(courseMap.entries()).map(([code, name]) => (
    `<option value="${escapeHtml(code)}">${escapeHtml(name)} (${escapeHtml(code)})</option>`
  )).join('');

  select.value = courseMap.has(previous) ? previous : 'QLDA_CNTT';
  syncStudentCourseSelectors(select.value);
}

async function refreshQuizSetupForCourse() {
  const select = document.getElementById('quiz-course-select');
  const courseId = syncStudentCourseSelectors(select?.value || getActiveStudentCourse());
  const sid = getActiveMoodleStudentId();

  latestQuizSkillStates = [];
  try {
    const res = await fetch(`${MAS_API}/moodle/students/${sid}/competency-dashboard?course_id=${encodeURIComponent(courseId)}`);
    if(!res.ok) throw new Error(`No competency data for ${courseId}`);
    const data = await res.json();
    latestQuizSkillStates = (data.radar || []).map(item => ({
      skill_id: item.clo_id,
      skill_name: item.clo_name,
      p_mastery: Number(item.student_percent || 0) / 100,
      class_percent: item.class_percent,
      correct: item.correct,
      total: item.total
    }));
    const weakest = [...latestQuizSkillStates].sort((a, b) => a.p_mastery - b.p_mastery)[0];
    const subj = document.getElementById('quiz-subject-input');
    subj.value = weakest ? `${weakest.skill_id} - ${weakest.skill_name}` : getCourseDisplayName(courseId);
  } catch(e) {
    console.warn('Competency dashboard unavailable', e);
    latestQuizSkillStates = [];
  }
  applyPendingQuizPlanToSetup(courseId);

}

function onQuizCourseChange() {
  const selected = normalizeQuizCourseCode(document.getElementById('quiz-course-select').value);
  if(pendingQuizPlan && pendingQuizPlan.course_code !== selected) pendingQuizPlan = null;
  onStudentCourseChange(document.getElementById('quiz-course-select').value, 'quiz');
}

function applyPendingQuizPlanToSetup(courseId) {
  if(!pendingQuizPlan || pendingQuizPlan.course_code !== normalizeQuizCourseCode(courseId)) return;
  const subj = document.getElementById('quiz-subject-input');
  const existing = latestQuizSkillStates.find(s => String(s.skill_id) === String(pendingQuizPlan.skill_id));
  const plannedState = existing || {
    skill_id: pendingQuizPlan.skill_id,
    skill_name: pendingQuizPlan.skill_name,
    p_mastery: pendingQuizPlan.p_mastery
  };
  latestQuizSkillStates = [plannedState];
  if(subj) {
    const pct = Math.round((plannedState.p_mastery || 0) * 100);
    subj.value = `${plannedState.skill_id} - ${plannedState.skill_name || plannedState.skill_id} (${pct}% mastery)`;
  }
}

async function triggerQuizGeneration() {
  const pw = document.getElementById('novaPremiumWidget'); if(pw) pw.style.display = 'none';
  const cSelect = normalizeQuizCourseCode(document.getElementById('quiz-course-select').value);
  const subject = document.getElementById('quiz-subject-input').value.trim();
  const num = QUIZ_QUESTION_COUNT;
  const rag = document.getElementById('quiz-rag-mode').value;
  
  if(!subject) {
    alert('Vui lòng nhập chủ đề thi thích ứng!'); return;
  }
  
  const sid = getActiveMoodleStudentId();
  const legacySid = currentUser?.student_id || 1001;
  const sObj = dbMock.students[legacySid] || dbMock.students[1001];
  
  const genBtn = document.querySelector('.quiz-setup-panel .btn-accent');
  genBtn.disabled = true;
  genBtn.innerHTML = '⏳ AI đang RAG & Tạo đề...';
  
  // Prep payload
  const plannedQuiz = pendingQuizPlan && pendingQuizPlan.course_code === cSelect ? pendingQuizPlan : null;
  const skillStates = plannedQuiz
    ? [{
        skill_id: plannedQuiz.skill_id,
        p_mastery: latestQuizSkillStates.find(s => String(s.skill_id) === String(plannedQuiz.skill_id))?.p_mastery ?? plannedQuiz.p_mastery
      }]
    : latestQuizSkillStates.length
    ? latestQuizSkillStates.map(s => ({ skill_id: s.skill_id, p_mastery: s.p_mastery }))
    : Object.entries(sObj.skill_mastery).map(([k,v]) => ({ skill_id: k, p_mastery: v }));
  const payload = {
    student_id: String(sid),
    student_name: sObj.name,
    skill_states: skillStates,
    num_questions: num,
    subject: subject,
    source_mode: rag,
    course_code: cSelect,
    target_skill_id: plannedQuiz?.skill_id || skillStates[0]?.skill_id || ''
  };
  
  try {
    let data = null;
    const res = await fetch(`${QUIZ_API}/quiz/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const body = await res.json().catch(() => ({}));
    if(!res.ok) {
      throw new Error(body.detail || `RAG API lỗi ${res.status}`);
    }
    if (body.questions) {
      data = body;
      showGlobalAlert('Đã tạo quiz từ embedding RAG.', 'success', 3500);
    } else if (body.job_id) {
      showGlobalAlert(`Đã gửi yêu cầu tạo quiz. Job: ${body.job_id}`, 'info', 3500);
      const pollResult = await pollQuizJob(body.job_id);
      data = pollResult && pollResult.result ? pollResult.result : null;
    }
    if(!data || !Array.isArray(data.questions) || !data.questions.length) {
      throw new Error('RAG không trả về câu hỏi có căn cứ từ tài liệu.');
      }
    
    // Start Quiz
    data.questions = normalizeQuizQuestions(data.questions, payload);
    if(data.questions.some(q => !/^[A-D]$/.test(String(q.correct_answer || '').toUpperCase()))) {
      throw new Error('RAG trả về câu hỏi thiếu đáp án đúng nên hệ thống không thể chấm điểm.');
    }
    quizQuestions = data.questions;
    quizAnswers = {};
    quizCurrentIndex = 0;
    quizElapsedSeconds = 0;
    
    document.getElementById('quiz-setup-student').style.display = 'none';
    document.getElementById('quiz-taking-student').style.display = 'block';
    
    // Start timer
    clearInterval(quizTimerInterval);
    quizTimerInterval = setInterval(() => {
      quizElapsedSeconds++;
      const m = String(Math.floor(quizElapsedSeconds / 60)).padStart(2, '0');
      const s = String(quizElapsedSeconds % 60).padStart(2, '0');
      document.getElementById('quiz-timer-text').textContent = `${m}:${s}`;
    }, 1000);
    
    buildQuizDots();
    renderQuizQuestion();
    if(plannedQuiz) pendingQuizPlan = null;
  } catch(e) {
    console.error('Quiz embedding generation failed', e);
    alert(`Không thể tạo Quiz từ embedding: ${e.message || 'Lỗi không xác định'}`);
  } finally {
    genBtn.disabled = false;
    genBtn.innerHTML = '✨ Kích hoạt AI & Tạo Quiz';
  }
}

async function pollQuizJob(jobId, attempts = 12, delayMs = 1000) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(`${QUIZ_API}/quiz/${jobId}`);
      if (!res.ok) continue;
      const job = await res.json();
      if (job.status === 'completed' && job.result) return job;
      if (job.status === 'failed') throw new Error(job.result && job.result.error ? job.result.error : 'Quiz job failed');
    } catch (e) {
      console.warn('Quiz job polling failed', e);
    }
    await new Promise(r => setTimeout(r, delayMs));
  }
  return null;
}

function normalizeQuizQuestions(questions, payload = {}) {
  return (questions || []).map((q, idx) => {
    if (Array.isArray(q.options)) {
      return {
        id: q.id || idx + 1,
        question: q.question || q.text || `Cau hoi ${idx + 1}`,
        options: q.options,
        correct_answer: q.correct_answer || q.answer || '',
        explanation: q.explanation || 'He thong se cap nhat giai thich chi tiet sau khi dong bo du lieu RAG.',
        bloom_level: q.bloom_level || 'understand',
        skill_id: q.skill_id || payload.skill_states?.[0]?.skill_id || 'soa_LO1',
        difficulty: q.difficulty || 'medium',
        difficulty_reason: q.difficulty_reason || 'Do kho duoc chon theo muc thanh thao hien tai cua sinh vien.',
        source_label: q.source_label || payload.course_code || 'RAG',
        source_id: q.source_id || '',
        grounding_score: Number(q.grounding_score || 0)
      };
    }

    const choices = Array.isArray(q.choices) ? q.choices : ['A', 'B', 'C', 'D'];
    return {
      id: q.id || q.q_id || idx + 1,
      question: q.question || q.text || `Cau hoi ${idx + 1}`,
      options: choices.map((choice, choiceIdx) => {
        const optionId = String.fromCharCode(65 + choiceIdx);
        return {
          id: optionId,
          text: typeof choice === 'string' ? choice : (choice.text || String(choice))
        };
      }),
      correct_answer: q.correct_answer || q.answer || '',
      explanation: q.explanation || 'He thong se cap nhat giai thich chi tiet sau khi dong bo du lieu RAG.',
      bloom_level: q.bloom_level || 'understand',
      skill_id: q.skill_id || payload.skill_states?.[0]?.skill_id || 'soa_LO1',
      difficulty: q.difficulty || 'medium',
      difficulty_reason: q.difficulty_reason || 'Do kho duoc chon theo muc thanh thao hien tai cua sinh vien.',
      source_label: q.source_label || payload.course_code || 'RAG',
      source_id: q.source_id || '',
      grounding_score: Number(q.grounding_score || 0)
    };
  });
}

function buildQuizDots() {
  const container = document.getElementById('quiz-dots-container');
  container.innerHTML = '';
  quizQuestions.forEach((q, idx) => {
    container.innerHTML += `
      <div class="quiz-dot" id="quizDot-${idx}" onclick="jumpToQuizQuestion(${idx})">${idx + 1}</div>
    `;
  });
}

function renderQuizQuestion() {
  if(quizQuestions.length === 0) return;
  const q = quizQuestions[quizCurrentIndex];
  
  // Progress Bar
  const pct = ((quizCurrentIndex + 1) / quizQuestions.length) * 100;
  document.getElementById('quiz-progress-fill').style.width = `${pct}%`;
  document.getElementById('quiz-progress-text').textContent = `Câu hỏi ${quizCurrentIndex + 1} / ${quizQuestions.length}`;
  
  // Metadata & Difficulty Reason
  // document.getElementById('quiz-question-reason').textContent = `✨ AI Adaptivity: ${q.difficulty_reason}`;
  
  const metaContainer = document.getElementById('quiz-question-meta');
  metaContainer.innerHTML = `
    <span class="badge badge-info">${q.skill_id}</span>
    <span class="badge badge-warning">${q.bloom_level}</span>
    <span class="badge badge-success">${q.difficulty}</span>
    ${q.source_id ? `<span class="badge badge-info">${q.source_id}</span>` : ''}
    ${q.grounding_score ? `<span class="badge badge-success">Grounded ${Math.round(q.grounding_score * 100)}%</span>` : ''}
  `;
  
  // Question text
  document.getElementById('quiz-question-text').textContent = q.question;
  
  // Options
  const optContainer = document.getElementById('quiz-options-container');
  optContainer.innerHTML = '';
  q.options.forEach(o => {
    const selected = quizAnswers[q.id] === o.id ? 'selected' : '';
    optContainer.innerHTML += `
      <div class="quiz-option ${selected}" tabindex="0" role="button" aria-pressed="${selected? 'true':'false'}" onclick="selectQuizOption('${o.id}')" onkeydown="if(event.key==='Enter'||event.key===' ') { selectQuizOption('${o.id}'); event.preventDefault(); }">
        <div class="quiz-option-letter">${o.id}</div>
        <div>${o.text}</div>
      </div>
    `;
  });
  
  // Sync dots styling
  document.querySelectorAll('.quiz-dot').forEach((dot, idx) => {
    dot.className = 'quiz-dot';
    if(idx === quizCurrentIndex) dot.classList.add('active');
    else if(quizAnswers[quizQuestions[idx].id]) dot.classList.add('answered');
  });
}

function selectQuizOption(optId) {
  const q = quizQuestions[quizCurrentIndex];
  quizAnswers[q.id] = optId;
  renderQuizQuestion();
}

function changeQuizQuestion(delta) {
  quizCurrentIndex = Math.min(Math.max(0, quizCurrentIndex + delta), quizQuestions.length - 1);
  renderQuizQuestion();
}

function jumpToQuizQuestion(idx) {
  quizCurrentIndex = idx;
  renderQuizQuestion();
}

async function finishQuizTaking() {
  clearInterval(quizTimerInterval);
  document.getElementById('quiz-taking-student').style.display = 'none';
  document.getElementById('quiz-results-student').style.display = 'block';

  // Calculate results
  let correctCount = 0;
  quizQuestions.forEach(q => {
    if(quizAnswers[q.id] === q.correct_answer) correctCount++;
  });
  
  const scorePct = Math.round((correctCount / quizQuestions.length) * 100);
  
  // Conic gradient circle update
  const circle = document.getElementById('scoreCircle');
  circle.style.background = `radial-gradient(circle, var(--bg-secondary) 58%, transparent 62%), conic-gradient(var(--accent) ${scorePct}%, var(--border) ${scorePct}%)`;
  document.getElementById('quizResultScore').textContent = `${scorePct}%`;
  document.getElementById('quizResultFraction').textContent = `Bạn trả lời đúng ${correctCount} / ${quizQuestions.length} câu`;
  
  const gradeLabel = document.getElementById('quizResultGradeLabel');
  if(scorePct >= 75) {
    gradeLabel.textContent = 'Xuất Sắc! 🎉';
    gradeLabel.style.color = 'var(--success)';
  } else if(scorePct >= 50) {
    gradeLabel.textContent = 'Đạt Yêu Cầu 👍';
    gradeLabel.style.color = 'var(--accent)';
  } else {
    gradeLabel.textContent = 'Cần Cố Gắng ⚠️';
    gradeLabel.style.color = 'var(--danger)';
  }
  
  // AI Feedback Generation
  const feedbackEl = document.getElementById('quizResultFeedback');
  if(scorePct >= 75) {
    feedbackEl.textContent = `Tuyệt vời! Bạn đã chứng minh sự nắm vững xuất sắc trong chủ đề này. Kỹ năng BKT của các LO liên quan sẽ được kéo tăng mạnh. Bạn đã sẵn sàng học các bài học nâng cao tiếp theo.`;
  } else {
    feedbackEl.textContent = `Hệ thống phân tích bạn vẫn còn lúng túng trong các câu hỏi thuộc mức Bloom '${quizQuestions[0].bloom_level}'. Planning Agent sẽ tự động kéo giãn thời hạn lộ trình học để hỗ trợ bạn bổ sung kiến thức yếu này.`;
  }
  
  // Render detailed review list
  const reviewList = document.getElementById('quizReviewQuestionsList');
  reviewList.innerHTML = '';
  quizQuestions.forEach(q => {
    const userAns = quizAnswers[q.id] || 'Chưa trả lời';
    const isCorrect = userAns === q.correct_answer;
    const itemClass = isCorrect ? 'correct' : 'wrong';
    const borderLeftColor = isCorrect ? 'var(--success)' : 'var(--danger)';
    
    reviewList.innerHTML += `
      <div class="card" style="border-left: 4px solid ${borderLeftColor}; padding:18px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
          <span class="badge ${isCorrect ? 'badge-success' : 'badge-danger'}">${isCorrect ? '✓ Đúng' : '✗ Sai'}</span>
          <span class="badge badge-info">${q.skill_id}</span>
        </div>
        <div style="font-weight:700; font-size:14px; margin-bottom:12px;">${q.question}</div>
        <div style="display:grid; gap:8px; font-size:12.5px; margin-bottom:12px;">
          <div>🔴 Lựa chọn của bạn: <strong>${userAns}</strong></div>
          <div>🟢 Đáp án chính xác: <strong>${q.correct_answer}</strong></div>
        </div>
        <div style="background:var(--bg-secondary); padding:10px 14px; border-radius:8px; font-size:12.5px; line-height:1.5; color:var(--text-muted);">
          <strong>📌 Giải thích:</strong> ${q.explanation}
        </div>
      </div>
    `;
    
    // Dynamically update BKT mastery in DB mock!
    if(isCorrect) {
      currentUser.skill_mastery[q.skill_id] = Math.min(1.0, (currentUser.skill_mastery[q.skill_id] || 0.5) + 0.05);
    } else {
      currentUser.skill_mastery[q.skill_id] = Math.max(0.0, (currentUser.skill_mastery[q.skill_id] || 0.5) - 0.03);
    }
  });
  
  // Write to session
  localStorage.setItem('tvu_session', JSON.stringify(currentUser));
  
  // Append new grade to grades mock
  dbMock.grades[currentUser.student_id].unshift({
    subject: `Quiz AI: ${quizQuestions[0].question.split('về ')[1]?.split('.')[0] || 'Kiến thức thích ứng'}`,
    grade: `${correctCount} / ${quizQuestions.length}`,
    date: new Date().toLocaleDateString('vi-VN')
  });

  // Update BKT radar chart with new mastery
  try { drawBktRadarChart(currentUser.skill_mastery); } catch(e) { console.warn('Radar draw failed', e); }

  // Send quiz results to backend to update Recommendations
  const answersPayload = quizQuestions.map(q => ({
    question_id: q.id,
    question_text: q.question,
    clo_id: q.skill_id,
    is_correct: (quizAnswers[q.id] === q.correct_answer),
    selected_answer: quizAnswers[q.id] || '',
    correct_answer: q.correct_answer
  }));
  try {
    await fetch(`${MAS_API}/moodle/students/${currentUser.student_id}/quiz-attempts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        course_id: getActiveStudentCourse(),
        title: "Quiz thích ứng",
        answers: answersPayload
      })
    });
    console.log("Đã đồng bộ kết quả quiz lên MAS_API");
  } catch(e) {
    console.error("Lỗi đồng bộ kết quả quiz lên server:", e);
  }
}

function backToQuizSetup() {
  const pw = document.getElementById('novaPremiumWidget'); if(pw) pw.style.display = 'flex';
  document.getElementById('quiz-results-student').style.display = 'none';
  document.getElementById('quiz-setup-student').style.display = 'block';
  clearInterval(quizTimerInterval);
  // ensure focus for keyboard users
  document.querySelector('.quiz-setup-panel .btn-accent')?.focus();
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if(!sb) return;
  if(sb.style.display === 'none' || window.getComputedStyle(sb).display === 'none') {
    sb.style.display = 'flex';
    document.querySelector('.main-container').style.marginLeft = 'var(--sidebar-width)';
  } else {
    sb.style.display = 'none';
    document.querySelector('.main-container').style.marginLeft = '0';
  }
}

// ═════════════════════════════════════════════════════════════
// SINH VIÊN: 3. LEARNING PATH MAP & PLANNING
// ═════════════════════════════════════════════════════════════
async function loadPersonalizedPlan() {
  const sid = currentUser.student_id || 1001;
  let steps = dbMock.plans[sid] || [];
  
  if(isApiOnline) {
    try {
      const res = await fetch(`${MAS_API}/students/${sid}/plan`);
      if(res.ok) {
        const plan = await res.json();
        steps = plan.steps;
        document.getElementById('plan-priority-label').textContent = plan.weak_skills.join(', ') || 'None';
        document.getElementById('plan-hours-label').textContent = `${plan.total_hours} giờ`;
      }
    } catch(e) { console.warn('Plan fetch failed, using fallback', e); }
  }
  
  // Render timeline steps
  const timeline = document.getElementById('learningPathTimeline');
  timeline.innerHTML = '';
  
  steps.forEach(step => {
    const statusText = step.is_completed ? '✓ Hoàn thành' : '⏳ Chưa học';
    const statusColor = step.is_completed ? 'var(--success)' : 'var(--accent)';
    
    timeline.innerHTML += `
      <div class="path-node">
        <div class="path-node-bullet" style="border-color:${statusColor};"></div>
        <div class="path-node-content">
          <div class="path-node-title">
            <span>${step.title}</span>
            <span style="color:${statusColor}; font-size:11px; font-weight:700; text-transform:uppercase;">${statusText}</span>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:11.5px; color:var(--text-muted); margin-top:6px;">
            <span>Kỹ năng: <strong>${step.skill_id}</strong></span>
            <span>Ưu tiên: <strong>${(step.priority*100).toFixed(0)}%</strong></span>
            <span>Thời lượng: <strong>${step.estimated_hours}h</strong></span>
            <span>Thời hạn: <strong>${step.deadline}</strong></span>
          </div>
        </div>
      </div>
    `;
  });
  
  // Render planner calendar cells
  renderPlannerCalendar();
}

function renderPlannerCalendar() {
  const container = document.getElementById('plannerCalendarCells');
  container.innerHTML = '';
  
  // Rendering a mock month of 28 days for clean alignment
  const events = [
    { day: 3, title: "Lớp học SOA", type: "p" },
    { day: 5, title: "Nộp bài LO1", type: "y" },
    { day: 10, title: "Quiz LO2 REST", type: "r" },
    { day: 14, title: "Lớp học DBS", type: "p" },
    { day: 18, title: "Nộp Assignment CSDL", type: "y" },
    { day: 24, title: "Final Project Deadline", type: "r" }
  ];
  
  for(let i=1; i<=28; i++) {
    const dayEvent = events.find(e => e.day === i);
    const isToday = i === 12 ? 'today' : '';
    
    container.innerHTML += `
      <div class="calendar-cell ${isToday}">
        <span class="calendar-cell-num">${i}</span>
        ${dayEvent ? `<div class="calendar-cell-event ${dayEvent.type}">${dayEvent.title}</div>` : ''}
      </div>
    `;
  }
}

// ═════════════════════════════════════════════════════════════
// SINH VIÊN: 4. BKT RADAR CHART & RECOMMENDATIONS
// ═════════════════════════════════════════════════════════════
function getAverageMastery(mastery = {}) {
  const values = Object.values(mastery).map(Number).filter(Number.isFinite);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function populateStudentProgressCourseSelect(preserveSelection = false) {
  const select = document.getElementById('studentProgressCourse');
  if(!select) return 'SOA';
  const previous = preserveSelection && select.value ? select.value : getActiveStudentCourse();
  const ranked = Object.entries(STUDENT_PROGRESS_COURSES)
    .map(([code, profile]) => ({ code, profile, average: getAverageMastery(profile.mastery) }))
    .sort((a, b) => a.average - b.average);

  select.innerHTML = ranked.map((row, index) => (
    `<option value="${escapeHtml(row.code)}">${index === 0 ? 'Ưu tiên 1 · ' : ''}${escapeHtml(row.profile.name)} (${escapeHtml(row.code)}) — ${Math.round(row.average * 100)}%</option>`
  )).join('');
  select.value = previous && ranked.some(row => row.code === previous) ? previous : ranked[0].code;
  syncStudentCourseSelectors(select.value);
  studentProgressCourseInitialized = true;
  return select.value;
}

function updateStudentProgressCourseSummary(courseId) {
  const profile = STUDENT_PROGRESS_COURSES[courseId] || STUDENT_PROGRESS_COURSES.SOA;
  const average = Math.round(getAverageMastery(profile.mastery) * 100);
  const weakest = Object.entries(profile.mastery).sort((a, b) => a[1] - b[1])[0];
  const hint = document.getElementById('studentProgressCourseHint');
  const subtitle = document.getElementById('bktChartSubtitle');
  if(hint) hint.textContent = `${profile.name}: mastery trung bình ${average}%. Kỹ năng yếu nhất: ${profile.skill_names[weakest[0]] || weakest[0]} (${Math.round(weakest[1] * 100)}%).`;
  if(subtitle) subtitle.textContent = `${profile.name} · ${Object.keys(profile.mastery).length} kỹ năng/CLO · trung bình ${average}%`;
}

function updateStudentProfileFromCourseFallback(courseId, student) {
  const profile = STUDENT_PROGRESS_COURSES[courseId] || STUDENT_PROGRESS_COURSES.SOA;
  const ranked = Object.entries(profile.mastery).sort((a, b) => b[1] - a[1]);
  const format = ([skill, mastery]) => `<li>${escapeHtml(skill)} - ${escapeHtml(profile.skill_names[skill] || skill)} (${Math.round(mastery * 100)}%)</li>`;
  const nameEl = document.getElementById('profileStudentName');
  const emailEl = document.getElementById('profileStudentEmail');
  const strengths = document.getElementById('profileStrengthList');
  const weak = document.getElementById('profileWeakList');
  if(nameEl) nameEl.textContent = student?.name || 'Sinh viên';
  if(emailEl) emailEl.textContent = `${student?.email || getActiveMoodleStudentId()} · ${profile.name} · mastery ${Math.round(getAverageMastery(profile.mastery) * 100)}%`;
  if(strengths) strengths.innerHTML = ranked.slice(0, 2).map(format).join('');
  if(weak) weak.innerHTML = [...ranked].reverse().slice(0, 2).map(format).join('');
}

async function loadStudentBktData(options = {}) {
  const sid = getActiveMoodleStudentId();
  const legacySid = currentUser?.student_id || 1001;
  const sObj = dbMock.students[legacySid] || dbMock.students[1001];
  const preserveSelection = Boolean(options?.preserveSelection || studentProgressCourseInitialized);
  const courseId = populateStudentProgressCourseSelect(preserveSelection);
  const fallbackProfile = STUDENT_PROGRESS_COURSES[courseId] || STUDENT_PROGRESS_COURSES.SOA;

  updateStudentProgressCourseSummary(courseId);
  updateStudentProfileFromCourseFallback(courseId, sObj);
  loadStudentRecommendationsList(courseId);

  try {
    const res = await fetch(`${MAS_API}/moodle/students/${sid}/competency-dashboard?course_id=${encodeURIComponent(courseId)}`);
    if(!res.ok) throw new Error(`BKT API ${res.status}`);
    const data = await res.json();
    const mastery = {};
    (data.radar || []).forEach(item => {
      mastery[item.clo_id] = Number(item.student_percent || 0) / 100;
    });
    drawBktRadarChart(mastery);
    updateStudentProfileFromBkt(data, sObj);
  } catch(e) {
    console.warn('BKT Moodle data unavailable, using local fallback', e);
    drawBktRadarChart(fallbackProfile.mastery);
  }
}

function drawBktRadarChart(mastery) {
  const canvas = document.getElementById('bktRadarCanvas') || document.getElementById('bktRadarChart');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  latestStudentBktMastery = { ...mastery };
  const dpr = window.devicePixelRatio || 1;
  const cssSize = Math.round(300 * studentBktZoom);
  canvas.style.width = `${cssSize}px`;
  canvas.style.height = `${cssSize}px`;
  const cssWidth = cssSize;
  const cssHeight = cssSize;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);
  
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#ffb800';
  const textMuted = styles.getPropertyValue('--text-muted').trim() || '#64748b';
  const border = styles.getPropertyValue('--border').trim() || 'rgba(15,23,42,.12)';
  const primary = styles.getPropertyValue('--primary-light').trim() || '#0052a3';

  const cx = cssWidth / 2;
  const cy = cssHeight / 2;
  const r = Math.min(cssWidth, cssHeight) * 0.32;
  
  const labels = Object.keys(mastery);
  const values = Object.values(mastery).map(v => Math.max(0, Math.min(1, Number(v) || 0)));
  const n = labels.length;
  if(n === 0) return;
  
  // Draw background concentric polygons (3 levels)
  for(let j=1; j<=3; j++) {
    const factor = j / 3;
    ctx.beginPath();
    for(let i=0; i<n; i++) {
      const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
      const x = cx + r * factor * Math.cos(angle);
      const y = cy + r * factor * Math.sin(angle);
      if(i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = border;
    ctx.stroke();
  }
  
  // Draw axes
  ctx.beginPath();
  for(let i=0; i<n; i++) {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
  }
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.10)';
  ctx.stroke();
  
  // Draw BKT Mastery polygon
  ctx.beginPath();
  for(let i=0; i<n; i++) {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
    const val = values[i];
    const x = cx + r * val * Math.cos(angle);
    const y = cy + r * val * Math.sin(angle);
    if(i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 184, 0, 0.24)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  
  // Draw dots and text
  for(let i=0; i<n; i++) {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
    const val = values[i];
    const x = cx + r * val * Math.cos(angle);
    const y = cy + r * val * Math.sin(angle);
    
    // Dot
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2*Math.PI);
    ctx.fillStyle = primary;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    
    // Label text
    const labelX = cx + (r + 20) * Math.cos(angle);
    const labelY = cy + (r + 14) * Math.sin(angle);
    ctx.fillStyle = textMuted;
    ctx.font = 'bold 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labels[i], labelX, labelY);
  }
}

function changeStudentBktZoom(delta) {
  studentBktZoom = Math.max(0.7, Math.min(1.6, Math.round((studentBktZoom + delta) * 10) / 10));
  const label = document.getElementById('bktChartZoomLabel');
  if(label) label.textContent = `${Math.round(studentBktZoom * 100)}%`;
  drawBktRadarChart(latestStudentBktMastery);
}

function resetStudentBktZoom() {
  studentBktZoom = 1;
  const label = document.getElementById('bktChartZoomLabel');
  if(label) label.textContent = '100%';
  drawBktRadarChart(latestStudentBktMastery);
  const viewport = document.getElementById('bktChartViewport');
  if(viewport) { viewport.scrollLeft = 0; viewport.scrollTop = 0; }
}

function updateStudentProfileFromBkt(data, fallbackStudent) {
  const student = data?.student || {};
  const summary = data?.summary || {};
  const strengths = data?.strengths || [];
  const weak = data?.needs_improvement || [];
  const nameEl = document.getElementById('profileStudentName');
  const emailEl = document.getElementById('profileStudentEmail');
  const avatarEl = document.getElementById('profileAvatarInit');
  if(nameEl) nameEl.textContent = student.name || fallbackStudent?.name || 'Sinh viên';
  if(emailEl) emailEl.textContent = `${student.student_id || getActiveMoodleStudentId()} · ${data?.course?.course_name || 'QLDA_CNTT'} · ${summary.correct_questions || 0}/${summary.total_questions || 0} câu đúng`;
  if(avatarEl) avatarEl.textContent = 'SV';

  const strengthList = document.getElementById('profileStrengthList');
  if(strengthList && strengths.length) {
    strengthList.innerHTML = strengths.slice(0, 2).map(item => `<li>${escapeHtml(item.clo_id)} - ${escapeHtml(item.clo_name)} (${item.student_percent}%)</li>`).join('');
  }

  const weakList = document.getElementById('profileWeakList');
  if(weakList && weak.length) {
    weakList.innerHTML = weak.slice(0, 3).map(item => `<li>${escapeHtml(item.clo_id)} - ${escapeHtml(item.clo_name)} (${item.student_percent}%)</li>`).join('');
  }
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value == null ? '' : String(value);
  return div.innerHTML;
}

function renderCompetencyBasis(item) {
  const basis = Array.isArray(item?.competency_basis) ? item.competency_basis : [];
  const related = Array.isArray(item?.related_clos) ? item.related_clos : [];
  const rows = basis.length ? basis : related.map(clo => ({ clo_id: clo, mastery_pct: null, target_pct: 60, gap_pct: null, status: 'review' }));
  if(!rows.length) return '<span style="font-size:11px;color:var(--text-muted);">Chưa có CLO liên quan</span>';
  return rows.map(row => {
    const mastery = Number.isFinite(Number(row.mastery_pct)) ? `${Number(row.mastery_pct)}%` : 'đang cập nhật';
    const target = Number.isFinite(Number(row.target_pct)) ? `${Number(row.target_pct)}%` : '60%';
    const gap = Number.isFinite(Number(row.gap_pct)) ? ` - thiếu ${Number(row.gap_pct)}%` : '';
    const color = row.status === 'weak' ? '#f97316' : '#60a5fa';
    return `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 9px;border:1px solid rgba(15,23,42,.09);border-radius:8px;background:rgba(248,250,252,.75);">
        <span style="font-size:11px;font-weight:800;color:${color};">${escapeHtml(row.clo_id || 'CLO')}</span>
        <span style="font-size:11px;color:var(--text-muted);">Mastery ${escapeHtml(mastery)} / mục tiêu ${escapeHtml(target)}${escapeHtml(gap)}</span>
      </div>`;
  }).join('');
}

function renderRankingSignals(item) {
  const signals = item?.ranking_signals || {};
  const labels = {
    competency_gap: 'Khoảng trống năng lực',
    failed_question_match: 'Khớp câu sai',
    teacher_material_quality: 'Nguồn GV/LMS',
    urgency: 'Mức ưu tiên ôn tập'
  };
  return Object.entries(labels).map(([key, label]) => {
    const pct = Math.max(0, Math.min(100, Math.round(Number(signals[key] || 0) * 100)));
    return `
      <div style="display:grid;grid-template-columns:142px 1fr 38px;gap:8px;align-items:center;font-size:11px;color:var(--text-muted);">
        <span>${escapeHtml(label)}</span>
        <span style="height:6px;border-radius:999px;background:rgba(15,23,42,.08);overflow:hidden;"><span style="display:block;height:100%;width:${pct}%;background:linear-gradient(90deg,#38bdf8,#22c55e);"></span></span>
        <strong style="color:var(--text-primary);text-align:right;">${pct}%</strong>
      </div>`;
  }).join('');
}

function getFallbackRecommendationsForCourse(courseId) {
  if(courseId === 'SOA') return dbMock.recommendations[currentUser?.student_id || 1001] || [];
  const profile = STUDENT_PROGRESS_COURSES[courseId] || STUDENT_PROGRESS_COURSES.SOA;
  const weakest = Object.entries(profile.mastery).sort((a, b) => a[1] - b[1])[0];
  const specs = {
    QLDA_CNTT: { item_id: 'rag_7daa3d7f', doc_id: '7daa3d7f', title: 'Học liệu Quản trị dự án CNTT từ kho RAG', item_type: 'document', bloom_level: 'apply', reason: 'Mở tài liệu giảng viên và bản học liệu AI tổng hợp theo CLO đang yếu, thay cho bài mẫu tĩnh.' },
    DBS: { item_id: 'dbs_query_optimization', title: 'Thực hành tối ưu truy vấn SQL', item_type: 'exercise', bloom_level: 'apply', reason: 'Tối ưu truy vấn là kỹ năng có mastery thấp nhất trong môn Cơ sở dữ liệu.' },
    WEB: { item_id: 'web_dom_practice', title: 'Bài thực hành JavaScript DOM', item_type: 'demo', bloom_level: 'apply', reason: 'JavaScript DOM là kỹ năng cần ưu tiên cải thiện trong môn Thiết kế Web.' }
  };
  const spec = specs[courseId] || specs.QLDA_CNTT;
  const masteryPct = Math.round(weakest[1] * 100);
  const gap = Math.max(0, 70 - masteryPct);
  return [{
    ...spec,
    rank: 1,
    skill_id: weakest[0],
    ...(spec.doc_id ? {} : { local_url: `recommendation-resource.html?item=${encodeURIComponent(spec.item_id)}` }),
    score: 0.9,
    source: spec.doc_id ? 'Tài liệu giảng viên/RAG' : 'LMS demo',
    related_clos: [weakest[0]],
    competency_basis: [{ clo_id: weakest[0], mastery_pct: masteryPct, target_pct: 70, gap_pct: gap, status: masteryPct < 60 ? 'weak' : 'review' }],
    ranking_signals: { competency_gap: Math.min(1, gap / 40), failed_question_match: 0.62, teacher_material_quality: 0.75, urgency: masteryPct < 60 ? 0.88 : 0.64 },
    matched_questions: [{ question_id: `${courseId}_WEAK_01` }]
  }];
}

function getCourseTargetSkills(courseId) {
  const course = Object.values(dbMock.courses).find(c => c.code === String(courseId).toUpperCase());
  return course?.target_skills || Object.keys((STUDENT_PROGRESS_COURSES[courseId] || {}).mastery || {});
}

function normalizeCourseMatchCode(value) {
  const code = String(value || '').trim().toUpperCase();
  if(code === 'QLDA' || code === 'QLDA-CNTT') return 'QLDA_CNTT';
  return code;
}

function inferCourseFromRecommendation(item) {
  const explicit = normalizeCourseMatchCode(item?.course_code || item?.course_id || item?.subject);
  if(explicit) return explicit;
  const itemId = String(item?.item_id || item?.doc_id || item?.title || '').toUpperCase();
  const skill = String(item?.skill_id || item?.related_clos?.join?.(' ') || '').toUpperCase();
  const source = String(item?.source || '').toUpperCase();
  const blob = `${itemId} ${skill} ${source}`;
  if(/\bQLDA_CNTT\b|^QLDA_|_QLDA_|PM_DOC_|PM_VIDEO_|PERT|CPM/.test(blob)) return 'QLDA_CNTT';
  if(/\bSOA\b|^SOA_|SOA_LO/.test(blob)) return 'SOA';
  if(/\bDBS\b|^DBS_|DBS_LO/.test(blob)) return 'DBS';
  if(/\bWEB\b|^WEB_|WEB_LO|DOM|HTML|CSS|JAVASCRIPT/.test(blob)) return 'WEB';
  if(/\b220245\b|HCI|EMPATHIZE|DEFINE|IDEATE|PROTOTYPING|TUONG TAC|TƯƠNG TÁC/.test(blob)) return '220245';
  return '';
}

function isRecommendationAllowedForCourse(item, courseId) {
  const expected = normalizeCourseMatchCode(courseId);
  const actual = inferCourseFromRecommendation(item);
  if(!expected || !actual) return true;
  return actual === expected;
}

async function loadTopRagRecommendations(courseId, profile, limit = 5) {
  try {
    const res = await fetch(`${QUIZ_API}/kb/stats`);
    if(!res.ok) return [];
    const stats = await res.json();
    const docs = stats.documents || [];
    const expectedCourse = normalizeCourseMatchCode(courseId);
    const mastery = profile?.mastery || {};
    const rows = docs
      .filter(doc => {
        const subject = normalizeCourseMatchCode(doc.subject);
        const docCourse = normalizeCourseMatchCode(doc.course_code || doc.course_id);
        const filename = String(doc.filename || '').toLowerCase();
        const hasEnoughContent = Number(doc.num_chunks || 0) >= 2;
        const isTestArtifact = /(^|[_\-.])(test|demo|sample)([_\-.]|$)/i.test(filename);
        const exactCourseMatch = subject === expectedCourse || docCourse === expectedCourse;
        return hasEnoughContent && !isTestArtifact && exactCourseMatch;
      })
      .map(doc => {
        const skill = doc.skill_id || '';
        const masteryPct = Math.round(Number(mastery[skill] ?? 0.5) * 100);
        const gapPct = Math.max(0, 70 - masteryPct);
        const sourceBoost = doc.source_type === 'url' ? 0.16 : 0.22;
        const score = Math.min(0.99, 0.52 + sourceBoost + Math.min(0.25, gapPct / 120) + Math.min(0.12, Number(doc.num_chunks || 0) / 80));
        return {
          rank: 0,
          item_id: `rag_${doc.doc_id}`,
          doc_id: doc.doc_id,
          course_code: doc.course_code || doc.subject || courseId,
          title: doc.filename || `Tài liệu RAG ${doc.doc_id}`,
          item_type: doc.source_type === 'url' ? 'link' : (doc.file_type || 'document'),
          bloom_level: 'Ôn tập',
          skill_id: skill,
          score,
          source: doc.source_type === 'url' ? 'RAG Web đã crawl' : 'Tài liệu giáo viên upload',
          source_type: doc.source_type || 'document',
          related_clos: skill ? [skill] : [],
          competency_basis: skill ? [{ clo_id: skill, mastery_pct: masteryPct, target_pct: 70, gap_pct: gapPct, status: masteryPct < 60 ? 'weak' : 'review' }] : [],
          ranking_signals: { competency_gap: Math.min(1, gapPct / 40), failed_question_match: 0.55, teacher_material_quality: 0.96, urgency: masteryPct < 60 ? 0.9 : 0.64 },
          matched_questions: [],
          why_recommended: `Nguồn thật trong RAG đã được ${doc.source_type === 'url' ? 'crawl từ web' : 'giáo viên upload'}, gắn với ${skill || 'môn học'} và có ${doc.num_chunks || 0} đoạn tri thức để mở học ngay.`,
        };
      })
      .sort((a, b) => Number(b.score || 0) - Number(a.score || 0));
    return rows.slice(0, limit);
  } catch(e) {
    console.warn('RAG recommendations fetch failed', e);
    return [];
  }
}

function mergeRecommendationItems(primary, secondary, limit = 10) {
  const seen = new Set();
  return [...primary, ...secondary]
    .filter(item => {
      const key = String(item.doc_id || item.item_id || item.title || '');
      if(!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Number(b.score || 0) - Number(a.score || 0))
    .slice(0, limit)
    .map((item, index) => ({ ...item, rank: index + 1 }));
}

async function loadStudentRecommendationsList(courseId = 'SOA') {
  const sid = getActiveMoodleStudentId();
  const profile = STUDENT_PROGRESS_COURSES[courseId] || STUDENT_PROGRESS_COURSES.SOA;
  const fallbackItems = getFallbackRecommendationsForCourse(courseId);
  let items = [...fallbackItems];
  let explanation = `Đang ưu tiên học liệu cho ${profile.name}, dựa trên kỹ năng có mastery thấp nhất. Recommendation API/LMS chưa kết nối nên hệ thống đang dùng học liệu demo nội bộ.`;
  let ragItems = [];
  
  if(isApiOnline) {
    try {
      ragItems = await loadTopRagRecommendations(courseId, profile, 6);
      const res = await fetch(`${MAS_API}/moodle/students/${sid}/material-recommendations?course_id=${encodeURIComponent(courseId)}&limit=10`);
      if(res.ok) {
        const rec = await res.json();
        items = (rec.recommendations || []).map((item, index) => ({
          ...item,
          rank: index + 1,
          course_code: item.course_code || item.course_id || courseId,
          skill_id: (Array.isArray(item.related_clos) ? item.related_clos.join(', ') : item.related_clos) || 'Theo năng lực yếu',
          bloom_level: item.bloom_level || 'Ôn tập'
        })).filter(item => isRecommendationAllowedForCourse(item, courseId));
        explanation = `Recommendation Agent đã đối chiếu ${rec.failed_questions || 0} câu trả lời sai với ${rec.materials_analyzed || 0} học liệu LMS. Cách xếp hạng: khoảng trống năng lực BKT + độ khớp câu sai + nguồn học liệu giáo viên/LMS + mức ưu tiên ôn tập.`;
      }
    } catch(e) { console.warn('Rec fetch failed', e); }
  }

  if(ragItems.length) {
    items = mergeRecommendationItems([...ragItems, ...items], fallbackItems, 10);
    const videoCount = items.filter(item => String(item.item_type || '').toLowerCase() === 'video').length;
    explanation = `<strong>Học liệu đã kiểm tra chất lượng:</strong> hệ thống kết hợp ${ragItems.length} tài liệu giáo viên/RAG đủ nội dung với học liệu thích ứng cho ${escapeHtml(profile.name)}. Đã loại file test, file mẫu và tài liệu chỉ có một đoạn nguồn.${videoCount ? ` Danh sách hiện có ${videoCount} đề xuất video.` : ''}`;
  }

  items = items.filter(item => isRecommendationAllowedForCourse(item, courseId));
  
  const container = document.getElementById('studentRecommendationsList');
  container.innerHTML = '';
  window.latestStudentRecommendations = items;
  
  const explanationEl = document.getElementById('recommendationGeneralExplanation');
  if(explanation) {
    explanationEl.innerHTML = explanation.replace(/\n/g, '<br/>');
  }
  
  if(items.length === 0) {
    container.innerHTML = '<div class="empty text-muted">Chưa có gợi ý nào từ các Agents.</div>';
    return;
  }
  
  const icons = { slide: 'SL', document: 'DOC', presentation: 'SL', video: 'VID', exercise: 'EX', quiz: 'QZ', demo: 'DEMO', case_study: 'CS', link: 'LINK' };
  items.forEach(r => {
    const why = r.why_recommended || r.reason || 'Recommendation Agent chọn học liệu này vì phù hợp với năng lực đang yếu và dữ liệu học tập gần nhất.';
    const score = Number.isFinite(Number(r.score)) ? `${Math.round(Number(r.score) * 100)}%` : 'N/A';
    const isQuiz = String(r.item_type || '').toLowerCase() === 'quiz';
    const actionLabel = isQuiz ? 'Làm trắc nghiệm' : 'Mở tài liệu';
    container.innerHTML += `
      <div class="list-item" style="align-items:flex-start;border-left:4px solid var(--primary-light);padding:16px;gap:14px;cursor:pointer;" onclick="openRecommendationResource('${escapeHtml(r.item_id)}')">
        <div style="width:42px;height:42px;border-radius:10px;background:rgba(56,189,248,.12);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:var(--accent);flex-shrink:0;">${icons[r.item_type] || 'MAT'}</div>
        <div style="flex:1;min-width:0;display:grid;gap:10px;">
          <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
            <div>
              <div style="font-size:14px;font-weight:800;color:var(--text-primary);line-height:1.35;">#${r.rank || ''} ${escapeHtml(r.title)}</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Nguồn: ${escapeHtml(r.source || 'recommendation_agent')} - Kỹ năng/CLO: ${escapeHtml(r.skill_id || '')}</div>
            </div>
            <div style="font-size:11px;font-weight:800;color:var(--accent);white-space:nowrap;">Score ${score}</div>
          </div>
          <div style="display:grid;gap:6px;">${renderRankingSignals(r)}</div>
          <div style="font-size:11.5px;color:var(--accent);font-weight:700;">Bloom Level: ${escapeHtml(r.bloom_level)}${(r.matched_questions && r.matched_questions.length > 0) ? ` - Khớp ${r.matched_questions.length} câu sai gần nhất` : ''}</div>
        </div>
        <div>
          <button class="btn btn-accent btn-sm" onclick="event.stopPropagation(); openRecommendationResource('${escapeHtml(r.item_id)}')">${actionLabel}</button>
        </div>
      </div>
    `;
  });
}

function getRecommendationResourceUrl(item) {
  if(item?.local_url) {
    try { return new URL(String(item.local_url), window.location.href).href; }
    catch(e) { return ''; }
  }
  const rawUrl = item?.link || item?.url || item?.resource_url || item?.file_path || '';
  if(!rawUrl) return '';
  if(/^https?:\/\//i.test(rawUrl)) return rawUrl;

  const masOrigin = String(MAS_API || 'http://localhost:8010/api').replace(/\/api\/?$/, '');
  if(String(rawUrl).startsWith('/')) return `${masOrigin}${rawUrl}`;
  return `${masOrigin}/${String(rawUrl).replace(/^\.?\//, '')}`;
}

function getQuizApiOrigin() {
  return String(QUIZ_API || 'http://localhost:8002').replace(/\/api\/?$/, '');
}

function resolveQuizResourceUrl(url) {
  if(!url) return '';
  if(/^https?:\/\//i.test(url)) return url;
  const origin = getQuizApiOrigin();
  if(String(url).startsWith('/')) return `${origin}${url}`;
  return `${origin}/${String(url).replace(/^\.?\//, '')}`;
}

async function openRecommendationResource(itemId) {
  const item = (window.latestStudentRecommendations || []).find(r => String(r.item_id) === String(itemId));
  if(!item) {
    alert('Không tìm thấy học liệu trong danh sách hiện tại.');
    return;
  }

  if(String(item.item_type || '').toLowerCase() === 'quiz') {
    toast('Đã chuyển sang màn bài kiểm tra để tạo trắc nghiệm theo skill được gợi ý.', 'info');
    switchPage('quiz');
    return;
  }

  const ragDocId = item.doc_id || (String(item.item_id || '').startsWith('rag_') ? String(item.item_id).slice(4) : '');
  if(ragDocId) {
    await openRagRecommendationResource(item, ragDocId);
    return;
  }

  const url = getRecommendationResourceUrl(item);
  if(!url) {
    showLearningResourceModal(item, '', `<div style="line-height:1.7;color:var(--text-secondary);padding:18px;border:1px dashed var(--border);border-radius:12px;background:var(--surface);"><strong>Chưa có tệp học liệu để mở.</strong><br>Recommendation Agent mới tạo gợi ý từ năng lực yếu, nhưng giảng viên/LMS chưa cung cấp URL hoặc tệp tương ứng với mã <code>${escapeHtml(item.item_id)}</code>.</div>`);
    return;
  }

  const cleanUrl = url.split('?')[0].toLowerCase();
  let viewer = '';
  const isHtmlFile = /\.html?$/i.test(cleanUrl);
  const isTextFile = /\.(txt|md|csv|json|js|py|css|log|xml)$/i.test(cleanUrl);

  if(isHtmlFile) {
    // HTML learning resources are complete interactive pages. Rendering them in
    // an iframe preserves their styles and scripts instead of exposing source.
    viewer = `<iframe src="${escapeHtml(url)}" title="${escapeHtml(item.title || 'Học liệu')}" style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
  } else if(isTextFile) {
    try {
      showLearningResourceModal(item, url, `<div style="padding:30px;text-align:center;color:var(--text-muted);">Đang tải nội dung văn bản...</div>`);
      const res = await fetch(url);
      if(!res.ok) throw new Error('Fetch failed');
      const text = await res.text();
      viewer = `<div style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;overflow:auto;padding:16px;white-space:pre-wrap;font-family:monospace;font-size:13px;color:#333;line-height:1.6;">${escapeHtml(text)}</div>`;
      showLearningResourceModal(item, url, viewer);
      return;
    } catch(e) {
      viewer = `<iframe src="${escapeHtml(url)}" title="${escapeHtml(item.title || 'Tài liệu')}" style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
    }
  } else if(cleanUrl.endsWith('.pdf')) {
    viewer = `<iframe src="${escapeHtml(url)}" title="${escapeHtml(item.title || 'Tài liệu')}" style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
  } else if(/\.(png|jpg|jpeg|webp|gif)$/i.test(cleanUrl)) {
    viewer = `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.title || 'Tài liệu')}" style="max-width:100%;max-height:72vh;display:block;margin:0 auto;border-radius:12px;border:1px solid var(--border);">`;
  } else if(/\.(mp4|webm|ogg)$/i.test(cleanUrl)) {
    viewer = `<video src="${escapeHtml(url)}" controls style="width:100%;max-height:72vh;border-radius:12px;background:#000;"></video>`;
  } else {
    viewer = `<iframe src="${escapeHtml(url)}" title="${escapeHtml(item.title || 'Tài liệu')}" style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
  }

  showLearningResourceModal(item, url, viewer);
}

async function openRagRecommendationResource(item, docId) {
  try {
    const res = await fetch(`${QUIZ_API}/documents/${encodeURIComponent(docId)}/content`);

    // ── 404: Tài liệu chưa được upload/crawl vào Knowledge Base ─────────────
    if (res.status === 404) {
      const skillLabel = escapeHtml(item.skill_id || docId || '');
      const itemTitle  = escapeHtml(item.title || 'Học liệu này');
      showLearningResourceModal(item, '', `
        <div style="padding:28px 24px;">
          <div style="display:flex;align-items:flex-start;gap:16px;margin-bottom:20px;">
            <div style="font-size:40px;flex-shrink:0;">📭</div>
            <div>
              <div style="font-size:16px;font-weight:800;color:var(--text-primary);margin-bottom:6px;">
                Tài liệu chưa có trong Knowledge Base
              </div>
              <div style="font-size:13px;color:var(--text-secondary);line-height:1.7;">
                Hệ thống chưa tìm thấy nội dung cho <strong>${itemTitle}</strong>
                (skill: <code style="background:var(--bg);padding:1px 6px;border-radius:4px;">${skillLabel}</code>).
              </div>
            </div>
          </div>

          <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:16px 18px;margin-bottom:16px;">
            <div style="font-weight:700;color:var(--text-primary);font-size:13px;margin-bottom:10px;">🔧 Cách bổ sung tài liệu:</div>
            <div style="display:grid;gap:8px;">
              <div style="display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--text-secondary);">
                <span style="color:#10b981;font-weight:700;flex-shrink:0;">1.</span>
                <span><strong>Upload file</strong> (PDF, PPTX, DOCX) — vào tab <em>Giảng viên → Kho học liệu đã upload</em>, chọn skill <code>${skillLabel}</code></span>
              </div>
              <div style="display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--text-secondary);">
                <span style="color:#10b981;font-weight:700;flex-shrink:0;">2.</span>
                <span><strong>Crawl URL</strong> — thêm link Wikipedia/W3Schools/martinfowler.com... vào mục <em>Thêm URL nguồn</em> và nhấn Crawl</span>
              </div>
              <div style="display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--text-secondary);">
                <span style="color:#3b82f6;font-weight:700;flex-shrink:0;">💡</span>
                <span>Gợi ý URL: <code style="font-size:11px;">https://vi.wikipedia.org/wiki/${encodeURIComponent(item.skill_id||'')}</code></span>
              </div>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" onclick="document.getElementById('learningResourceModal')?.remove(); switchPage('teacher');">
              ➕ Đi tới trang Upload
            </button>
            <button class="btn btn-secondary btn-sm" onclick="document.getElementById('learningResourceModal')?.remove();">
              Đóng
            </button>
          </div>
        </div>
      `);
      return;
    }

    if(!res.ok) throw new Error(`Lỗi máy chủ (HTTP ${res.status})`);
    const data = await res.json();
    const doc = data.document || {};
    const publicUrl = resolveQuizResourceUrl(data.public_url || doc.url || '');
    const cleanPubUrl = publicUrl.split('?')[0].toLowerCase();
    const isTextFile = /\.(txt|md|csv|json|js|py|css|log|xml)$/i.test(cleanPubUrl) || /\.(txt|md|csv|json)$/i.test((doc.filename||'').toLowerCase());
    
    let fileViewer = '';
    if(publicUrl) {
      if(isTextFile) {
        try {
          const res = await fetch(publicUrl);
          if(!res.ok) throw new Error('Fetch failed');
          const text = await res.text();
          fileViewer = `<div style="width:100%;height:54vh;border:1px solid var(--border);border-radius:12px;background:white;overflow:auto;padding:16px;white-space:pre-wrap;font-family:monospace;font-size:13px;color:#333;line-height:1.6;">${escapeHtml(text)}</div>`;
        } catch(e) {
          fileViewer = `<iframe src="${escapeHtml(publicUrl)}" style="width:100%;height:54vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
        }
      } else {
        fileViewer = `<iframe src="${escapeHtml(publicUrl)}" title="${escapeHtml(doc.filename || 'PDF')}" style="width:100%;height:54vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
      }
    } else {
      fileViewer = `<div style="padding:16px;border:1px dashed var(--border);border-radius:12px;background:var(--surface);color:var(--text-muted);">Nguồn này không có tệp gốc để mở trực tiếp. Bạn vẫn có thể đọc bản học liệu hoàn chỉnh do AI tổng hợp.</div>`;
    }
    // ── Phân loại rõ ràng theo item_type ─────────────────────────────────────
    const rawType = (item.item_type || doc.file_type || '').toLowerCase();
    const isVideo    = ['video', 'vid', 'mp4'].includes(rawType);
    const isSlide    = ['slide', 'sl', 'pptx', 'ppt'].includes(rawType);
    const isPdf      = ['pdf', 'document', 'doc'].includes(rawType) || rawType === '';
    const typeLabel  = isVideo ? '🎬 VIDEO BÀI GIẢNG'
                     : isSlide ? '📊 SLIDE BÀI GIẢNG'
                     : '📄 TÀI LIỆU';
    const typeBadgeColor = isVideo ? '#7c3aed' : isSlide ? '#0369a1' : '#0f766e';

    // ── Badge loại tài liệu ──────────────────────────────────────────────────
    const typeBadge = `<div style="display:inline-flex;align-items:center;gap:6px;
        padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;
        background:${typeBadgeColor}22;color:${typeBadgeColor};
        border:1px solid ${typeBadgeColor}44;margin-bottom:12px;">
        ${typeLabel}
      </div>`;

    // ── Viewer chính tuỳ theo loại ───────────────────────────────────────────
    let mainViewer = '';
    if (isVideo && publicUrl) {
      // VIDEO: phát ngay, không hiện nút tạo video
      mainViewer = `<video src="${escapeHtml(publicUrl)}" controls autoplay
          style="width:100%;max-height:65vh;border-radius:12px;background:#000;"></video>`;
    } else if (isSlide && publicUrl) {
      // SLIDE: nhúng iframe (PowerPoint Online hoặc PDF)
      const slideEmbed = /\.(pptx?|ppt)$/i.test(publicUrl)
        ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(publicUrl)}`
        : publicUrl;
      mainViewer = `<iframe src="${escapeHtml(slideEmbed)}"
          title="${escapeHtml(doc.filename || 'Slide')}"
          style="width:100%;height:62vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
    } else {
      // DOC / PDF: nhúng iframe xem tài liệu
      mainViewer = fileViewer
        ? `<div style="margin-bottom:0;">${fileViewer}</div>`
        : `<div style="padding:18px;border:1px solid var(--border);border-radius:12px;
              background:var(--surface);max-height:60vh;overflow:auto;">
              ${data.study_guide_html || '<p>Chưa có nội dung học nhanh.</p>'}
           </div>`;
    }

    // ── Nút tạo video: chỉ hiện với DOC/SL, ở cuối, nhỏ, không nổi bật ─────
    const makeVideoBtn = (!isVideo && docId) ? `
      <div style="margin-top:14px;padding:10px 14px;border:1px dashed var(--border);
          border-radius:10px;background:var(--surface);display:flex;
          align-items:center;gap:10px;flex-wrap:wrap;">
        <span style="font-size:12px;color:var(--text-muted);flex:1;">
          💡 Muốn học qua video? Hệ thống có thể tạo video bài giảng từ tài liệu này.
        </span>
        <button class="btn btn-secondary btn-sm"
          style="font-size:12px;padding:5px 12px;"
          onclick="generateRagVideo('${encodeURIComponent(docId)}',
            '${encodeURIComponent(item.title || doc.filename || 'Bài giảng')}',
            '${encodeURIComponent(typeLabel)}')">
          🎬 Tạo video bài giảng
        </button>
      </div>` : '';

    // ── Tóm tắt nội dung (chỉ với DOC, collapsible) ─────────────────────────
    const studyGuideSection = (!isVideo && !isSlide && data.study_guide_html) ? `
      <details style="margin-top:12px;padding:12px;border:1px solid var(--border);
          border-radius:12px;background:var(--surface);">
        <summary style="cursor:pointer;font-weight:700;color:var(--text-primary);font-size:13px;">
          📖 Xem tóm tắt nội dung AI
        </summary>
        <div style="margin-top:10px;" class="rag-study-guide">
          ${data.study_guide_html}
        </div>
      </details>` : '';

    const viewer = `
      <style>
        .rag-study-guide h2 { margin:0 0 10px; font-size:18px; color:var(--text-primary); }
        .rag-study-guide h3 { margin:18px 0 6px; font-size:14px; color:var(--accent); }
        .rag-study-guide p  { margin:0 0 10px; color:var(--text-secondary); line-height:1.65; white-space:pre-wrap; }
        .rag-study-guide ul, .rag-study-guide ol { margin:8px 0 14px 20px; color:var(--text-secondary); line-height:1.65; }
        .rag-study-guide section { padding-bottom:10px; border-bottom:1px solid rgba(148,163,184,.22); }
        .rag-study-guide section:last-child { border-bottom:0; }
        .rag-study-guide { max-width:900px; margin:0 auto; }
      
/* Robot Merging Effects */
.portal-bot.is-merging {
  transition: left 1.5s cubic-bezier(0.3, 0.1, 0.2, 1), top 1.5s cubic-bezier(0.3, 0.1, 0.2, 1), transform 1.5s cubic-bezier(0.3, 0.1, 0.2, 1), opacity 0.2s ease-out 0.5s !important;
  pointer-events: none !important;
}
.smoke-cloud {
  position: absolute;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  z-index: 10000;
  /* Mây khói bồng bềnh 3D */
  background: radial-gradient(circle at center, rgba(255,255,255,1) 10%, rgba(200,220,255,0.7) 40%, transparent 70%);
  box-shadow: 
    -20px -20px 40px rgba(255,255,255,0.9),
    30px -10px 50px rgba(220,240,255,0.8),
    10px 30px 40px rgba(255,255,255,0.9),
    -30px 20px 50px rgba(200,230,255,0.8);
  filter: blur(4px);
  /* Trọng tâm ở giữa */
  transform: translate(-50%, -50%) scale(0);
}
.smoke-cloud.explode {
  animation: smokeExplosion 0.8s ease-out forwards;
}
@keyframes smokeExplosion {
  0% { transform: translate(-50%, -50%) scale(0.2); opacity: 0.9; }
  40% { transform: translate(-50%, -50%) scale(1.6); opacity: 1; filter: blur(6px); }
  100% { transform: translate(-50%, -50%) scale(2.2); opacity: 0; filter: blur(12px); }
}
</style>

      ${typeBadge}
      ${mainViewer}
      ${studyGuideSection}
      ${makeVideoBtn}
    `;
    showLearningResourceModal(
      { ...item,
        title: item.title || doc.filename,
        skill_id: item.skill_id || doc.skill_id,
        related_clos: item.related_clos || [doc.skill_id].filter(Boolean)
      },
      publicUrl,
      viewer
    );
  } catch(e) {
    showLearningResourceModal(item, '', `
      <div style="padding:24px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
          <span style="font-size:32px;">⚠️</span>
          <div>
            <div style="font-weight:800;color:var(--text-primary);font-size:14px;">Không kết nối được tới máy chủ RAG</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">Kiểm tra xem backend quiz_api (port 8001) có đang chạy không.</div>
          </div>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px 14px;font-family:monospace;font-size:12px;color:var(--text-secondary);word-break:break-all;">
          ${escapeHtml(e.message || 'Lỗi không xác định')}
        </div>
        <div style="margin-top:14px;">
          <button class="btn btn-secondary btn-sm" onclick="document.getElementById('learningResourceModal')?.remove();">Đóng</button>
        </div>
      </div>
    `);
  }
}

async function generateRagVideo(docId, title, sourceTypeLabel) {
  docId = decodeURIComponent(docId);
  title = decodeURIComponent(title);
  sourceTypeLabel = sourceTypeLabel ? decodeURIComponent(sourceTypeLabel) : 'Tài liệu';
  const statusHtml = (msg, tone = 'var(--text-secondary)') =>
    `<div style="padding:32px;text-align:center;color:${tone};line-height:1.9;">${msg}</div>`;

  showLearningResourceModal(
    { title: `🎬 Video bài giảng: ${title}`, skill_id: `Đang dựng từ ${sourceTypeLabel}` },
    '',
    statusHtml('<strong>⏳ Đang tạo video bài giảng...</strong><br><span style="font-size:13px;">Gemini AI đang phân tích nội dung, tạo slide và lời thuyết minh.<br>Quá trình mất khoảng 1–3 phút.</span>')
  );
  try {
    const createRes = await fetch(`${QUIZ_API}/videos/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc_id: docId, max_scenes: 7 })
    });
    if(!createRes.ok) throw new Error((await createRes.text()) || 'Không thể tạo tác vụ video');
    const job = await createRes.json();
    let result = null;
    for(let attempt = 0; attempt < 90; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const pollRes = await fetch(`${QUIZ_API}/videos/${encodeURIComponent(job.job_id)}`);
      if(!pollRes.ok) throw new Error('Không đọc được trạng thái tạo video');
      const state = await pollRes.json();
      if(state.status === 'failed') throw new Error(state.error || 'Tạo video thất bại');
      if(state.status === 'completed') { result = state.result; break; }
      // Cập nhật tiến độ
      const pct = Math.min(95, Math.round(attempt / 90 * 100));
      const progEl = document.querySelector('#learningResourceModal [data-prog]');
      if(progEl) progEl.textContent = `${pct}%`;
    }
    if(!result?.video_url) throw new Error('Quá thời gian chờ tạo video (>3 phút)');
    const videoUrl = resolveQuizResourceUrl(result.video_url);

    // Danh sách chương với tiêu đề LLM thật sự
    const chapters = (result.scenes || []).map((scene, idx) => {
      const sceneType = scene.type === 'intro' ? '🎯 Giới thiệu'
                      : scene.type === 'outro' ? '✅ Tổng kết'
                      : `📌 Chương ${idx}`;
      return `<li style="margin-bottom:10px;">
        <strong>${escapeHtml(scene.title || sceneType)}</strong>
        <br><span style="color:var(--text-muted);font-size:12px;">
          ${escapeHtml((scene.bullets || []).slice(0,2).join(' · '))}
        </span>
      </li>`;
    }).join('');

    const videoViewer = `
      <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 12px;
          border-radius:20px;font-size:12px;font-weight:700;
          background:#7c3aed22;color:#7c3aed;border:1px solid #7c3aed44;margin-bottom:12px;">
        🎬 VIDEO BÀI GIẢNG — AI tạo từ ${escapeHtml(sourceTypeLabel)}
        ${result.llm_used ? ' · <span style="color:#16a34a;">✨ Gemini</span>' : ''}
      </div>
      <video src="${escapeHtml(videoUrl)}" controls autoplay
        style="width:100%;max-height:62vh;border-radius:12px;background:#000;"></video>
      <details style="margin-top:12px;padding:12px;border:1px solid var(--border);
          border-radius:12px;background:var(--surface);">
        <summary style="cursor:pointer;font-weight:700;color:var(--text-primary);font-size:13px;">
          📋 Các chương trong video (${(result.scenes||[]).length} chương)
        </summary>
        <ol style="margin:10px 0 0 18px;line-height:1.7;">${chapters}</ol>
      </details>`;

    showLearningResourceModal(
      { title: `🎬 ${title}`, skill_id: `${(result.scenes||[]).length} chương · AI bài giảng` },
      videoUrl,
      videoViewer
    );
  } catch(error) {
    showLearningResourceModal(
      { title: `🎬 Video: ${title}`, skill_id: 'Tạo video thất bại' },
      '',
      statusHtml(`<strong>❌ Tạo video chưa thành công.</strong><br>${escapeHtml(error.message || 'Lỗi không xác định')}`, '#b42318')
    );
  }
}

function showLearningResourceModal(item, url, viewerHtml) {
  const existing = document.getElementById('learningResourceModal');
  if(existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'learningResourceModal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:3000;display:flex;align-items:center;justify-content:center;padding:22px;';
  modal.innerHTML = `
    <div style="width:min(1120px,96vw);max-height:94vh;background:var(--surface);border:1px solid var(--border);border-radius:18px;box-shadow:0 24px 70px rgba(15,23,42,.28);display:flex;flex-direction:column;overflow:hidden;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 18px;border-bottom:1px solid var(--border);">
        <div style="min-width:0;">
          <div style="font-size:16px;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.title || 'Học liệu đề xuất')}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">${escapeHtml((Array.isArray(item.related_clos) ? item.related_clos.join(', ') : item.related_clos) || item.skill_id || 'Theo năng lực yếu')}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-shrink:0;">
          ${url ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(url)}" target="_blank" rel="noopener">Mở tab mới</a>` : ''}
          ${url ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(url)}" download>Tải xuống</a>` : ''}
          <button class="btn btn-secondary btn-sm" onclick="document.getElementById('learningResourceModal')?.remove()">Đóng</button>
        </div>
      </div>
      <div style="padding:16px;overflow:auto;background:var(--bg-primary);">
        ${viewerHtml}
      </div>
    </div>
  `;
  modal.addEventListener('click', (event) => {
    if(event.target === modal) modal.remove();
  });
  document.body.appendChild(modal);
}

async function explainIndividualRecommendation(itemId) {
  const sid = currentUser.student_id || 1001;
  let text = '';
  
  if(isApiOnline) {
    try {
      const res = await fetch(`${MAS_API}/students/${sid}/explain-recommendation?item_id=${itemId}`);
      if(res.ok) {
        const explain = await res.json();
        text = explain.summary + '\n\n' + explain.reasons.join('\n');
      }
    } catch(e) {}
  }
  
  if(!text) {
    text = `🤖 **Giải thích từ Tác nhân XAI (Explainable AI):**\n\nHệ thống đề xuất tài liệu này vì mức nắm vững Bayesian Knowledge Tracing của bạn ở LO2 hiện là 28%, ở ngưỡng rất nguy cơ (< 40%). Tài liệu dạng 'Slide' khớp 45% với Phong cách học tập Visual của bạn. Trọng số xếp hạng đạt 0.95.`;
  }
  
  alert(text);
}

// ═════════════════════════════════════════════════════════════
// SINH VIÊN: 5. EARLY WARNING & CHATBOT
// ═════════════════════════════════════════════════════════════
async function loadStudentAlertsAndChat() {
  const sid = currentUser.student_id || 1001;
  let riskObj = {
    risk_level: "MEDIUM",
    risk_score: 0.45,
    at_risk_skills: ["soa_LO2"],
    suggested_action: "🔴 NGUY CẤP: Hãy ôn tập ngay LO2."
  };
  
  if(isApiOnline) {
    try {
      const res = await fetch(`${MAS_API}/students/${sid}/risk`);
      if(res.ok) riskObj = await res.json();
    } catch(e) {}
  }
  
  // Update gauge values
  const container = document.getElementById('riskGaugeContainer');
  container.textContent = riskObj.risk_score;
  
  const badge = document.getElementById('riskLabelBadge');
  const levelClass = { HIGH: 'badge-danger', MEDIUM: 'badge-warning', LOW: 'badge-success' }[riskObj.risk_level] || 'badge-success';
  badge.textContent = `Nguy cơ: ${riskObj.risk_level}`;
  badge.className = `badge ${levelClass}`;
  
  // Set causes
  const causes = document.getElementById('riskCausesList');
  causes.innerHTML = '';
  if(riskObj.risk_score >= 0.7) {
    causes.innerHTML += `<div>• BKT Mastery thấp nghiêm trọng trên 2/4 LO.</div>`;
    causes.innerHTML += `<div>• Không nộp bài tập > 7 ngày.</div>`;
  } else if(riskObj.risk_score >= 0.4) {
    causes.innerHTML += `<div>• Kỹ năng LO2 (REST API) dưới 30% (mức báo động đỏ).</div>`;
    causes.innerHTML += `<div>• Có điểm số quiz dưới 5.0 gần đây.</div>`;
  } else {
    causes.innerHTML += `<div>• Không phát hiện yếu tố nguy cơ rớt môn.</div>`;
  }
  
  // Set suggestions
  const suggestions = document.getElementById('riskSuggestionsList');
  suggestions.innerHTML = '';
  if(riskObj.risk_score >= 0.4) {
    suggestions.innerHTML += `<div>• Nhấp vào 'Quiz AI Thích ứng' để ôn luyện lại LO2.</div>`;
    suggestions.innerHTML += `<div>• Tham khảo slide bài giảng gợi ý trong Dashboard.</div>`;
  } else {
    suggestions.innerHTML += `<div>• Tiếp tục hoàn thành tốt các bài học theo tiến trình.</div>`;
  }
}

// NOVA AI Assistant Chatbot
function getElementText(id) {
  return (document.getElementById(id)?.textContent || '').replace(/\s+/g, ' ').trim();
}

function buildChatAgentContext(question = '') {
  const courseCode = getActiveStudentCourse();
  const profile = STUDENT_PROGRESS_COURSES[courseCode] || STUDENT_PROGRESS_COURSES.SOA;
  const masteryEntries = Object.entries(profile.mastery || {});
  const weakest = [...masteryEntries].sort((a, b) => Number(a[1]) - Number(b[1]))[0] || ['', 0];
  const recommendations = (window.latestStudentRecommendations || []).slice(0, 5).map(item => ({
    item_id: item.item_id,
    title: item.title,
    skill_id: item.skill_id,
    score: item.score,
    why: item.why_recommended || item.reason || ''
  }));
  return {
    question,
    student_model: {
      student_id: currentUser?.student_id || 1001,
      name: currentUser?.name || '',
      course_code: courseCode,
      course_name: profile.name,
      mastery: Object.fromEntries(masteryEntries.map(([skill, value]) => [skill, Math.round(Number(value || 0) * 100)])),
      weakest_skill: weakest[0],
      weakest_mastery_pct: Math.round(Number(weakest[1] || 0) * 100)
    },
    monitoring: {
      risk_score: getElementText('riskGaugeContainer') || null,
      risk_level: getElementText('riskLabelBadge') || null,
      causes: getElementText('riskCausesList') ? getElementText('riskCausesList').split('•').map(s => s.trim()).filter(Boolean) : [],
      suggestions: getElementText('riskSuggestionsList') ? getElementText('riskSuggestionsList').split('•').map(s => s.trim()).filter(Boolean) : []
    },
    planning: {
      summary: getElementText('studentWeeklyPlanSummary'),
      focus_skill: weakest[0],
      next_step: getElementText('studentWeeklyPlan')
    },
    recommendations,
    rag: {
      has_real_sources: recommendations.some(r => String(r.item_id || '').startsWith('rag_') || r.title),
      top_titles: recommendations.map(r => r.title).filter(Boolean).slice(0, 3)
    }
  };
}

function buildAgentAwareFallbackReply(question) {
  const ctx = buildChatAgentContext(question);
  const weak = ctx.student_model.weakest_skill || 'kỹ năng yếu nhất';
  const mastery = ctx.student_model.weakest_mastery_pct;
  const recs = ctx.recommendations.map(r => r.title).filter(Boolean).slice(0, 3);
  return [
    `Mình trả lời theo dữ liệu hiện có từ các agent: Student Model đang báo ${weak} ở mức ${mastery}%.`,
    ctx.monitoring.risk_score ? `Monitoring Agent ghi nhận ${ctx.monitoring.risk_level || 'nguy cơ học tập'} với risk score ${ctx.monitoring.risk_score}.` : '',
    ctx.planning.summary ? `Planning Agent lập lộ trình: ${ctx.planning.summary}` : '',
    recs.length ? `Recommendation/RAG Agent gợi ý tài liệu: ${recs.join('; ')}.` : '',
    'Bạn nên học đúng kỹ năng đang yếu trước, sau đó làm quiz thích ứng để cập nhật lại BKT.'
  ].filter(Boolean).join('\n');
}

function normalizeChatIntentText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s?]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyChatIntent(message) {
  const normalized = normalizeChatIntentText(message);
  const compact = normalized.replace(/\s+/g, '');
  const greetingWords = ['hi', 'hello', 'hey', 'chao', 'xin chao', 'alo', 'good morning', 'good afternoon', 'good evening'];
  const thanksWords = ['cam on', 'thanks', 'thank you', 'ok', 'oke', 'vang'];
  const learningWords = [
    'hoc', 'bai', 'mon', 'khoa hoc', 'soa', 'rest', 'restful', 'soap', 'api',
    'clo', 'bkt', 'mastery', 'ky nang', 'nang luc', 'quiz', 'kiem tra',
    'lo trinh', 'tai lieu', 'rag', 'giai thich', 'so sanh', 'tom tat',
    'on tap', 'goi y', 'diem', 'nguy co', 'student model', 'planning',
    'monitoring', 'recommendation', 'html', 'css', 'javascript', 'database',
    'du an', 'uoc luong', 'quan ly'
  ];

  if(!normalized) return 'empty';
  if(greetingWords.some(word => normalized === word || compact === word.replace(/\s+/g, ''))) return 'greeting';
  if(thanksWords.some(word => normalized === word || compact === word.replace(/\s+/g, ''))) return 'thanks';
  if(learningWords.some(word => normalized.includes(word))) return 'learning';
  if(normalized.includes('?') && normalized.length > 8) return 'learning';
  return 'general';
}

function buildSmallTalkReply(intent) {
  if(intent === 'greeting') {
    return 'Chào bạn! Mình là trợ lý học tập TVU. Bạn muốn hỏi về môn học, tài liệu, lộ trình ôn tập, quiz hay mức mastery/BKT nào?';
  }
  if(intent === 'thanks') {
    return 'Không có gì nha. Khi cần giải thích bài học, tìm tài liệu RAG hoặc xem kỹ năng nào cần ôn trước, bạn cứ hỏi mình.';
  }
  return 'Mình cần bạn hỏi rõ hơn một chút về nội dung học tập nhé, ví dụ: "REST khác SOAP thế nào?", "Tôi yếu CLO nào?", hoặc "Gợi ý tài liệu ôn CLO3".';
}

async function askAgentAwareChat(question) {
  const sid = currentUser?.student_id || 1001;
  const courseCode = getActiveStudentCourse();
  const res = await fetch(`${MAS_API}/chat/${encodeURIComponent(Number(sid))}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: question,
      course_code: courseCode,
      top_k: 5,
      agent_context: buildChatAgentContext(question)
    })
  });
  if(!res.ok) throw new Error(`AI chat API lỗi ${res.status}`);
  const payload = await res.json();
  let answer = payload.reply || buildAgentAwareFallbackReply(question);
  // Nguồn đã dùng được loại bỏ khỏi giao diện UI theo yêu cầu
  return answer;
}

function buildLocalLearningCoachReply(question) {
  const intent = classifyChatIntent(question);
  if(intent !== 'learning') return buildSmallTalkReply(intent);
  const lower = question.toLowerCase();
  if(lower.includes('thiết kế web') || lower.includes('thiet ke web') || lower.includes('html') || lower.includes('css') || lower.includes('javascript')) {
    return [
      'Môn Thiết kế Web thường nên bổ sung theo 4 nhóm năng lực:',
      '',
      '1. Nền tảng giao diện: HTML semantic, CSS layout, Flexbox/Grid, responsive cho mobile.',
      '2. Tương tác phía client: JavaScript cơ bản, DOM, form validation, fetch API.',
      '3. Trải nghiệm người dùng: bố cục rõ, màu sắc nhất quán, accessibility, kiểm tra lỗi hiển thị.',
      '4. Sản phẩm thực hành: làm một trang/ứng dụng nhỏ có đăng nhập, danh sách dữ liệu, form thêm/sửa/xóa và deploy demo.',
      '',
      'Nếu bạn đang yếu phần nào, hãy gửi mình tên bài hoặc ảnh màn hình, mình sẽ chia lộ trình ôn theo từng bước.'
    ].join('\n');
  }
  if(lower.includes('soa')) {
    return 'SOA là kiến trúc hướng dịch vụ: hệ thống được tách thành các dịch vụ độc lập, giao tiếp qua chuẩn như HTTP/SOAP/REST, giúp tái sử dụng và tích hợp tốt hơn.';
  }
  if(lower.includes('rest') && lower.includes('soap')) {
    return 'REST nhẹ, thường dùng HTTP + JSON, phù hợp web/mobile hiện đại. SOAP chặt chẽ hơn, dùng XML và các chuẩn WS-*, phù hợp hệ thống enterprise cần hợp đồng giao tiếp rõ.';
  }
  return buildAgentAwareFallbackReply(question);
}

function formatCoachAnswer(payload, originalQuestion) {
  const data = payload?.data || payload || {};
  let answer = data.answer || data.response || data.message || buildLocalLearningCoachReply(originalQuestion);
  const followUps = data.follow_up_questions || data.followups || [];
  const resources = data.suggested_resources || data.resources || [];

  if(Array.isArray(resources) && resources.length) {
    answer += '\n\nTài liệu nên xem:';
    resources.slice(0, 3).forEach((res, idx) => {
      answer += `\n${idx + 1}. ${res.title || res.name || 'Học liệu đề xuất'}${res.type ? ` (${res.type})` : ''}`;
    });
  }
  if(Array.isArray(followUps) && followUps.length) {
    answer += '\n\nBạn có thể hỏi tiếp:';
    followUps.slice(0, 3).forEach((q, idx) => {
      answer += `\n${idx + 1}. ${q}`;
    });
  }
  return answer;
}


function initChatGreeting() {
  const studentName = currentUser?.name || currentUser?.FullName || 'Sinh viên';
  
  const nameEl = document.getElementById('greeting-student-name');
  if(nameEl) nameEl.textContent = 'Chào ' + studentName + ' 👋';
  
  const statusEl = document.getElementById('greeting-status-text');
  if(statusEl) statusEl.textContent = 'Trợ lý học tập TVU AI (RAG Active)';
  
  const tagsEl = document.getElementById('greeting-weak-skills');
  if(tagsEl) {
    // Attempt to get weakness from BKT if available, otherwise default
    tagsEl.innerHTML = '<span style="background:var(--danger-light);color:var(--danger);padding:2px 6px;border-radius:4px;font-size:11px;font-weight:600;">Ưu tiên: Ôn tập SOA</span>';
  }
  
  const initialGreeting = document.getElementById('chatInitialGreeting');
  if(initialGreeting) {
    initialGreeting.textContent = 'Chào ' + studentName + '! Mình là trợ lý học tập TVU. Bạn muốn hỏi về môn học, tài liệu, lộ trình ôn tập, quiz hay mức mastery/BKT nào?';
  }
}

async function sendChatMessage() {

  const input = document.getElementById('chatMessageInput');
  const txt = input.value.trim();
  if(!txt) return;
  const intent = classifyChatIntent(txt);
  
  input.value = '';
  const container = document.getElementById('chatbotMessagesContainer');
  
  // Append user bubble
  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble user';
  userBubble.textContent = txt;
  container.appendChild(userBubble);
  container.scrollTop = container.scrollHeight;

  if(intent !== 'learning') {
    const answer = buildSmallTalkReply(intent);
    const botBubble = document.createElement('div');
    botBubble.className = 'chat-bubble bot';
    botBubble.innerHTML = escapeHtml(answer).replace(/\n/g, '<br/>');
    container.appendChild(botBubble);
    // Update greeting banner name on greeting intent
    if(intent === 'greeting' && currentUser?.name) {
      document.getElementById('greeting-student-name').textContent = `Chào ${currentUser.name}! 👋`;
      document.getElementById('greeting-status-text').textContent = 'Sẵn sàng hỗ trợ học tập.';
    }
    container.scrollTop = container.scrollHeight;
    return;
  }
  
  const thinkingBubble = document.createElement('div');
  thinkingBubble.className = 'chat-bubble bot';
  thinkingBubble.id = 'chatBotThinking';
  thinkingBubble.textContent = '⏳ Trợ lý AI NOVA đang tra cứu cơ sở tri thức (RAG)...';
  container.appendChild(thinkingBubble);
  container.scrollTop = container.scrollHeight;

  let answer = '';
  let apiPayload = null;
  try {
    const sid = currentUser?.student_id || 1001;
    const courseCode = getActiveStudentCourse();
    const res = await fetch(`${MAS_API}/chat/${encodeURIComponent(Number(sid))}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: txt, course_code: courseCode, top_k: 5, agent_context: buildChatAgentContext(txt) })
    });
    if(res.ok) {
      apiPayload = await res.json();
      // Nguồn đã dùng UI removed
    } else {
      throw new Error(`AI chat API lỗi ${res.status}`);
    }
  } catch(e) {
    console.warn('AI chat API failed', e);
    answer = buildLocalLearningCoachReply(txt);
  }

  const thinking = document.getElementById('chatBotThinking');
  if(thinking) thinking.remove();
  
  const botBubble = document.createElement('div');
  botBubble.className = 'chat-bubble bot';
  botBubble.innerHTML = escapeHtml(answer).replace(/\n/g, '<br/>');
  container.appendChild(botBubble);

  // Handle proactive hint from API response
  if(apiPayload?.proactive_hint) {
    appendProactiveHint(apiPayload.proactive_hint);
  }

  // Load personalized greeting if student_id is known and not yet loaded
  if(apiPayload?.student_id && !greetingLoaded) {
    loadStudentGreeting(apiPayload.student_id);
    greetingLoaded = true;
  } else if(!greetingLoaded && currentUser?.student_id) {
    loadStudentGreeting(currentUser.student_id);
    greetingLoaded = true;
  }

  container.scrollTop = container.scrollHeight;
}

function appendProactiveHint(hint) {
  const container = document.getElementById('chatbotMessagesContainer');
  if(!container || !hint) return;
  const hintEl = document.createElement('div');
  hintEl.className = 'proactive-hint-card';
  hintEl.innerHTML = `<span class='hint-icon'>💡</span><span class='hint-text'>${escapeHtml(hint)}</span>`;
  container.appendChild(hintEl);
  container.scrollTop = container.scrollHeight;
}

async function loadStudentGreeting(studentId) {
  try {
    const nameEl = document.getElementById('greeting-student-name');
    const statusEl = document.getElementById('greeting-status-text');
    const tagsEl = document.getElementById('greeting-weak-skills');
    if(!nameEl) return;

    // Try fetching student profile from API
    const resp = await fetch(`${MAS_API}/students/${encodeURIComponent(studentId)}`);
    if(resp.ok) {
      const student = await resp.json();
      const name = student.name || student.full_name || currentUser?.name || 'bạn';
      nameEl.textContent = `Chào ${name}! 👋`;
      statusEl.textContent = student.risk_level
        ? `Mức rủi ro: ${student.risk_level} • Sẵn sàng hỗ trợ`
        : 'Sẵn sàng hỗ trợ học tập của bạn.';
      // Render weak skill tags
      if(tagsEl) {
        tagsEl.innerHTML = '';
        const weakSkills = student.weak_skills || student.at_risk_skills || [];
        weakSkills.slice(0, 4).forEach(skill => {
          const tag = document.createElement('span');
          tag.className = 'skill-tag weak';
          tag.textContent = skill;
          tagsEl.appendChild(tag);
        });
        if(student.course_code || student.course_name) {
          const courseTag = document.createElement('span');
          courseTag.className = 'skill-tag course';
          courseTag.textContent = student.course_name || student.course_code;
          tagsEl.appendChild(courseTag);
        }
      }
    } else {
      // Fallback: use data already in currentUser / STUDENT_PROGRESS_COURSES
      const name = currentUser?.name || 'bạn';
      nameEl.textContent = `Chào ${name}! 👋`;
      const courseCode = getActiveStudentCourse();
      const profile = STUDENT_PROGRESS_COURSES[courseCode] || {};
      statusEl.textContent = `Môn học: ${profile.name || courseCode} • Sẵn sàng hỗ trợ.`;
      if(tagsEl && profile.mastery) {
        tagsEl.innerHTML = '';
        const sorted = Object.entries(profile.mastery).sort((a, b) => Number(a[1]) - Number(b[1])).slice(0, 3);
        sorted.forEach(([skill]) => {
          const tag = document.createElement('span');
          tag.className = 'skill-tag weak';
          tag.textContent = skill;
          tagsEl.appendChild(tag);
        });
      }
    }
  } catch(e) {
    console.warn('Greeting load failed', e);
    const nameEl = document.getElementById('greeting-student-name');
    if(nameEl) nameEl.textContent = `Chào ${currentUser?.name || 'bạn'}! 👋`;
    const statusEl = document.getElementById('greeting-status-text');
    if(statusEl) statusEl.textContent = 'Sẵn sàng hỗ trợ học tập.';
  }
}
// GIẢNG VIÊN: 9. LECTURER DASHBOARD & CHART DRAWING
// ═════════════════════════════════════════════════════════════
async function fetchTeacherClassDataset(courseId = 'QLDA_CNTT') {
  if(teacherClassDataset && teacherClassDataset.course_id === courseId) return teacherClassDataset;

  const listRes = await fetch(`${MAS_API}/moodle/students?course_id=${encodeURIComponent(courseId)}`);
  if(!listRes.ok) throw new Error(`Cannot load class students ${listRes.status}`);
  const list = await listRes.json();
  const students = (list.students || []).slice(0, 100);
  const classCount = new Set(students.map(s => s.ClassID || s.class_id).filter(Boolean)).size || 1;

  const dashboards = await Promise.all(students.map(async student => {
    const studentId = student.UserID || student.StudentID;
    if(!studentId) return { student, dashboard: null };
    try {
      const res = await fetch(`${MAS_API}/moodle/students/${studentId}/competency-dashboard?course_id=${encodeURIComponent(courseId)}`);
      if(!res.ok) throw new Error(`No dashboard for ${studentId}`);
      const dashboard = await res.json();
      return { student, dashboard };
    } catch(e) {
      return { student, dashboard: null };
    }
  }));

  const valid = dashboards.filter(item => item.dashboard);
  const cloMap = new Map();
  valid.forEach(({ dashboard }) => {
    (dashboard.radar || []).forEach(row => {
      const prev = cloMap.get(row.clo_id) || { clo_id: row.clo_id, clo_name: row.clo_name, total: 0, count: 0, class_percent: row.class_percent || 0 };
      prev.total += Number(row.student_percent || 0);
      prev.count += 1;
      prev.class_percent = Number(row.class_percent || prev.class_percent || 0);
      cloMap.set(row.clo_id, prev);
    });
  });

  const cloStats = Array.from(cloMap.values()).map(row => ({
    clo_id: row.clo_id,
    clo_name: row.clo_name,
    avg_percent: row.count ? Math.round((row.total / row.count) * 10) / 10 : 0,
    class_percent: row.class_percent,
  })).sort((a, b) => a.clo_id.localeCompare(b.clo_id));

  const studentRows = valid.map(({ student, dashboard }) => {
    const percent = Number(dashboard.summary?.percent || 0);
    const weak = dashboard.needs_improvement || [];
    return {
      student_id: String(student.UserID || student.StudentID || dashboard.student?.student_id),
      name: dashboard.student?.name || student.FullName || student.StudentID,
      email: student.Email || '',
      class_id: dashboard.student?.class_id || student.ClassID || '',
      percent,
      score_10: dashboard.summary?.score_10 || 0,
      total_questions: dashboard.summary?.total_questions || 0,
      correct_questions: dashboard.summary?.correct_questions || 0,
      weak_count: weak.length,
      risk_level: weak.length >= 3 || percent < 50 ? 'HIGH' : weak.length >= 1 || percent < 65 ? 'MEDIUM' : 'LOW',
      dashboard,
    };
  }).sort((a, b) => b.weak_count - a.weak_count || a.percent - b.percent);

  teacherClassDataset = {
    course_id: courseId,
    students: studentRows,
    cloStats,
    class_count: classCount,
    total_students: students.length,
    valid_students: valid.length,
    avg_percent: studentRows.length ? Math.round((studentRows.reduce((sum, s) => sum + s.percent, 0) / studentRows.length) * 10) / 10 : 0,
    high_risk: studentRows.filter(s => s.risk_level === 'HIGH').length,
  };
  teacherStudentCache = studentRows;
  return teacherClassDataset;
}

async function loadTeacherDashboardData() {
  drawTeacherLineChart([]);
  drawTeacherBktDistChart([]);
  drawTeacherStudentSkillChart(null);
  try {
    const courseId = currentUser?.allowed_courses?.[0] || 'QLDA_CNTT';
    const dataset = await fetchTeacherClassDataset(courseId);
    updateTeacherClassSelect(dataset);
    renderTeacherDashboardForSelectedClass();
  } catch(e) {
    console.warn('Teacher dashboard data unavailable', e);
    drawTeacherLineChart([]);
    drawTeacherBktDistChart([]);
    drawTeacherStudentSkillChart(null);
  }
}

function updateTeacherClassSelect(dataset) {
  const select = document.getElementById('teacherClassSelect');
  if(!select) return;
  const current = select.value || 'all';
  const allowedClasses = new Set(currentUser?.allowed_classes || []);
  const classIds = Array.from(new Set((dataset?.students || []).map(s => s.class_id).filter(Boolean)))
    .filter(classId => !allowedClasses.size || allowedClasses.has(classId))
    .sort();
  const options = [
    { value: 'all', label: `Tất cả lớp (${classIds.length || 1} lớp)` },
    ...classIds.map(classId => {
      const count = dataset.students.filter(s => s.class_id === classId).length;
      return { value: classId, label: `${classId} - ${count} sinh viên` };
    })
  ];
  select.innerHTML = options.map(opt => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`).join('');
  select.value = options.some(opt => opt.value === current) ? current : 'all';
}

function getSelectedTeacherClassId() {
  return document.getElementById('teacherClassSelect')?.value || 'all';
}

function buildTeacherScopedDataset(dataset, classId = 'all') {
  if(!dataset) return null;
  const allowedClasses = new Set(currentUser?.allowed_classes || []);
  const permittedStudents = allowedClasses.size
    ? dataset.students.filter(s => allowedClasses.has(s.class_id))
    : dataset.students;
  const students = classId === 'all'
    ? permittedStudents
    : permittedStudents.filter(s => s.class_id === classId);

  const cloMap = new Map();
  students.forEach(student => {
    (student.dashboard?.radar || []).forEach(row => {
      const prev = cloMap.get(row.clo_id) || { clo_id: row.clo_id, clo_name: row.clo_name, total: 0, count: 0, class_percent: 0 };
      prev.total += Number(row.student_percent || 0);
      prev.count += 1;
      cloMap.set(row.clo_id, prev);
    });
  });

  const cloStats = Array.from(cloMap.values()).map(row => ({
    clo_id: row.clo_id,
    clo_name: row.clo_name,
    avg_percent: row.count ? Math.round((row.total / row.count) * 10) / 10 : 0,
    class_percent: row.count ? Math.round((row.total / row.count) * 10) / 10 : 0,
  })).sort((a, b) => a.clo_id.localeCompare(b.clo_id));

  const classIds = new Set(students.map(s => s.class_id).filter(Boolean));
  return {
    ...dataset,
    selected_class_id: classId,
    students,
    cloStats,
    class_count: classId === 'all' ? (classIds.size || 1) : 1,
    total_students: students.length,
    valid_students: students.length,
    avg_percent: students.length ? Math.round((students.reduce((sum, s) => sum + Number(s.percent || 0), 0) / students.length) * 10) / 10 : 0,
    high_risk: students.filter(s => s.risk_level === 'HIGH').length,
  };
}

function renderTeacherDashboardForSelectedClass() {
  const scoped = buildTeacherScopedDataset(teacherClassDataset, getSelectedTeacherClassId());
  const summary = document.getElementById('teacherClassFilterSummary');
  if(summary && scoped) {
    const label = scoped.selected_class_id === 'all' ? 'tất cả lớp phụ trách' : `lớp ${scoped.selected_class_id}`;
    summary.textContent = `Đang xem ${label}: ${scoped.total_students} sinh viên, trung bình ${scoped.avg_percent || 0}%, nguy cơ cao ${scoped.high_risk}.`;
  }
  updateTeacherStatCards(scoped || { class_count: 0, total_students: 0, avg_percent: 0, high_risk: 0 });
  teacherStudentCache = scoped?.students || [];
  drawTeacherLineChart(scoped?.cloStats || []);
  drawTeacherBktDistChart(scoped?.students || []);
  drawTeacherStudentSkillChart(scoped);
}

function updateTeacherStatCards(dataset) {
  const cards = document.querySelectorAll('#dashboard-teacher .stat-card .stat-value');
  if(cards[0]) cards[0].textContent = String(dataset.class_count || 0);
  if(cards[1]) cards[1].textContent = String(dataset.total_students || 0);
  if(cards[2]) cards[2].textContent = `${dataset.avg_percent || 0}%`;
  if(cards[3]) cards[3].textContent = String(dataset.high_risk || 0);
}

function prepareCanvas(canvas, preferredWidth = null, preferredHeight = 240) {
  const parentRect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : null;
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const availableWidth = parentRect?.width || rect.width || canvas.clientWidth || canvas.width || 360;
  const width = Math.max(Math.min(preferredWidth || availableWidth, availableWidth), 220);
  const height = Math.max(preferredHeight || rect.height || canvas.clientHeight || canvas.height || 240, 180);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

function drawTeacherLineChart(cloStats = []) {
  const canvas = document.getElementById('classAnalyticsCanvas');
  if(!canvas) return;
  const { ctx, width, height } = prepareCanvas(canvas, null, 240);
  const styles = getComputedStyle(document.documentElement);
  const textMuted = styles.getPropertyValue('--text-muted').trim() || '#64748b';
  const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#0f172a';
  
  const padding = 35;
  const w = width - 2 * padding;
  const h = height - 2 * padding;
  const data = cloStats.length ? cloStats : [];
  
  ctx.font = '12px Outfit, sans-serif';
  ctx.fillStyle = textPrimary;
  ctx.fillText('Tỷ lệ thành thạo trung bình theo CLO (%)', padding, 18);

  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.stroke();

  if(!data.length) {
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'center';
    ctx.font = '13px Outfit, sans-serif';
    ctx.fillText('Đang tải dữ liệu BKT từ Moodle...', width / 2, height / 2);
    return;
  }

  const gap = 14;
  const barW = Math.max(22, (w - gap * (data.length - 1)) / data.length);
  data.forEach((row, i) => {
    const pct = Number(row.avg_percent || 0);
    const x = padding + i * (barW + gap);
    const barH = (pct / 100) * h;
    const y = height - padding - barH;
    const color = pct >= 70 ? '#059669' : pct >= 50 ? '#f59e0b' : '#e11d48';
    ctx.fillStyle = color;
    ctx.fillRect(x, y, barW, barH);
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'center';
    ctx.font = '11px Outfit, sans-serif';
    ctx.fillText(row.clo_id, x + barW / 2, height - padding + 16);
    ctx.fillStyle = textPrimary;
    ctx.font = 'bold 11px Outfit, sans-serif';
    ctx.fillText(`${Math.round(pct)}%`, x + barW / 2, y - 8);
  });
}

function drawTeacherBktDistChart(students = []) {
  const canvas = document.getElementById('classBktDistributionCanvas');
  if(!canvas) return;
  const { ctx, width, height } = prepareCanvas(canvas, 240, 240);
  const styles = getComputedStyle(document.documentElement);
  const surface = styles.getPropertyValue('--surface').trim() || '#ffffff';
  const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#0f172a';
  const textMuted = styles.getPropertyValue('--text-muted').trim() || '#64748b';
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) * 0.33;
  const low = students.filter(s => s.risk_level === 'LOW').length;
  const medium = students.filter(s => s.risk_level === 'MEDIUM').length;
  const high = students.filter(s => s.risk_level === 'HIGH').length;
  const total = Math.max(students.length, 1);
  const angles = [low / total, medium / total, high / total].map(v => v * 2 * Math.PI);
  const colors = ['#059669', '#f59e0b', '#e11d48'];
  
  let currentAngle = -Math.PI / 2;
  angles.forEach((angle, i) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, currentAngle, currentAngle + angle);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    currentAngle += angle;
  });
  
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, 2*Math.PI);
  ctx.fillStyle = surface;
  ctx.fill();

  ctx.fillStyle = textPrimary;
  ctx.font = 'bold 13px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thành thạo BKT', cx, cy - 4);
  ctx.fillStyle = textMuted;
  ctx.font = '11px Outfit, sans-serif';
  ctx.fillText(`${students.length || 0} sinh viên`, cx, cy + 14);
  ctx.textAlign = 'left';
  [['Tốt', low, colors[0]], ['Cần theo dõi', medium, colors[1]], ['Nguy cơ', high, colors[2]]].forEach((item, idx) => {
    const y = height - 46 + idx * 15;
    ctx.fillStyle = item[2];
    ctx.fillRect(12, y - 8, 10, 10);
    ctx.fillStyle = textMuted;
    ctx.fillText(`${item[0]}: ${item[1]}`, 28, y);
  });
}

function updateTeacherSkillSelect(cloStats = []) {
  const select = document.getElementById('teacherSkillBarSelect');
  if(!select) return;
  const current = select.value || 'overall';
  const options = [
    { value: 'overall', label: 'Tổng hợp' },
    ...cloStats.map(row => ({
      value: row.clo_id,
      label: `${row.clo_id} - ${row.clo_name || 'Kỹ năng'}`
    }))
  ];
  select.innerHTML = options.map(opt => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`).join('');
  select.value = options.some(opt => opt.value === current) ? current : 'overall';
}

function drawTeacherStudentSkillChart(dataset) {
  const canvas = document.getElementById('teacherStudentSkillCanvas');
  if(!canvas) return;

  const students = dataset?.students || [];
  updateTeacherSkillSelect(dataset?.cloStats || []);

  const select = document.getElementById('teacherSkillBarSelect');
  const selectedClo = select?.value || 'overall';
  const selectedStat = (dataset?.cloStats || []).find(row => row.clo_id === selectedClo);
  const rows = students.map(student => {
    const radarRow = (student.dashboard?.radar || []).find(row => row.clo_id === selectedClo);
    const value = selectedClo === 'overall'
      ? Number(student.percent || 0)
      : Number(radarRow?.student_percent || 0);
    return {
      student_id: student.student_id,
      name: student.name || student.student_id,
      class_id: student.class_id || '',
      value: Math.max(0, Math.min(100, value)),
      risk_level: student.risk_level || 'LOW',
    };
  });

  const styles = getComputedStyle(document.documentElement);
  const textMuted = styles.getPropertyValue('--text-muted').trim() || '#64748b';
  const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#0f172a';
  const dpr = window.devicePixelRatio || 1;
  const viewportSafeWidth = Math.max(320, window.innerWidth - 280);
  const visibleWidth = Math.min(canvas.parentElement?.clientWidth || viewportSafeWidth, viewportSafeWidth);
  const chartWidth = Math.max(visibleWidth, rows.length * 42 + 120, 720);
  const chartHeight = 320;
  canvas.style.width = `${chartWidth}px`;
  canvas.style.height = `${chartHeight}px`;
  canvas.width = Math.round(chartWidth * dpr);
  canvas.height = Math.round(chartHeight * dpr);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, chartWidth, chartHeight);

  const summary = document.getElementById('teacherStudentSkillSummary');
  const avgValue = selectedClo === 'overall'
    ? Number(dataset?.avg_percent || 0)
    : Number(selectedStat?.avg_percent || 0);
  if(summary) {
    const title = selectedClo === 'overall' ? 'Tổng hợp lớp' : `${selectedClo} - ${selectedStat?.clo_name || 'Kỹ năng'}`;
    summary.innerHTML = `
      <span><i class="student-skill-chart-dot" style="background:#059669;"></i>Đạt tốt ≥ 70%</span>
      <span><i class="student-skill-chart-dot" style="background:#f59e0b;"></i>Cần theo dõi 50-69%</span>
      <span><i class="student-skill-chart-dot" style="background:#e11d48;"></i>Nguy cơ &lt; 50%</span>
      <span>${escapeHtml(title)}: trung bình ${Math.round(avgValue)}%</span>
    `;
  }

  const pad = { top: 34, right: 24, bottom: 78, left: 48 };
  const clotW = chartWidth - pad.left - pad.right;
  const clotH = chartHeight - pad.top - pad.bottom;

  ctx.fillStyle = textPrimary;
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px Outfit, sans-serif';
  ctx.fillText(selectedClo === 'overall' ? 'Tỷ lệ hoàn thành tổng hợp theo sinh viên (%)' : `Mức thành thạo ${selectedClo} theo từng sinh viên (%)`, pad.left, 18);

  if(!rows.length) {
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'center';
    ctx.font = '13px Outfit, sans-serif';
    ctx.fillText('Đang tải dữ liệu sinh viên...', chartWidth / 2, chartHeight / 2);
    return;
  }

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.10)';
  ctx.fillStyle = textMuted;
  ctx.font = '10px Outfit, sans-serif';
  ctx.textAlign = 'right';
  [0, 25, 50, 75, 100].forEach(tick => {
    const y = pad.top + clotH - (tick / 100) * clotH;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(chartWidth - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${tick}%`, pad.left - 8, y + 3);
  });

  const avgY = pad.top + clotH - (avgValue / 100) * clotH;
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
  ctx.beginPath();
  ctx.moveTo(pad.left, avgY);
  ctx.lineTo(chartWidth - pad.right, avgY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#0284c7';
  ctx.textAlign = 'right';
  ctx.font = 'bold 10px Outfit, sans-serif';
  ctx.fillText(`TB ${Math.round(avgValue)}%`, chartWidth - pad.right, Math.max(avgY - 6, pad.top + 10));

  const gap = 9;
  const barW = Math.max(18, Math.min(32, (clotW - gap * (rows.length - 1)) / rows.length));
  rows.forEach((row, i) => {
    const x = pad.left + i * (barW + gap);
    const barH = (row.value / 100) * clotH;
    const y = pad.top + clotH - barH;
    const color = row.value >= 70 ? '#059669' : row.value >= 50 ? '#f59e0b' : '#e11d48';
    const radius = Math.min(5, barW / 3);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [radius, radius, 2, 2]);
    ctx.fill();

    if(barW >= 20 || rows.length <= 45) {
      ctx.fillStyle = textPrimary;
      ctx.textAlign = 'center';
      ctx.font = 'bold 9.5px Outfit, sans-serif';
      ctx.fillText(`${Math.round(row.value)}%`, x + barW / 2, Math.max(y - 6, pad.top + 10));
    }

    ctx.save();
    ctx.translate(x + barW / 2, chartHeight - pad.bottom + 16);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'right';
    ctx.font = '10px Outfit, sans-serif';
    ctx.fillText(row.student_id || row.name, 0, 0);
    ctx.restore();
  });

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, pad.top + clotH);
  ctx.lineTo(chartWidth - pad.right, pad.top + clotH);
  ctx.stroke();
}

// ═════════════════════════════════════════════════════════════
// GIẢNG VIÊN: 11. STUDENT ANALYTICS & STUDENT LIST
// ═════════════════════════════════════════════════════════════
async function loadTeacherStudentsManager() {
  const container = document.getElementById('teacherStudentsListContainer');
  container.innerHTML = '<div class="text-muted">Đang tải danh sách sinh viên từ Moodle...</div>';
  try {
    const dataset = await fetchTeacherClassDataset('QLDA_CNTT');
    const scoped = buildTeacherScopedDataset(dataset, getSelectedTeacherClassId());
    teacherStudentCache = scoped?.students || [];
    renderTeacherStudentList(teacherStudentCache);
    if(teacherStudentCache[0]) selectStudentAsTeacher(teacherStudentCache[0].student_id);
  } catch(e) {
    console.warn('Teacher student list unavailable', e);
    renderTeacherStudentList([]);
  }
}

function renderTeacherStudentList(students) {
  const container = document.getElementById('teacherStudentsListContainer');
  container.innerHTML = '';
  if(!students.length) {
    container.innerHTML = '<div class="empty text-muted">Chưa tải được dữ liệu sinh viên thật.</div>';
    return;
  }
  students.forEach(s => {
    const riskClass = { HIGH: 'badge-danger', MEDIUM: 'badge-warning', LOW: 'badge-success' }[s.risk_level] || 'badge-success';
    container.innerHTML += `
      <div class="list-item" style="cursor:pointer;" onclick="selectStudentAsTeacher('${escapeHtml(s.student_id)}')">
        <div style="flex:1;">
          <div style="font-weight:700; font-size:13.5px;">${escapeHtml(s.name)}</div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(s.student_id)} · ${escapeHtml(s.class_id || '')} · ${s.correct_questions}/${s.total_questions} câu đúng</div>
        </div>
        <span class="badge ${riskClass}">${s.risk_level}</span>
      </div>
    `;
  });
}

async function selectStudentAsTeacher(studentId) {
  const container = document.getElementById('teacherStudentAnalyticsContainer');
  container.innerHTML = '<div class="empty text-muted">Đang tải radar kỹ năng sinh viên...</div>';
  let s = teacherStudentCache.find(item => String(item.student_id) === String(studentId));
  if(!s) {
    try {
      const res = await fetch(`${MAS_API}/moodle/students/${studentId}/competency-dashboard?course_id=QLDA_CNTT`);
      if(res.ok) {
        const dashboard = await res.json();
        s = {
          student_id: String(studentId),
          name: dashboard.student?.name || studentId,
          email: '',
          class_id: dashboard.student?.class_id || '',
          percent: dashboard.summary?.percent || 0,
          score_10: dashboard.summary?.score_10 || 0,
          total_questions: dashboard.summary?.total_questions || 0,
          correct_questions: dashboard.summary?.correct_questions || 0,
          risk_level: (dashboard.needs_improvement || []).length >= 3 ? 'HIGH' : 'MEDIUM',
          dashboard,
        };
      }
    } catch(e) {}
  }
  if(!s || !s.dashboard) {
    container.innerHTML = '<div class="empty text-muted">Không có dữ liệu BKT cho sinh viên này.</div>';
    return;
  }
  const radarRows = (s.dashboard.radar || []).map(row => ({
    skill_id: row.clo_id,
    skill_name: row.clo_name,
    mastery: Number(row.student_percent || 0) / 100,
    class_mastery: Number(row.class_percent || 0) / 100,
  }));
  
  const bktRows = radarRows.map(({ skill_id, skill_name, mastery }) => {
    const val = mastery;
    const color = val >= 0.7 ? 'var(--success)' : val >= 0.4 ? 'var(--warning)' : 'var(--danger)';
    return `
      <div style="margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
          <span>${escapeHtml(skill_id)}: <strong>${escapeHtml(skill_name)}</strong></span>
          <span style="color:${color}; font-weight:700;">${(val*100).toFixed(0)}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${val*100}%; background:${color};"></div></div>
      </div>
    `;
  }).join('');
  
  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--divider); padding-bottom:14px; margin-bottom:16px;">
      <div>
        <h2 style="font-size:18px; font-weight:800; color:var(--text-primary);">👤 ${escapeHtml(s.name)} (MSSV: ${escapeHtml(s.student_id)})</h2>
        <p style="font-size:12.5px; color:var(--text-muted);">Lớp: <strong>${escapeHtml(s.class_id || '--')}</strong> · Điểm: <strong>${s.score_10}/10</strong> · Đúng: <strong>${s.correct_questions}/${s.total_questions}</strong></p>
      </div>
      <span class="badge ${s.risk_level === 'HIGH' ? 'badge-danger' : s.risk_level === 'MEDIUM' ? 'badge-warning' : 'badge-success'}">Mức nguy cơ: ${s.risk_level}</span>
    </div>
    
    <div style="font-weight:700; font-size:13px; color:var(--accent); text-transform:uppercase; margin-bottom:12px;">🎯 Radar kỹ năng từng sinh viên:</div>
    <div id="teacherStudentRadar" style="min-height:280px;display:flex;align-items:center;justify-content:center;margin-bottom:18px;"></div>

    <div style="font-weight:700; font-size:13px; color:var(--accent); text-transform:uppercase; margin-bottom:12px;">📊 Bayesian Knowledge Mastery (BKT):</div>
    <div style="margin-bottom:20px;">${bktRows}</div>
    
    <div style="font-weight:700; font-size:13px; color:var(--accent); text-transform:uppercase; margin-bottom:12px;">🎥 Heatmap Hoạt động Bài giảng (Video dwell-time):</div>
    <div class="heatmap" style="margin-bottom:20px;">
      ${Array.from({length: 24}).map((_, i) => {
        const val = i === 4 || i === 8 || i === 12 || i === 16 ? 80 : i === 15 || i === 20 ? 40 : 10;
        const color = val === 80 ? '#e11d48' : val === 40 ? '#f59e0b' : 'rgba(255,255,255,0.04)';
        return `<div class="heatmap-cell" style="background:${color};" data-tip="Phút ${i+1}: dwell-time ${val}s"></div>`;
      }).join('')}
    </div>
    
    <div style="display:flex; gap:12px;">
      <button class="btn btn-primary btn-sm" onclick="alert('Đã gửi thông báo giao bài tập trực tiếp đến tài khoản sinh viên!')">✉ Gửi bài tập cá nhân</button>
      <button class="btn btn-secondary btn-sm" onclick="switchPage('intervention')">💉 Trung tâm can thiệp</button>
    </div>
  `;
  renderTeacherStudentRadar(radarRows);
}

function filterStudentsAsTeacher() {
  const q = document.getElementById('teacherStudentSearchInput').value.toLowerCase();
  const filtered = (teacherStudentCache || []).filter(s =>
    String(s.name || '').toLowerCase().includes(q) ||
    String(s.email || '').toLowerCase().includes(q) ||
    String(s.student_id || '').toLowerCase().includes(q)
  );
  renderTeacherStudentList(filtered);
}

function renderTeacherStudentRadar(rows) {
  const el = document.getElementById('teacherStudentRadar');
  if(!el) return;
  if(!rows.length) {
    el.innerHTML = '<div class="empty text-muted">Không có dữ liệu radar.</div>';
    return;
  }
  const width = 420;
  const height = 280;
  const cx = width / 2;
  const cy = 138;
  const radius = 92;
  const labels = rows.map(r => r.skill_id);
  const personal = rows.map(r => Math.round(r.mastery * 100));
  const classAvg = rows.map(r => Math.round((r.class_mastery || 0) * 100));
  const count = rows.length;
  const point = (value, index) => {
    const angle = (Math.PI * 2 * index / count) - Math.PI / 2;
    const r = radius * (value / 100);
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };
  const polygon = values => values.map((value, index) => point(value, index).join(',')).join(' ');
  const axis = labels.map((label, index) => {
    const [x, y] = point(100, index);
    const lx = cx + Math.cos((Math.PI * 2 * index / count) - Math.PI / 2) * (radius + 28);
    const ly = cy + Math.sin((Math.PI * 2 * index / count) - Math.PI / 2) * (radius + 24);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(15,23,42,.12)"/><text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" font-weight="800" fill="#64748b">${escapeHtml(label)}</text>`;
  }).join('');
  const rings = [25, 50, 75, 100].map(level => {
    const pts = labels.map((_, index) => point(level, index).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="rgba(15,23,42,.10)"/>`;
  }).join('');
  const dots = personal.map((value, index) => {
    const [x, y] = point(value, index);
    return `<circle cx="${x}" cy="${y}" r="4" fill="#0052a3" stroke="#fff" stroke-width="2"/>`;
  }).join('');
  el.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%;max-width:520px;height:auto;display:block;">
      ${rings}
      ${axis}
      <polygon points="${polygon(classAvg)}" fill="rgba(14,165,233,.08)" stroke="#0ea5e9" stroke-width="2"/>
      <polygon points="${polygon(personal)}" fill="rgba(255,184,0,.28)" stroke="#f59e0b" stroke-width="3"/>
      ${dots}
      <text x="16" y="24" fill="#0ea5e9" font-size="12" font-weight="800">Lớp</text>
      <text x="68" y="24" fill="#f59e0b" font-size="12" font-weight="800">Sinh viên</text>
    </svg>
  `;
}

// ═════════════════════════════════════════════════════════════
// GIẢNG VIÊN: 10. COURSE & DATA MANAGEMENTS
// ═════════════════════════════════════════════════════════════
function loadTeacherContentManagement() {
  // Populate course selects
  const courseSel = document.getElementById('teacherDocCourseSelect');
  courseSel.innerHTML = '';
  const allowedCourses = new Set(currentUser?.allowed_courses || []);
  const courses = Object.values(dbMock.courses).filter(c => currentRole === 'admin' || !allowedCourses.size || allowedCourses.has(c.code));
  courses.forEach(c => {
    courseSel.innerHTML += `<option value="${c.code}">${c.code} • ${c.name}</option>`;
  });
  if (!courseSel.options.length) {
    Object.values(dbMock.courses).forEach(c => {
      courseSel.innerHTML += `<option value="${c.code}">${c.code} • ${c.name}</option>`;
    });
  }

  const syncSelectedCourse = () => {
    selectedCourse = (courseSel.value || 'SOA').toLowerCase();
    updateTeacherSkillOptions(courseSel.value || 'SOA');
    const urlSubjectInput = document.getElementById('teacherUrlSubjectInput');
    const course = Object.values(dbMock.courses).find(item => item.code === String(courseSel.value || '').toUpperCase());
    if (urlSubjectInput) urlSubjectInput.value = course?.code || (courseSel.value || 'SOA').toUpperCase();
    refreshTeacherContentLibrary();
  };

  if (!courseSel.dataset.bound) {
    courseSel.addEventListener('change', syncSelectedCourse);
    courseSel.dataset.bound = '1';
  }

  if (!courseSel.value && courseSel.options.length) {
    courseSel.value = courseSel.options[0].value;
  }

  syncSelectedCourse();
  
  renderTeacherUrlsTable();
}

function updateTeacherSkillOptions(courseCode) {
  const docSelect = document.getElementById('teacherDocSkillSelect');
  const urlSelect = document.getElementById('teacherUrlSkillSelect');
  const course = Object.values(dbMock.courses).find(item => item.code === String(courseCode).toUpperCase());
  const names = {
    CLO1: 'Lập kế hoạch dự án', CLO2: 'Quản lý phạm vi và rủi ro', CLO3: 'Ước lượng thời gian và chi phí', CLO4: 'Theo dõi tiến độ',
    soa_LO1: 'Service Basics', soa_LO2: 'REST API', soa_LO3: 'SOAP Services', soa_LO4: 'Microservices',
    dbs_LO1: 'Mô hình dữ liệu', dbs_LO2: 'SQL', dbs_LO3: 'Tối ưu truy vấn', dbs_LO4: 'Giao dịch và phục hồi',
    web_LO1: 'HTML ngữ nghĩa', web_LO2: 'CSS responsive', web_LO3: 'JavaScript DOM', web_LO4: 'Khả năng truy cập'
  };
  const skills = course?.target_skills || [];
  const docOptions = [
    `<option value="__auto__" selected>AI tự phân tích LO từ tài liệu</option>`,
    ...skills.map(skill => `<option value="${escapeHtml(skill)}">${escapeHtml(skill)} – ${escapeHtml(names[skill] || skill)}</option>`)
  ].join('');
  const urlOptions = [
    `<option value="__auto__" selected>AI tự phân tích LO khi crawl</option>`,
    ...skills.map(skill => `<option value="${escapeHtml(skill)}">${escapeHtml(skill)} – ${escapeHtml(names[skill] || skill)}</option>`)
  ].join('');
  if(docSelect) docSelect.innerHTML = docOptions;
  if(urlSelect) urlSelect.innerHTML = urlOptions;
}

// Admin: load quiz jobs
async function loadAdminQuizJobs() {
  const tbody = document.getElementById('adminQuizJobsTBody');
  tbody.innerHTML = `<tr><td colspan="7">⏳ Đang tải...</td></tr>`;
  try {
    const res = await fetch(`${QUIZ_API}/quiz/jobs`);
    if(!res.ok) throw new Error('Failed');
    const rows = await res.json();
    if(!rows || rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7">Không có job nào</td></tr>`;
      return;
    }
    tbody.innerHTML = '';
    rows.forEach(r => {
      tbody.innerHTML += `
        <tr>
          <td style="font-family:monospace; font-size:12px;">${r.job_id}</td>
          <td>${r.student_id || ''}</td>
          <td>${r.course_code || ''}</td>
          <td><span class="badge ${r.status === 'completed' ? 'badge-success' : r.status === 'failed' ? 'badge-danger' : 'badge-warning'}">${r.status}</span></td>
          <td>${r.created_at || ''}</td>
          <td>${r.updated_at || ''}</td>
          <td><button class="btn btn-secondary btn-sm" onclick="viewAdminQuizJob('${r.job_id}')">Xem</button></td>
        </tr>
      `;
    });
  } catch(e) {
    tbody.innerHTML = `<tr><td colspan="7">Lỗi khi tải job: ${e.message}</td></tr>`;
  }
}

async function viewAdminQuizJob(jobId) {
  try {
    const res = await fetch(`${QUIZ_API}/quiz/${jobId}`);
    if(!res.ok) throw new Error('Không tìm thấy job');
    const job = await res.json();
    alert(JSON.stringify(job, null, 2));
  } catch(e) {
    alert('Xem job thất bại: ' + e.message);
  }
}

async function refreshTeacherContentLibrary() {
  const courseCode = document.getElementById('teacherDocCourseSelect')?.value || 'SOA';
  const normalizedCourse = courseCode.toUpperCase();
  const alertEl = document.getElementById('teacherDocAlert');
  if (alertEl) {
    alertEl.className = 'alert alert-info';
    alertEl.textContent = `⏳ Đang tải tài liệu của môn ${normalizedCourse}...`;
    alertEl.classList.remove('hidden');
  }

  let docs = [];
  try {
    if (isApiOnline) {
      const res = await fetch(`${QUIZ_API}/documents`);
      if (res.ok) {
        const allDocs = await res.json();
        docs = allDocs.filter(doc => String(doc.subject || doc.course_code || '').toUpperCase() === normalizedCourse);
      }
    }
  } catch (e) {
    console.warn('Failed to load course documents from API', e);
  }

  if (!docs.length) {
    docs = dbMock.docs.filter(doc => !doc.course_code || String(doc.course_code).toUpperCase() === normalizedCourse);
  }

  teacherContentCache.docs = docs.map(doc => ({
    ...doc,
    course_code: doc.course_code || normalizedCourse,
    doc_id: doc.doc_id || doc.id || `${normalizedCourse}_${doc.filename || Date.now()}`,
  }));
  renderTeacherDocsTable();

  if (alertEl) {
    alertEl.className = 'alert alert-success';
    alertEl.textContent = `✓ Đã tải ${teacherContentCache.docs.length} tài liệu cho môn ${normalizedCourse}.`;
  }
}

function renderTeacherDocsTable() {
  const tbody = document.getElementById('teacherDocsListTableBody');
  tbody.innerHTML = '';
  const docs = teacherContentCache.docs || [];

  if (!docs.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; color:var(--text-muted); padding:20px;">
          Chưa có tài liệu nào cho môn đang chọn.
        </td>
      </tr>
    `;
    return;
  }

  docs.forEach(doc => {
    const cloIds = doc.clo_ids || doc.skill_ids || [doc.skill_id].filter(Boolean);
    const docTitle = doc.title || doc.filename || doc.name || doc.doc_id || 'Tai lieu chua dat ten';
    doc.title = docTitle;
    const cloBadges = cloIds.length
      ? cloIds.map(clo => `<span class="badge badge-info" style="margin:2px;">${escapeHtml(clo)}</span>`).join('')
      : `<span class="badge badge-warning">Chưa phân loại</span>`;
    tbody.innerHTML += `
      <tr>
        <td style="font-weight:600;">📄 ${doc.title}</td>
        <td>${cloBadges}</td>
        <td>${doc.type || 'file'}</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="downloadTeacherDoc('${doc.url || '#'}')">Tải xuống</button>
          <button class="btn btn-danger btn-sm" onclick="deleteDocAsTeacher('${doc.doc_id}')">Xóa</button>
        </td>
      </tr>
    `;
  });
}

function renderTeacherUrlsTable() {
  const tbody = document.getElementById('teacherUrlsListTableBody');
  tbody.innerHTML = '';
  dbMock.urls.forEach(url => {
    const isCrawled = url.status === 'crawled';
    const skillLabel = url.skill_id === '__auto__' ? 'AI tự phân tích' : url.skill_id;
    tbody.innerHTML += `
      <tr>
        <td style="font-weight:600;"><a href="${url.url}" target="_blank">🌐 ${url.title}</a></td>
        <td><span class="badge ${isCrawled ? 'badge-success' : 'badge-warning'}">${url.status}</span></td>
        <td><span class="badge badge-info">${escapeHtml(skillLabel || '')}</span></td>
        <td>
          <button class="btn btn-primary btn-sm" ${isCrawled ? 'disabled' : ''} onclick="crawlUrlAsTeacher('${url.src_id}')">${isCrawled ? 'Crawl OK' : 'Crawl'}</button>
          <button class="btn btn-danger btn-sm" onclick="deleteUrlAsTeacher('${url.src_id}')">Xóa</button>
        </td>
      </tr>
    `;
  });
}

async function uploadDocAsTeacher() {
  const courseSel = document.getElementById('teacherDocCourseSelect');
  const courseCode = (courseSel?.value || 'SOA').toUpperCase();
  const title = document.getElementById('teacherDocTitleInput').value.trim();
  const file = document.getElementById('teacherDocFileInput');
  const skill = document.getElementById('teacherDocSkillSelect').value || '__auto__';
  const type = document.getElementById('teacherDocTypeSelect').value;
  
  if(!title || !file.files.length) {
    alert('Vui lòng điền tiêu đề bài học và chọn file để đăng tải!'); return;
  }
  
  const alertEl = document.getElementById('teacherDocAlert');
  alertEl.className = 'alert alert-info';
  alertEl.textContent = `⏳ Đang upload tài liệu cho môn ${courseCode} & nạp vào RAG...`;
  alertEl.classList.remove('hidden');
  
  const form = new FormData();
  form.append('file', file.files[0]);
  form.append('title', title);
  form.append('doc_type', type);
  form.append('uploaded_by', currentUser?.username || currentUser?.email || currentUser?.name || 'gv001');
  // include metadata expected by backend
  form.append('skill_id', skill);
  form.append('subject', courseCode);
  
  try {
    let uploadedDoc = null;
    if(isApiOnline) {
      const res = await fetch(`${QUIZ_API}/documents/upload`, {
        method: 'POST',
        body: form
      });
      if (!res.ok) {
        const errText = await res.text();
        let errMessage = errText || 'Upload failed';
        try {
          const errJson = JSON.parse(errText);
          errMessage = errJson.detail || errJson.message || errMessage;
        } catch (_) {}
        throw new Error(errMessage);
      }
      uploadedDoc = await res.json();
    }
    
    if(!uploadedDoc) {
      await new Promise(r => setTimeout(r, 1200));
      uploadedDoc = {
        doc_id: `doc_${Date.now()}`,
        title: title,
        filename: file.files[0].name,
        type: type,
        skill_id: skill === '__auto__'
          ? (document.getElementById('teacherDocSkillSelect')?.options?.[1]?.value || courseCode)
          : skill,
        added_at: new Date().toISOString(),
        url: '#',
        course_code: courseCode
      };
    }
    
    teacherContentCache.docs = [uploadedDoc, ...teacherContentCache.docs.filter(doc => (doc.doc_id || '') !== (uploadedDoc.doc_id || ''))];
    dbMock.docs.unshift(uploadedDoc);
    
    const detectedClos = uploadedDoc?.clo_ids || uploadedDoc?.skill_ids || [];
    const detectedSkill = detectedClos.length
      ? detectedClos.join(', ')
      : (uploadedDoc?.skill_id && uploadedDoc.skill_id !== '__auto__' ? uploadedDoc.skill_id : '');
    const confidence = uploadedDoc?.auto_skill?.confidence ? ` (${Math.round(uploadedDoc.auto_skill.confidence * 100)}%)` : '';
    const detectedText = uploadedDoc?.skill_auto_detected && detectedSkill
      ? ` AI đã chia ${uploadedDoc?.total_chunks || 0} đoạn theo ${detectedClos.length || 1} CLO: ${detectedSkill}${confidence}.`
      : '';
    alertEl.className = 'alert alert-success';
    alertEl.textContent = `✓ Upload thành công cho môn ${courseCode} & đã kích hoạt RAG.${detectedText}`;
    document.getElementById('teacherDocTitleInput').value = '';
    file.value = null;
    
    renderTeacherDocsTable();
  } catch(e) {
    alertEl.className = 'alert alert-danger';
    alertEl.textContent = `❌ Lỗi đăng tải tài liệu: ${e.message || 'không xác định'}`;
  }
}

function downloadTeacherDoc(url) {
  if (!url || url === '#') {
    toast('Tài liệu chưa có link tải trực tiếp.', 'info');
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function addUrlSourceAsTeacher() {
  const title = document.getElementById('teacherUrlTitleInput').value.trim();
  const url = document.getElementById('teacherUrlInput').value.trim();
  const skill = document.getElementById('teacherUrlSkillSelect').value;
  const subject = document.getElementById('teacherUrlSubjectInput')?.value?.trim() || (document.getElementById('teacherDocCourseSelect')?.value || 'SOA').toUpperCase();
  
  if(!title || !url) {
    alert('Vui lòng điền đủ tiêu đề và liên kết Web URL!'); return;
  }
  
  const alertEl = document.getElementById('teacherUrlAlert');
  alertEl.className = 'alert alert-info';
  alertEl.textContent = '⏳ Đang lưu trữ và gửi lệnh Crawl tri thức...';
  alertEl.classList.remove('hidden');
  
  try {
    let srcId = `url_${Date.now()}`;
    if(isApiOnline) {
      const res = await fetch(`${QUIZ_API}/sources/url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url, title: title, skill_id: skill, subject: subject })
      });
      if(res.ok) {
        const body = await res.json();
        srcId = body.src_id;
      }
    }
    
    // Append to mock
    dbMock.urls.push({
      src_id: srcId,
      title: title,
      url: url,
      skill_id: skill,
      subject: subject,
      status: "added",
      added_at: new Date().toISOString()
    });
    
    alertEl.className = 'alert alert-success';
    alertEl.textContent = '✓ Lưu liên kết thành công! Hãy nhấn "Crawl" để tải dữ liệu.';
    document.getElementById('teacherUrlTitleInput').value = '';
    document.getElementById('teacherUrlInput').value = '';
    
    renderTeacherUrlsTable();
  } catch(e) {
    alertEl.className = 'alert alert-danger';
    alertEl.textContent = '❌ Lỗi thêm nguồn URL!';
  }
}

async function crawlUrlAsTeacher(srcId) {
  toast('⏳ AI đang thu thập và trích xuất thông tin...', 'info');
  try {
    let crawlResult = null;
    if(isApiOnline) {
      const res = await fetch(`${QUIZ_API}/sources/${srcId}/crawl`, { method: 'POST' });
      if (res.ok) crawlResult = await res.json();
    } else {
      await new Promise(r => setTimeout(r, 1000));
    }
    
    // Update status in mock
    const u = dbMock.urls.find(u => u.src_id === srcId);
    if(u) {
      u.status = 'crawled';
      if (crawlResult?.skill_id) u.skill_id = crawlResult.skill_id;
    }
    
    const detected = crawlResult?.skill_auto_detected && crawlResult?.skill_id
      ? ` AI đã gán ${crawlResult.skill_id}.`
      : '';
    toast(`✓ Thu thập dữ liệu Web & Đồng bộ RAG hoàn tất!${detected}`, 'ok');
    renderTeacherUrlsTable();
  } catch(e) {
    toast('❌ Lỗi Crawler URL!', 'err');
  }
}

function deleteDocAsTeacher(id) {
  dbMock.docs = dbMock.docs.filter(d => d.doc_id !== id);
  teacherContentCache.docs = teacherContentCache.docs.filter(d => (d.doc_id || d.id) !== id);
  renderTeacherDocsTable();
}

function deleteUrlAsTeacher(id) {
  dbMock.urls = dbMock.urls.filter(u => u.src_id !== id);
  renderTeacherUrlsTable();
}

// ═════════════════════════════════════════════════════════════
// GIẢNG VIÊN: 12. AT-RISK STUDENTS & ALERT RISK SCORE
// ═════════════════════════════════════════════════════════════
async function loadTeacherMonitoringGrid() {
  const tbody = document.getElementById('teacherAtRiskStudentsTableBody');
  tbody.innerHTML = '';
  
  let list = Object.values(dbMock.students);
  if(isApiOnline) {
    try {
      const res = await fetch(`${MAS_API}/monitoring/dashboard`);
      if(res.ok) {
        const dash = await res.json();
        // sync from API
        dash.high_risk_students.forEach(hrs => {
          const m = dbMock.students[hrs.student_id];
          if(m) {
            m.risk_level = hrs.risk_level;
            m.avg_grade = hrs.avg_grade;
            m.no_submission_days = hrs.no_submission_days;
          }
        });
      }
    } catch(e) {}
  }
  
  list.forEach(s => {
    const riskClass = { HIGH: 'badge-danger', MEDIUM: 'badge-warning', LOW: 'badge-success' }[s.risk_level] || 'badge-success';
    const atRisk = Object.entries(s.skill_mastery).filter(([k,v]) => v < 0.4).map(([k,v]) => k).join(', ');
    
    tbody.innerHTML += `
      <tr>
        <td><strong>${s.student_id}</strong></td>
        <td>${s.name}</td>
        <td><strong style="color:white;">${s.avg_grade.toFixed(1)}</strong></td>
        <td><strong style="color:var(--accent);">${s.risk_score}</strong></td>
        <td><span class="badge ${riskClass}">${s.risk_level}</span></td>
        <td style="color:var(--danger); font-weight:600;">${atRisk || 'None'}</td>
        <td>
          <button class="btn btn-primary btn-sm" onclick="switchPage('intervention')">Can thiệp</button>
        </td>
      </tr>
    `;
  });
}

async function triggerMonitoringCheck() {
  toast('⏳ Monitoring Agent đang quét toàn bộ học bạ số của lớp...', 'info');
  try {
    if(isApiOnline) {
      await fetch(`${MAS_API}/monitoring/check`, { method: 'POST' });
    } else {
      await new Promise(r => setTimeout(r, 1200));
    }
    toast('✓ Đã cập nhật chỉ số Risk Score & phân bố nguy cơ của lớp!', 'ok');
    loadTeacherMonitoringGrid();
  } catch(e) {
    toast('❌ Quét thất bại!', 'err');
  }
}

// ═════════════════════════════════════════════════════════════
// GIẢNG VIÊN: 13 & 14. INTERVENTION CENTER & REC REVIEW
// ═════════════════════════════════════════════════════════════
function loadTeacherInterventionWorkspace() {
  renderTeacherInterventions();
  renderTeacherRecommendationReview();
}

function renderTeacherInterventions() {
  const container = document.getElementById('teacherInterventionListContainer');
  container.innerHTML = '';
  
  dbMock.interventions.forEach((int, i) => {
    const badgeClass = int.urgency === 'HIGH' || int.urgency === 'CRITICAL' ? 'badge-danger' : 'badge-warning';
    container.innerHTML += `
      <div class="card" style="margin-bottom:12px; border-left: 4px solid ${int.urgency === 'CRITICAL' ? 'var(--danger)' : 'var(--warning)'};">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="font-weight:800; font-size:14.5px;">MSSV ${int.student_id} – ${int.student_name}</h3>
          <span class="badge ${badgeClass}">${int.urgency}</span>
        </div>
        <p style="font-size:13px; line-height:1.6; color:var(--text-secondary); margin-bottom:12px;"><strong>Vấn đề phát hiện:</strong> ${int.problem}</p>
        <div style="background:var(--bg-secondary); padding:10px 14px; border-radius:10px; font-size:12.5px; margin-bottom:14px;">
          <strong style="color:var(--accent);">💉 Hành động can thiệp đề xuất:</strong>
          <div style="margin-top:6px; font-weight:700;">${int.title}</div>
          <div style="color:var(--text-muted); font-size:12px; margin-top:2px;">${int.description}</div>
          <div style="margin-top:8px; font-weight:600; font-size:12px;">Các bước:</div>
          <ul style="padding-left:16px; margin-top:4px;">
            ${int.specific_steps.map(s => `<li>${s}</li>`).join('')}
          </ul>
        </div>
        <div style="display:flex; gap:10px; justify-content:flex-end;">
          <button class="btn btn-secondary btn-sm" onclick="editInterventionAction(${i})">Sửa các bước</button>
          <button class="btn btn-primary btn-sm" onclick="approveInterventionAction(${i})">✓ Phê duyệt Can thiệp</button>
        </div>
      </div>
    `;
  });
}

function approveInterventionAction(idx) {
  const int = dbMock.interventions[idx];
  toast(`✓ Đã duyệt và gửi cảnh báo can thiệp đến ${int.student_name}!`, 'ok');
  
  // Add warning to student alert list simulation
  dbMock.students[int.student_id].risk_level = 'LOW'; // Intervention active reduces risk
  dbMock.interventions.splice(idx, 1);
  
  renderTeacherInterventions();
}

function editInterventionAction(idx) {
  const steps = prompt("Chỉnh sửa các bước can thiệp (phân cách bằng dấu phẩy):", dbMock.interventions[idx].specific_steps.join(', '));
  if(steps) {
    dbMock.interventions[idx].specific_steps = steps.split(',').map(s => s.trim());
    renderTeacherInterventions();
  }
}

function renderTeacherRecommendationReview() {
  const container = document.getElementById('teacherRecommendationReviewContainer');
  container.innerHTML = '';
  
  // Show active recommendation logs generated for student 1001
  const recs = dbMock.recommendations[1001] || [];
  if(recs.length === 0) {
    container.innerHTML = '<div class="empty text-muted">Không còn danh sách gợi ý chờ duyệt.</div>';
    return;
  }
  
  recs.forEach((r, idx) => {
    container.innerHTML += `
      <div class="list-item" style="display:flex; flex-direction:column; align-items:stretch; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <strong style="font-size:13.5px; color:white;">Gợi ý: ${r.title}</strong>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">Dành cho: Nguyễn Văn A (1001) · LO: ${r.skill_id}</div>
          </div>
          <span class="badge badge-info">${r.bloom_level}</span>
        </div>
        <div style="font-size:12.5px; font-style:italic; color:var(--text-muted); background:var(--bg-tertiary); padding:10px; border-radius:8px;">
          "Lý do AI: ${r.reason}"
        </div>
        <div style="display:flex; gap:10px; justify-content:flex-end;">
          <button class="btn btn-secondary btn-sm" onclick="editRecommendationReason(${idx})">Sửa lý do</button>
          <button class="btn btn-primary btn-sm" onclick="approveSingleRecommendation(${idx})">✓ Duyệt gửi</button>
          <button class="btn btn-danger btn-sm" onclick="rejectSingleRecommendation(${idx})">Từ chối</button>
        </div>
      </div>
    `;
  });
}

function approveSingleRecommendation(idx) {
  toast('✓ Gợi ý đề xuất học liệu đã được duyệt gửi đến sinh viên!', 'ok');
}

function rejectSingleRecommendation(idx) {
  dbMock.recommendations[1001].splice(idx, 1);
  renderTeacherRecommendationReview();
  toast('✗ Gợi ý đã bị từ chối và loại bỏ.', 'warn');
}

function editRecommendationReason(idx) {
  const reason = prompt("Chỉnh sửa lý do đề xuất sư phạm:", dbMock.recommendations[1001][idx].reason);
  if(reason) {
    dbMock.recommendations[1001][idx].reason = reason;
    renderTeacherRecommendationReview();
  }
}

// ═════════════════════════════════════════════════════════════
// QUẢN TRỊ VIÊN: 15. ADMIN DASHBOARD & SYSTEM MONITORING
// ═════════════════════════════════════════════════════════════
let adminResourceLogs = Array.from({length: 20}, () => 10 + Math.random()*20);

function loadAdminDashboardData() {
  const teacherNames = new Set(Object.values(dbMock.courses).map(c => c.teacher).filter(Boolean));
  const studentsCount = Object.keys(dbMock.students).length;
  const teachersCount = teacherNames.size || 1;
  const coursesCount = Object.values(dbMock.courses).length;

  const studentsEl = document.getElementById('adminStatStudents');
  const teachersEl = document.getElementById('adminStatTeachers');
  const coursesEl = document.getElementById('adminStatCourses');
  const uptimeEl = document.getElementById('adminStatUptime');

  if (studentsEl) studentsEl.textContent = studentsCount.toString();
  if (teachersEl) teachersEl.textContent = teachersCount.toString();
  if (coursesEl) coursesEl.textContent = coursesCount.toString();
  if (uptimeEl) uptimeEl.textContent = isApiOnline ? '99.9%' : '99.4%';

  drawSystemResourceChart();
}

function drawSystemResourceChart() {
  const canvas = document.getElementById('adminSystemResourceCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const w = canvas.width;
  const h = canvas.height;
  
  ctx.beginPath();
  adminResourceLogs.forEach((val, i) => {
    const x = (i / (adminResourceLogs.length - 1)) * w;
    const y = h - (val / 100) * h;
    if(i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = 'var(--accent)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  
  // Fill under line
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fillStyle = 'rgba(255, 184, 0, 0.05)';
  ctx.fill();
}

// Simulating live system changes
setInterval(() => {
  if(currentUser && currentUser.role === 'admin' && document.getElementById('adminCpuVal')) {
    const cpu = Math.floor(8 + Math.random() * 20);
    const ram = Math.floor(32 + Math.random() * 5);
    const latency = Math.floor(40 + Math.random() * 15);
    
    document.getElementById('adminCpuVal').textContent = `${cpu}%`;
    document.getElementById('adminCpuProgress').style.width = `${cpu}%`;
    
    document.getElementById('adminRamVal').textContent = `${ram}%`;
    document.getElementById('adminRamProgress').style.width = `${ram}%`;
    
    document.getElementById('adminLatencyVal').textContent = `${latency}ms`;
    document.getElementById('adminLatencyProgress').style.width = `${latency / 2}%`;
    
    adminResourceLogs.shift();
    adminResourceLogs.push(cpu);
    drawSystemResourceChart();
  }
}, 3000);

// ═════════════════════════════════════════════════════════════
// QUẢN TRỊ VIÊN: 16. USER ACCOUNT MANAGER
// ═════════════════════════════════════════════════════════════
function loadAdminAccountsGrid() {
  const tbody = document.getElementById('adminAccountsTableBody');
  tbody.innerHTML = '';
  
  // Render students
  Object.values(dbMock.students).forEach(s => {
    tbody.innerHTML += `
      <tr>
        <td><strong>sv_${s.student_id}</strong></td>
        <td>${s.name}</td>
        <td>${s.email}</td>
        <td><span class="badge badge-info">Student</span></td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteUserAsAdmin('sv_${s.student_id}')">Xóa</button></td>
      </tr>
    `;
  });
  
  // Add a teacher
  tbody.innerHTML += `
    <tr>
      <td><strong>gv001</strong></td>
      <td>TS. Lê Văn X</td>
      <td>gv001@tvu.edu.vn</td>
      <td><span class="badge badge-success">Teacher</span></td>
      <td><button class="btn btn-danger btn-sm" disabled>System</button></td>
    </tr>
    <tr>
      <td><strong>gv002</strong></td>
      <td>TS. Nguyễn Thị Y</td>
      <td>gv002@tvu.edu.vn</td>
      <td><span class="badge badge-success">Teacher</span></td>
      <td><button class="btn btn-danger btn-sm" disabled>System</button></td>
    </tr>
    <tr><td><strong>gv003</strong></td><td>ThS. Trần Minh K</td><td>gv003@tvu.edu.vn</td><td><span class="badge badge-success">Teacher</span></td><td><button class="btn btn-danger btn-sm" disabled>System</button></td></tr>
    <tr><td><strong>gv004</strong></td><td>ThS. Phạm Thu H</td><td>gv004@tvu.edu.vn</td><td><span class="badge badge-success">Teacher</span></td><td><button class="btn btn-danger btn-sm" disabled>System</button></td></tr>
    <tr><td><strong>gv005</strong></td><td>ThS. Võ Thị M</td><td>gv005@tvu.edu.vn</td><td><span class="badge badge-success">Teacher</span></td><td><button class="btn btn-danger btn-sm" disabled>System</button></td></tr>
  `;
}

function addUserAccountAsAdmin() {
  const username = document.getElementById('adminNewUsername').value.trim();
  const name = document.getElementById('adminNewName').value.trim();
  const email = document.getElementById('adminNewEmail').value.trim();
  const role = document.getElementById('adminNewRole').value;
  
  if(!username || !name || !email) {
    alert('Vui lòng nhập đủ thông tin tài khoản!'); return;
  }
  
  if(role === 'student') {
    const newId = 1000 + Object.keys(dbMock.students).length + 1;
    dbMock.students[newId] = {
      student_id: newId,
      name: name,
      email: email,
      skill_mastery: { "soa_LO1": 0.5, "soa_LO2": 0.5, "soa_LO3": 0.5, "soa_LO4": 0.5 },
      avg_grade: 5.0,
      total_submissions: 0,
      no_submission_days: 0,
      risk_level: "LOW",
      risk_score: 0.15
    };
  }
  
  toast(`✓ Thêm tài khoản [${username}] thành công!`, 'ok');
  document.getElementById('adminNewUsername').value = '';
  document.getElementById('adminNewName').value = '';
  document.getElementById('adminNewEmail').value = '';
  
  loadAdminAccountsGrid();
}

function deleteUserAsAdmin(username) {
  const parts = username.split('_');
  if(parts[0] === 'sv') {
    const id = parseInt(parts[1]);
    delete dbMock.students[id];
    loadAdminAccountsGrid();
    toast('✓ Đã xóa tài khoản sinh viên thành công!', 'ok');
  }
}

// ═════════════════════════════════════════════════════════════
// QUẢN TRỊ VIÊN: 17. LMS DATA CENTER & AUGMENTATION
// ═════════════════════════════════════════════════════════════
function loadAdminLmsDataCenter() {
  // Sync status
}

function syncMoodleLmsAsAdmin() {
  toast('⏳ Đang liên kết Moodle API và tải gói tin cậy...', 'info');
  setTimeout(() => {
    document.getElementById('adminDataSyncStatusMessage').innerHTML = `
      ✓ <strong>Tình trạng đồng bộ:</strong> Đồng bộ hoàn tất với Moodle LMS lúc <strong>${new Date().toLocaleTimeString('vi-VN')}</strong>. Đã nạp 22 Click-Stream Events và 2 bài thi mới.
    `;
    toast('✓ Đồng bộ dữ liệu LMS thành công!', 'ok');
  }, 1500);
}

function runDataAugmentationAsAdmin() {
  toast('⚡ Đang khởi tạo Generator & Thuật toán sinh học sinh ảo...', 'info');
  setTimeout(() => {
    // Inject 5 more simulated students
    for(let i=1; i<=15; i++) {
      const mockId = 1005 + i;
      dbMock.students[mockId] = {
        student_id: mockId,
        name: `Học sinh giả lập ${i}`,
        email: `sim.${mockId}@tvu.edu.vn`,
        skill_mastery: { "soa_LO1": Math.random(), "soa_LO2": Math.random(), "soa_LO3": Math.random(), "soa_LO4": Math.random() },
        avg_grade: 4.0 + Math.random()*5,
        total_submissions: Math.floor(Math.random()*12),
        no_submission_days: Math.floor(Math.random()*6),
        risk_level: Math.random() > 0.6 ? "MEDIUM" : "LOW",
        risk_score: parseFloat(Math.random().toFixed(2))
      };
    }
    
    // Update stats
    document.getElementById('stat-students').textContent = Object.keys(dbMock.students).length;
    
    toast('✓ Data Augmentation hoàn tất! Đã sinh 15 học viên mẫu cực nhanh!', 'ok');
  }, 1800);
}

// ═════════════════════════════════════════════════════════════
// QUẢN TRỊ VIÊN: 18. ORCHESTRATOR LIVE LOGS TERMINAL
// ═════════════════════════════════════════════════════════════
let adminLogsInterval = null;

function clearAdminLogsTerminal() {
  document.getElementById('adminLogsTerminal').innerHTML = '';
}

function startAdminLogsTerminalSimulation() {
  clearInterval(adminLogsInterval);
  const terminal = document.getElementById('adminLogsTerminal');
  terminal.innerHTML = '<div class="console-row"><span class="console-time">[10:00:00]</span> <span class="console-tag info">INFO</span> <span class="console-msg">System started. Multi-Agent platform active.</span></div>';
  
  const tags = ['info', 'warn', 'err', 'debug'];
  const logsList = [
    "StudentModel Agent estimated mastery for sv001: LO2 is 0.28.",
    "MessageBus dispatched topic 'agent.recommendation' correlationId: 88aa-f1",
    "Recommendation Agent matched 'soa_slide_lo2' using Collaborative Filtering.",
    "Orchestrator runs BDI cycle: perceive -> reason -> act.",
    "Critic Agent triggered overloaded workload check: confidence level 0.94.",
    "Monitoring Agent flagged student 1003 with critical risk level.",
    "Intervention Agent created ACADEMIC_SUPPORT strategy for student 1001.",
    "Web Crawler crawled 'https://github.com/microsoft/api-guidelines' successfully."
  ];
  
  adminLogsInterval = setInterval(() => {
    if(currentUser && currentUser.role === 'admin') {
      const time = new Date().toTimeString().split(' ')[0];
      const tag = tags[Math.floor(Math.random() * tags.length)];
      const msg = logsList[Math.floor(Math.random() * logsList.length)];
      
      terminal.innerHTML += `
        <div class="console-row">
          <span class="console-time">[${time}]</span>
          <span class="console-tag ${tag}">${tag.toUpperCase()}</span>
          <span class="console-msg">${msg}</span>
        </div>
      `;
      terminal.scrollTop = terminal.scrollHeight;
    }
  }, 3200);
}

// ═════════════════════════════════════════════════════════════
// GENERAL UTILS & TOASTS
// ═════════════════════════════════════════════════════════════
// Accessibility helper: make nav items keyboard accessible and add arrow navigation
function enhanceAccessibility(){
  const navItems = document.querySelectorAll('.nav-item');
  if(!navItems) return;
  navItems.forEach((el, idx) => {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    if(!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim());
    el.addEventListener('keydown', (ev) => {
      if(ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); el.click(); }
      if(ev.key === 'ArrowDown') { ev.preventDefault(); const next = navItems[(idx+1)%navItems.length]; next.focus(); }
      if(ev.key === 'ArrowUp') { ev.preventDefault(); const prev = navItems[(idx-1+navItems.length)%navItems.length]; prev.focus(); }
    });
    el.addEventListener('focus', () => el.classList.add('focused'));
    el.addEventListener('blur', () => el.classList.remove('focused'));
  });

  // Make primary buttons focus-visible with clear outline
  const css = `
    .nav-item:focus, button:focus, a:focus { outline: 3px solid #0b84ff; outline-offset: 2px; }
    .nav-item.focused { box-shadow: 0 0 0 3px rgba(11,132,255,0.12); }
  `;
  const s = document.createElement('style'); s.innerHTML = css; document.head.appendChild(s);
}

function toast(msg, type='ok') {
  const container = document.getElementById('toast-wrap');
  if(!container) {
    const wrap = document.createElement('div');
    wrap.id = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  
  const el = document.createElement('div');
  el.className = `toast ${type === 'ok' ? 'ok' : type === 'err' ? 'err' : 'inf'}`;
  el.innerHTML = `<span style="font-size:16px;">${type === 'ok' ? '✅' : type === 'err' ? '❌' : 'ℹ️'}</span> <span>${msg}</span>`;
  document.getElementById('toast-wrap').appendChild(el);
  
  setTimeout(() => {
    el.style.animation = 'toastOut 0.3s forwards';
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

function saveSystemSettingsConfig() {
  const mas = document.getElementById('cfgMasApiPort').value;
  const lms = document.getElementById('cfgLmsApiPort').value;
  
  if (LOCAL_DEVELOPMENT) {
    MAS_API = `http://localhost:${mas}/api`;
    LMS_API = `http://localhost:${mas}`;
    QUIZ_API = `http://localhost:${lms}`;
  }
  
  toast('✓ Đã lưu cấu hình cổng kết nối Agents!', 'ok');
  checkApiPings();
}

// Session checker on startup
window.onload = function() {
  const mascot = document.getElementById("novaMascotWrapper"); if (mascot) mascot.style.display = "none";

  

  // Accessibility enhancements: make sidebar nav items keyboard-focusable
  try {
    enhanceAccessibility();
  } catch (e) {
    console.warn('Accessibility enhancer failed', e);
  }

  // Always start at the unified login screen. The account determines the role.
  document.getElementById('loginModal').style.display = 'flex';
  document.getElementById('appContainer').style.display = 'none';
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  document.getElementById('loginAlert').classList.add('hidden');
  const novaBot = document.getElementById('novaMascotWrapper');
  if(novaBot) novaBot.style.display = 'none';
  const portalBot = document.getElementById('novaMascotWrapper');
  if(portalBot) portalBot.style.display = 'none';
};

// --- ROAMING ROBOT LOGIC ---
document.addEventListener('DOMContentLoaded', () => {
  initNova3D('nova3DContainerBanner');
  initNova3D('nova3DContainerMascot');

  
  const portalBot = document.getElementById('novaMascotWrapper');
  if(!portalBot || window.isBotMerging) return;
  let roamInterval = null;
  
  function getSafePosition() {
    const maxX = window.innerWidth - 80;
    const maxY = window.innerHeight - 100;
    return {
      x: Math.max(20, Math.random() * maxX),
      y: Math.max(20, Math.random() * maxY)
    };
  }

  function doRoamStep() {
    if(!portalBot.classList.contains('is-collapsed')) {
      stopRoaming();
      return;
    }
    
    // Add 3D rotation based on movement direction to make it feel alive
    const nextPos = getSafePosition();
    const currentRect = portalBot.getBoundingClientRect();
    const currentX = currentRect.left;
    const avatar = portalBot.querySelector('.wbot-scene');
    
    if(avatar) {
      if(nextPos.x > currentX) {
        avatar.style.transform = 'scaleX(-1) rotateY(15deg)';
      } else {
        avatar.style.transform = 'scaleX(1) rotateY(-15deg)';
      }
      avatar.classList.add('is-walking');
      setTimeout(() => {
        if(avatar) avatar.classList.remove('is-walking');
      }, 4000);
    }
    
    portalBot.style.right = 'auto';
    portalBot.style.bottom = 'auto';
    portalBot.style.left = `${nextPos.x}px`;
    portalBot.style.top = `${nextPos.y}px`;
    
    if(Math.random() > 0.6) {
      showMiniGreeting();
    }
  }

  function startRoaming() {
    if(!portalBot.classList.contains('is-collapsed')) return;
    
    portalBot.style.transition = 'left 4s cubic-bezier(0.4, 0, 0.2, 1), top 4s cubic-bezier(0.4, 0, 0.2, 1)';
    portalBot.style.background = 'transparent';
    portalBot.style.boxShadow = 'none';
    
    const rect = portalBot.getBoundingClientRect();
    portalBot.style.right = 'auto';
    portalBot.style.bottom = 'auto';
    portalBot.style.left = `${rect.left}px`;
    portalBot.style.top = `${rect.top}px`;
    
    setTimeout(() => {
      if(portalBot.classList.contains('is-collapsed')) doRoamStep();
    }, 2000);

    roamInterval = setInterval(doRoamStep, 6500);
  }

  function stopRoaming() {
    clearInterval(roamInterval);
    roamInterval = null;
    
    portalBot.style.transition = 'all 0.3s ease';
    
    const rect = portalBot.getBoundingClientRect();
    const chatWidth = 380;
    const maxChatHeight = 500; 
    
    let targetLeft = rect.left;
    let targetTop = rect.top;
    
    if (targetLeft + chatWidth > window.innerWidth - 24) {
      targetLeft = window.innerWidth - chatWidth - 24;
    }
    if (targetTop + maxChatHeight > window.innerHeight - 24) {
      targetTop = window.innerHeight - maxChatHeight - 24;
    }
    
    portalBot.style.left = `${targetLeft}px`;
    portalBot.style.top = `${targetTop}px`;
    portalBot.style.right = 'auto';
    portalBot.style.bottom = 'auto';
    
    portalBot.style.background = ''; 
    portalBot.style.boxShadow = '';
    
    const avatar = portalBot.querySelector('.wbot-scene');
    if(avatar) avatar.style.transform = 'scaleX(1) rotateY(0deg)';
    hideMiniGreeting();
  }

  // Mini greeting bubble
  let bubbleTimeout;
  function showMiniGreeting(forceText) {
    let bubble = document.getElementById('roamBubble');
    if(!bubble) {
      bubble = document.createElement('div');
      bubble.id = 'roamBubble';
      bubble.style.cssText = `
        position: absolute; top: -35px; left: 50%; transform: translateX(-50%);
        background: white; padding: 6px 12px; border-radius: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15); font-size: 11px;
        font-weight: 600; color: #0088cc; white-space: nowrap;
        opacity: 0; transition: opacity 0.3s; pointer-events: none; z-index: 10;
      `;
      portalBot.appendChild(bubble);
    }
    const greetings = ['Chào bạn! 👋', 'Hôm nay học gì đây?', 'Phân tích hồ sơ xong...', 'Cố lên nhé! 🚀'];
    bubble.textContent = forceText || greetings[Math.floor(Math.random() * greetings.length)];
    bubble.style.opacity = '1';
    
    clearTimeout(bubbleTimeout);
    bubbleTimeout = setTimeout(hideMiniGreeting, 3500);
  }
  
  function hideMiniGreeting() {
    const bubble = document.getElementById('roamBubble');
    if(bubble) bubble.style.opacity = '0';
  }

  // Hook into existing toggle function
  const originalToggle = window.toggleStudentPortalChat;
  if(originalToggle) {
    window.toggleStudentPortalChat = function() {
      originalToggle();
      if(portalBot.classList.contains('is-collapsed')) {
        setTimeout(startRoaming, 3000); 
      } else {
        stopRoaming();
      }
    };
  }

  // Auto start roaming when logged in
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if(mutation.target.id === 'appContainer' && mutation.target.style.display !== 'none') {
        setTimeout(startRoaming, 2000);
      }
    });
  });
  const appContainer = document.getElementById('appContainer');
  if(appContainer) {
    observer.observe(appContainer, {attributes: true, attributeFilter: ['style']});
  }
});


let novaChatOpen = false;
let novaRoamInterval = null;

function toggleNovaChat() {
  novaChatOpen = !novaChatOpen;
  const panel = document.getElementById('novaChatPanel');
  const widget = document.getElementById('novaPremiumWidget');
  const svgWrapper = document.getElementById('novaMascotWrapper');
  
  if(novaChatOpen) {
    panel.style.display = 'block';
    widget.classList.add('nova-open');
    svgWrapper.setAttribute('aria-label', 'Đóng trợ lý NOVA');
    stopNovaRoaming();
    requestAnimationFrame(() => document.getElementById('novaChatInput')?.focus());
  } else {
    panel.style.display = 'none';
    widget.classList.remove('nova-open');
    svgWrapper.setAttribute('aria-label', 'Mở trợ lý NOVA');
    startNovaRoaming();
  }
}

async function sendNovaMsg(text) {
  const input = document.getElementById('novaChatInput');
  const msg = typeof text === 'string' ? text : (input ? input.value.trim() : '');
  if(!msg) return;
  
  const msgs = document.getElementById('novaChatMessages');
  if (!msgs) return;
  
  const userMessage = document.createElement('div');
  userMessage.className = 'nova-message user';
  userMessage.textContent = msg;
  msgs.appendChild(userMessage);
  if (input) input.value = '';
  msgs.scrollTop = msgs.scrollHeight;
  
  const botMessage = document.createElement('div');
  botMessage.className = 'nova-message bot';
  botMessage.textContent = 'NOVA đang phân tích yêu cầu của bạn dựa trên hồ sơ BKT và tiến độ học tập...';
  msgs.appendChild(botMessage);
  msgs.scrollTop = msgs.scrollHeight;
  
  try {
    let reply = '';
    if (typeof askAgentAwareChat === 'function') {
      reply = await askAgentAwareChat(msg);
    } else {
      reply = 'Xin lỗi, hệ thống AI hiện chưa sẵn sàng.';
    }
    botMessage.innerHTML = (window.marked && typeof marked.parse === 'function') ? marked.parse(reply) : reply.replace(/\n/g, '<br>');
  } catch (err) {
    console.error(err);
    botMessage.innerHTML = '<span style="color:var(--danger)">Lỗi kết nối AI. Vui lòng thử lại.</span>';
  }
  msgs.scrollTop = msgs.scrollHeight;
}

function getSafeNovaPosition() {
  const mascotWidth = 130;
  const sidebarSafeZone = window.innerWidth > 900 ? 235 : 12;
  const minX = sidebarSafeZone;
  const maxX = Math.max(minX, window.innerWidth - mascotWidth - 18);
  const baseY = Math.max(90, window.innerHeight - 178);
  return {
    x: minX + Math.random() * (maxX - minX),
    y: baseY + (Math.random() * 12 - 6)
  };
}

function doNovaRoamStep() {
  if(novaChatOpen) return;
  
  const widget = document.getElementById('novaPremiumWidget');
  const svgWrapper = document.getElementById('novaMascotWrapper');
  const currentX = widget.getBoundingClientRect().left;
  const nextPos = getSafeNovaPosition();
  if(typeof setNova3DLook === 'function') {
    if(nextPos.x > currentX) {
      setNova3DLook('right');
    } else {
      setNova3DLook('left');
    }
    setNova3DWalk(true);
    setTimeout(() => {
      setNova3DWalk(false);
      setNova3DLook('forward');
    }, 4000);
  }
  
  widget.style.right = 'auto';
  widget.style.bottom = 'auto';
  widget.style.left = `${nextPos.x}px`;
  widget.style.top = `${nextPos.y}px`;
}

function startNovaRoaming() {
  if(novaChatOpen) return;
  clearInterval(novaRoamInterval);
  doNovaRoamStep();
  novaRoamInterval = setInterval(doNovaRoamStep, 6500);
}

function stopNovaRoaming() {
  clearInterval(novaRoamInterval);
  const widget = document.getElementById('novaPremiumWidget');
  if(!widget) return;
  widget.style.right = '';
  widget.style.bottom = '';
  widget.style.left = 'auto';
  widget.style.top = 'auto';
  
  if(typeof setNova3DWalk === 'function') {
    setNova3DWalk(false);
    setNova3DLook('forward');
  }
}

// Let NOVA walk inside a safe lower lane after the interface is ready.
document.addEventListener('DOMContentLoaded', () => {
  
  setTimeout(startNovaRoaming, 1200);
});

// Make studentPortalBot draggable
function makeBotDraggable(botId) {
  const botEl = document.getElementById(botId);
  if(!botEl) return;
  
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  let isDragging = false;
  
  botEl.onmousedown = dragMouseDown;
  botEl.style.cursor = 'grab';

  function dragMouseDown(e) {
    // Only drag on the main avatar, not the chat window or close button
    if(e.target.closest('.portal-bot-panel') || e.target.closest('.portal-bot-close')) return;
    
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
    botEl.style.cursor = 'grabbing';
    botEl.style.transition = 'none'; // Disable transition while dragging
    isDragging = false;
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    isDragging = true; // Mark as dragged
    
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    
    // Calculate new position
    let newTop = botEl.offsetTop - pos2;
    let newLeft = botEl.offsetLeft - pos1;
    
    // Boundary checks
    if(newTop < 0) newTop = 0;
    if(newLeft < 0) newLeft = 0;
    if(newTop + botEl.offsetHeight > window.innerHeight) newTop = window.innerHeight - botEl.offsetHeight;
    if(newLeft + botEl.offsetWidth > window.innerWidth) newLeft = window.innerWidth - botEl.offsetWidth;
    
    botEl.style.top = newTop + "px";
    botEl.style.left = newLeft + "px";
    botEl.style.bottom = 'auto'; // Remove bottom constraint
    botEl.style.right = 'auto'; // Remove right constraint
  }

  function closeDragElement(e) {
    document.onmouseup = null;
    document.onmousemove = null;
    botEl.style.cursor = 'grab';
    botEl.style.transition = ''; // Restore transition
    
    // If it was just a click (not dragged), let the normal click handler work
    // We can do this by overriding click if dragged
    if(isDragging) {
      // Prevent the next click event from firing since it was a drag
      const preventClick = function(e) {
        e.stopPropagation();
        e.preventDefault();
        botEl.removeEventListener('click', preventClick, true);
      };
      botEl.addEventListener('click', preventClick, true);
    }
  }
}

// Initialize dragging after DOM loads
document.addEventListener('DOMContentLoaded', () => {
  
  makeBotDraggable('studentPortalBot');
});



