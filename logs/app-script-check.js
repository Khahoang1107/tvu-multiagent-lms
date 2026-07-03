
// API Configurations
let MAS_API = 'http://localhost:8010/api';
let LMS_API = 'http://localhost:8001';
let QUIZ_API = 'http://localhost:8002';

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
    name: 'Kiáº¿n trÃºc hÆ°á»›ng dá»‹ch vá»¥',
    mastery: { soa_LO1: 0.72, soa_LO2: 0.28, soa_LO3: 0.51, soa_LO4: 0.38 },
    skill_names: { soa_LO1: 'NguyÃªn lÃ½ SOA', soa_LO2: 'Thiáº¿t káº¿ RESTful API', soa_LO3: 'SOAP vÃ  Web Services', soa_LO4: 'Microservices' }
  },
  QLDA_CNTT: {
    name: 'Quáº£n trá»‹ dá»± Ã¡n CNTT',
    mastery: { PLO1: 0.74, PLO2: 0.64, PLO3: 0.52, PLO4: 0.56 },
    skill_names: { PLO1: 'Láº­p káº¿ hoáº¡ch dá»± Ã¡n', PLO2: 'Quáº£n lÃ½ pháº¡m vi vÃ  rá»§i ro', PLO3: 'Æ¯á»›c lÆ°á»£ng thá»i gian vÃ  chi phÃ­', PLO4: 'Theo dÃµi tiáº¿n Ä‘á»™' }
  },
  DBS: {
    name: 'CÆ¡ sá»Ÿ dá»¯ liá»‡u',
    mastery: { dbs_LO1: 0.78, dbs_LO2: 0.69, dbs_LO3: 0.55, dbs_LO4: 0.62 },
    skill_names: { dbs_LO1: 'MÃ´ hÃ¬nh dá»¯ liá»‡u', dbs_LO2: 'SQL', dbs_LO3: 'Tá»‘i Æ°u truy váº¥n', dbs_LO4: 'Giao dá»‹ch vÃ  phá»¥c há»“i' }
  },
  WEB: {
    name: 'Thiáº¿t káº¿ Web',
    mastery: { web_LO1: 0.82, web_LO2: 0.76, web_LO3: 0.68, web_LO4: 0.72 },
    skill_names: { web_LO1: 'HTML ngá»¯ nghÄ©a', web_LO2: 'CSS responsive', web_LO3: 'JavaScript DOM', web_LO4: 'Kháº£ nÄƒng truy cáº­p' }
  }
};

// Mock Database (Fallback engine for absolute safety)
const dbMock = {
  students: {
    1001: {
      student_id: 1001, moodle_student_id: "110122008", name: "Nguyá»…n VÄƒn Minh", email: "minh.nguyen@tvu.edu.vn",
      skill_mastery: { "PLO1": 0.74, "PLO2": 0.64, "PLO3": 0.52, "PLO4": 0.56 },
      avg_grade: 6.1, total_submissions: 4, no_submission_days: 1, risk_level: "MEDIUM", risk_score: 0.39
    },
    1002: {
      student_id: 1002, name: "Tráº§n Thá»‹ B", email: "b.tran@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.85, "soa_LO2": 0.92, "soa_LO3": 0.78, "soa_LO4": 0.88 },
      avg_grade: 8.5, total_submissions: 15, no_submission_days: 0, risk_level: "LOW", risk_score: 0.12
    },
    1003: {
      student_id: 1003, name: "LÃª VÄƒn C", email: "c.le@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.45, "soa_LO2": 0.35, "soa_LO3": 0.22, "soa_LO4": 0.18 },
      avg_grade: 3.1, total_submissions: 4, no_submission_days: 10, risk_level: "HIGH", risk_score: 0.78
    },
    1004: {
      student_id: 1004, name: "Pháº¡m Thá»‹ D", email: "d.pham@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.62, "soa_LO2": 0.55, "soa_LO3": 0.48, "soa_LO4": 0.58 },
      avg_grade: 6.8, total_submissions: 11, no_submission_days: 1, risk_level: "LOW", risk_score: 0.22
    },
    1005: {
      student_id: 1005, name: "HoÃ ng VÄƒn E", email: "e.hoang@tvu.edu.vn",
      skill_mastery: { "soa_LO1": 0.31, "soa_LO2": 0.19, "soa_LO3": 0.42, "soa_LO4": 0.25 },
      avg_grade: 4.5, total_submissions: 6, no_submission_days: 8, risk_level: "HIGH", risk_score: 0.72
    }
  },
  courses: {
    "soa": { code: "SOA", name: "Service Oriented Architecture", teacher: "ThS. Tráº§n Minh K", difficulty: "Intermediate", target_skills: ["soa_LO1", "soa_LO2", "soa_LO3", "soa_LO4"] },
    "qlda": { code: "QLDA_CNTT", name: "Quáº£n trá»‹ dá»± Ã¡n CNTT", teacher: "TS. LÃª VÄƒn X", difficulty: "Intermediate", target_skills: ["PLO1", "PLO2", "PLO3", "PLO4"] },
    "dbs": { code: "DBS", name: "Database Systems", teacher: "TS. Nguyá»…n Thá»‹ Y", difficulty: "Advanced", target_skills: ["dbs_LO1", "dbs_LO2", "dbs_LO3", "dbs_LO4"] },
    "web": { code: "WEB", name: "Thiáº¿t káº¿ Web", teacher: "ThS. Pháº¡m Thu H", difficulty: "Beginner", target_skills: ["web_LO1", "web_LO2", "web_LO3", "web_LO4"] }
  },
  docs: [
    { doc_id: "doc_01", title: "Slide 01 - NguyÃªn lÃ½ Kiáº¿n trÃºc HÆ°á»›ng Dá»‹ch vá»¥", filename: "soa_slide_lo1.pdf", type: "slide", skill_id: "soa_LO1", added_at: "2026-05-20T10:00:00Z", url: "#" },
    { doc_id: "doc_02", title: "Slide 02 - Thiáº¿t káº¿ RESTful API Ä‘Ãºng chuáº©n", filename: "soa_slide_lo2.pdf", type: "slide", skill_id: "soa_LO2", added_at: "2026-05-22T08:30:00Z", url: "#" },
    { doc_id: "doc_03", title: "TÃ i liá»‡u - Web Services SOAP vÃ  WSDL mÃ´ táº£", filename: "soa_doc_lo3.pdf", type: "exercise", skill_id: "soa_LO3", added_at: "2026-05-24T14:20:00Z", url: "#" },
    { doc_id: "doc_04", title: "Slide 04 - Kiáº¿n trÃºc Microservices & Docker", filename: "soa_slide_lo4.pdf", type: "slide", skill_id: "soa_LO4", added_at: "2026-05-25T11:15:00Z", url: "#" }
  ],
  urls: [
    { src_id: "url_01", title: "Microsoft REST API Guidelines", url: "https://github.com/microsoft/api-guidelines", skill_id: "soa_LO2", status: "crawled", added_at: "2026-05-28T16:00:00Z" },
    { src_id: "url_02", title: "Martin Fowler - Microservices Architecture Guide", url: "https://martinfowler.com/articles/microservices.html", skill_id: "soa_LO4", status: "added", added_at: "2026-05-29T09:00:00Z" }
  ],
  recommendations: {
    1001: [
      { rank: 1, item_id: "soa_slide_lo2", title: "Slide bÃ i giáº£ng: RESTful API Design", item_type: "slide", bloom_level: "understand", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_slide_lo2", score: 0.95, related_plos: ["PLO2"], competency_basis: [{ plo_id: "PLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.72, teacher_material_quality: 0.75, urgency: 0.92 }, matched_questions: [{ question_id: "SOA_Q08" }, { question_id: "SOA_Q11" }], source: "LMS demo", reason: "Báº¡n chÆ°a náº¯m vá»¯ng 'RESTful API' (BKT: 28%). Há»c liá»‡u nÃ y giÃºp báº¡n náº¯m báº¯t cÆ¡ sá»Ÿ khÃ¡i niá»‡m tá»‘t nháº¥t." },
      { rank: 2, item_id: "soa_video_lo2", title: "Video tutorial: REST constraints", item_type: "video", bloom_level: "understand", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_video_lo2", score: 0.88, related_plos: ["PLO2"], competency_basis: [{ plo_id: "PLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.61, teacher_material_quality: 0.68, urgency: 0.86 }, matched_questions: [{ question_id: "SOA_Q08" }], source: "LMS demo", reason: "Video minh há»a trá»±c quan 6 rÃ ng buá»™c cá»‘t lÃµi cá»§a REST." },
      { rank: 3, item_id: "soa_assignment_lo2", title: "BÃ i táº­p thá»±c hÃ nh: Thiáº¿t káº¿ REST API", item_type: "exercise", bloom_level: "apply", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_assignment_lo2", score: 0.82, related_plos: ["PLO2"], competency_basis: [{ plo_id: "PLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.55, teacher_material_quality: 0.64, urgency: 0.82 }, matched_questions: [{ question_id: "SOA_Q11" }], source: "LMS demo", reason: "BÃ i thá»±c hÃ nh giÃºp báº¡n Ã¡p dá»¥ng kiáº¿n thá»©c thiáº¿t káº¿ API vÃ o code thá»±c táº¿." },
      { rank: 4, item_id: "soa_demo_lo2", title: "Demo Code: REST API with Flask", item_type: "demo", bloom_level: "apply", skill_id: "soa_LO2", local_url: "recommendation-resource.html?item=soa_demo_lo2", score: 0.76, related_plos: ["PLO2"], competency_basis: [{ plo_id: "PLO2", mastery_pct: 28, target_pct: 60, gap_pct: 32, status: "weak" }], ranking_signals: { competency_gap: 0.80, failed_question_match: 0.46, teacher_material_quality: 0.60, urgency: 0.78 }, matched_questions: [{ question_id: "SOA_Q11" }], source: "LMS demo", reason: "Máº«u mÃ£ nguá»“n trá»±c quan sinh Ä‘á»™ng há»— trá»£ tá»± thá»±c hÃ nh." }
    ]
  },
  plans: {
    1001: [
      { step_id: 1, skill_id: "soa_LO1", skill_name: "Kiáº¿n trÃºc SOA cÆ¡ báº£n", content_type: "slide", title: "Slide: NguyÃªn lÃ½ Kiáº¿n trÃºc HÆ°á»›ng Dá»‹ch vá»¥", estimated_hours: 2, priority: 0.6, mastery_before: 0.72, expected_mastery: 0.85, bloom_level: "understand", is_completed: true, deadline: "T2 sau" },
      { step_id: 2, skill_id: "soa_LO2", skill_name: "Thiáº¿t káº¿ RESTful API", content_type: "slide", title: "Slide bÃ i giáº£ng: RESTful API Design", estimated_hours: 4, priority: 0.95, mastery_before: 0.28, expected_mastery: 0.65, bloom_level: "understand", is_completed: false, deadline: "T4 sau" },
      { step_id: 3, skill_id: "soa_LO2", skill_name: "Thiáº¿t káº¿ RESTful API", content_type: "exercise", title: "BÃ i táº­p: Thiáº¿t káº¿ API RESTful", estimated_hours: 6, priority: 0.9, mastery_before: 0.28, expected_mastery: 0.72, bloom_level: "apply", is_completed: false, deadline: "T6 sau" },
      { step_id: 4, skill_id: "soa_LO4", skill_name: "Thiáº¿t káº¿ Microservices", content_type: "slide", title: "Slide: Kiáº¿n trÃºc Microservices", estimated_hours: 4, priority: 0.8, mastery_before: 0.38, expected_mastery: 0.68, bloom_level: "understand", is_completed: false, deadline: "Tuáº§n tá»›i" }
    ]
  },
  interventions: [
    { student_id: 1001, student_name: "Nguyá»…n VÄƒn A", risk_level: "MEDIUM", problem: "BKT Mastery LO2 (REST API) cá»±c tháº¥p (28%) vÃ  Ä‘iá»ƒm trung bÃ¬nh tÃ­ch lÅ©y hiá»‡n táº¡i lÃ  4.2", intervention_type: "ACADEMIC_SUPPORT", urgency: "HIGH", title: "Gá»­i kÃ¨m tÃ i liá»‡u bá»• tÃºc & Táº¡o láº¡i lá»™ trÃ¬nh há»c", description: "Intervention Agent Ä‘á» xuáº¥t gá»­i Slide REST API nÃ¢ng cao vÃ  tá»± Ä‘á»™ng kÃ­ch hoáº¡t Re-planning Agent Ä‘á»ƒ giáº£m táº£i thá»i gian há»c cá»§a LO4, tÄƒng thá»i gian há»c thá»±c hÃ nh cho LO2.", specific_steps: ["Gá»­i email nháº¯c nhá»Ÿ há»c viÃªn", "Giao bÃ i táº­p bá»• trá»£ REST API", "Bá»• sung lá»‹ch háº¹n cá»‘ váº¥n online 1-1"], expected_outcome: "NÃ¢ng cao má»©c náº¯m vá»¯ng LO2 lÃªn trÃªn 60% trong 2 tuáº§n.", resources: ["soa_slide_lo2.pdf", "soa_demo_lo2.zip"], assigned_to: "TS. LÃª VÄƒn X" },
    { student_id: 1003, student_name: "LÃª VÄƒn C", risk_level: "HIGH", problem: "KhÃ´ng ná»™p bÃ i liÃªn tá»¥c trong 10 ngÃ y qua, BKT Mastery 3/4 ká»¹ nÄƒng bá»‹ bÃ¡o Ä‘á»™ng Ä‘á» dÆ°á»›i 30%", intervention_type: "TEACHER_ALERT", urgency: "CRITICAL", title: "LiÃªn há»‡ trá»±c tiáº¿p & Cáº£nh bÃ¡o há»c táº­p nghiÃªm trá»ng", description: "YÃªu cáº§u Giáº£ng viÃªn bá»™ mÃ´n gá»i Ä‘iá»‡n cá»‘ váº¥n hoáº·c gá»­i thÆ° kháº©n tá»« há»‡ thá»‘ng Ä‘Ã o táº¡o Ä‘á»ƒ há»— trá»£ rÃ o cáº£n há»c táº­p, ngÄƒn ngá»«a nguy cÆ¡ tá»± Ã½ bá» há»c giá»¯a ká»³.", specific_steps: ["Gá»i Ä‘iá»‡n trá»±c tiáº¿p cá»‘ váº¥n sinh viÃªn", "Gá»­i thÃ´ng bÃ¡o kháº©n cáº¥p há»‡ thá»‘ng", "YÃªu cáº§u sinh viÃªn bÃ¡o cÃ¡o tiáº¿n Ä‘á»™ trá»±c tiáº¿p"], expected_outcome: "Sinh viÃªn ná»™p bÃ i trá»Ÿ láº¡i vÃ  cáº£i thiá»‡n Ä‘iá»ƒm tÃ­ch lÅ©y Ä‘áº¡t trÃªn 5.0.", resources: ["Há»c báº¡ sá»‘ BKT", "Báº£ng Ä‘iá»ƒm chi tiáº¿t"], assigned_to: "TS. LÃª VÄƒn X" }
  ],
  grades: {
    1001: [],
    1002: [
      { subject: "Quiz 01 - SOAP Web Services", grade: "9.0 / 10", date: "27/05/2026" },
      { subject: "BÃ i táº­p 01 - PhÃ¢n tÃ­ch SOA", grade: "8.5 / 10", date: "25/05/2026" }
    ]
  }
};

// State trackers
let chatHistory = [];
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// UI Helpers: Global Alert + Student Dashboard Renderer
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function showGlobalAlert(message, type='info', timeout=6000) {
  const el = document.getElementById('globalAlert');
  if(!el) return;
  el.className = 'alert-box ' + (type === 'error' ? 'alert-box-danger' : type === 'warn' ? 'alert-box-warning' : 'alert-box-info');
  el.innerHTML = `<div class="alert-box-icon">${type === 'error' ? 'âŒ' : type === 'success' ? 'âœ…' : 'â„¹ï¸'}</div><div style="flex:1">${message}</div>`;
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
    const greeting = hour < 11 ? 'ChÃ o buá»•i sÃ¡ng' : hour < 18 ? 'ChÃ o buá»•i chiá»u' : 'ChÃ o buá»•i tá»‘i';

    document.getElementById('studentHeroGreeting').textContent = `${greeting}, ${student.name}`;
    document.getElementById('studentHeroMessage').textContent = `MÃ´n ${profile.name}. Ná»™i dung cáº§n cáº£i thiá»‡n: ${weakest[0]} - ${profile.skill_names?.[weakest[0]] || weakest[0]}.`;
    document.getElementById('heroMastery').textContent = `${Math.round(masteryPct)}%`;
    document.getElementById('heroPredictedScore').textContent = `${(masteryPct / 10).toFixed(1)}/10`;
    document.getElementById('heroStreak').textContent = '1 ngÃ y';
    document.getElementById('heroCorrectAnswers').textContent = '--';

    document.getElementById('s-total-courses').textContent = '4';
    document.getElementById('s-avg-mastery').textContent = `${masteryPct.toFixed(1)}%`;
    document.getElementById('s-completed-quizzes').textContent = '4';
    const riskBadge = document.getElementById('s-risk-badge');
    if(riskBadge) riskBadge.textContent = weakCount ? `${weakCount} ká»¹ nÄƒng cáº§n cáº£i thiá»‡n` : 'Äang á»•n Ä‘á»‹nh';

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
      node.innerHTML = `<span>${p.skill_id} Â· ${p.skill_name}</span><strong style="color:${p.mastery < .6 ? '#0ea5e9' : '#0f766e'}">${Math.round(p.mastery * 100)}%</strong>`;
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
        div.innerHTML = `<div class="alert-box-icon">ðŸš¨</div><div><strong>${it.title}</strong><div style=\"font-size:13px;color:var(--text-secondary);margin-top:6px;\">${it.problem}</div></div>`;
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
      skill_id: item.plo_id || item.skill_id,
      skill_name: item.plo_name || item.skill_name || item.plo_id || item.skill_id,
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
        node.innerHTML = `<span>${escapeHtml(row.skill_id)} Â· ${escapeHtml(row.skill_name || row.skill_id)}</span><strong style="color:${mastery < .6 ? '#0ea5e9' : '#0f766e'}">SV ${Math.round(mastery * 100)}%${classMastery !== null ? ` Â· Lá»›p ${Math.round(classMastery * 100)}%` : ''}</strong>`;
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
    summary.innerHTML = `<strong>VÃ¬ sao AI láº­p lá»‹ch nÃ y:</strong> ${escapeHtml(skillId)} Ä‘ang tháº¥p nháº¥t á»Ÿ <strong>${skillMastery}%</strong>, tháº¥p hÆ¡n má»¥c tiÃªu ${targetMastery}% ${masteryGap} Ä‘iá»ƒm. AI Æ°u tiÃªn há»c liá»‡u Ä‘Ãºng mÃ´n ${escapeHtml(courseCode)}, sau Ä‘Ã³ kiá»ƒm tra láº¡i Ä‘á»ƒ cáº­p nháº­t BKT.`;
  }
  list.innerHTML = `
    <button class="portal-week-item done" type="button" onclick="openStudentPortalChat(); sendStudentPortalMessage('Giáº£i thÃ­ch vÃ¬ sao AI láº­p lá»™ trÃ¬nh tuáº§n nÃ y cho tÃ´i')">
      <div class="portal-week-num">âœ“</div>
      <div>
        <div class="portal-week-title">AI Ä‘Ã£ phÃ¢n tÃ­ch há»“ sÆ¡ ${escapeHtml(courseName)}</div>
        <div class="portal-week-sub">BKT trung bÃ¬nh ${escapeHtml(masteryText)} Â· phÃ¡t hiá»‡n ${escapeHtml(skillId)} lÃ  ká»¹ nÄƒng cáº§n Æ°u tiÃªn</div>
        <div class="portal-week-meta"><span>ÄÃ£ hoÃ n táº¥t</span><span>Student Modeling Agent</span></div>
      </div>
      <div class="portal-week-arrow">â€º</div>
    </button>
    <button class="portal-week-item" type="button" onclick="switchPage('progress')">
      <div class="portal-week-num">2</div>
      <div>
        <div class="portal-week-title">Há»c ${escapeHtml(skillId)} Â· ${escapeHtml(skillName)}</div>
        <div class="portal-week-sub">AI chá»n há»c liá»‡u RAG thuá»™c ${escapeHtml(courseCode)} Ä‘á»ƒ bÃ¹ khoáº£ng trá»‘ng ${masteryGap} Ä‘iá»ƒm mastery</div>
        <div class="portal-week-meta"><span>${studyMinutes} phÃºt</span><span>Æ¯u tiÃªn cao</span><span>RAG Agent</span></div>
      </div>
      <div class="portal-week-arrow">â€º</div>
    </button>
    <button class="portal-week-item" type="button" onclick='openPlannedAdaptiveQuiz(${JSON.stringify(courseCode)}, ${JSON.stringify(skillId)}, ${JSON.stringify(skillName)}, ${skillMastery})'>
      <div class="portal-week-num">3</div>
      <div>
        <div class="portal-week-title">LÃ m quiz thÃ­ch á»©ng cho ${escapeHtml(skillId)}</div>
        <div class="portal-week-sub">CÃ¢u há»i láº¥y tá»« embedding cá»§a há»c liá»‡u mÃ´n ${escapeHtml(courseCode)} vÃ  Ä‘iá»u chá»‰nh theo má»©c ${skillMastery}%</div>
        <div class="portal-week-meta"><span>10 cÃ¢u</span><span>15 phÃºt</span><span>Quiz Agent</span></div>
      </div>
      <div class="portal-week-arrow">â€º</div>
    </button>
    <button class="portal-week-item" type="button" onclick="switchPage('progress')">
      <div class="portal-week-num">4</div>
      <div>
        <div class="portal-week-title">ÄÃ¡nh giÃ¡ láº¡i vÃ  cáº­p nháº­t lá»™ trÃ¬nh</div>
        <div class="portal-week-sub">Sau quiz, AI cáº­p nháº­t mastery ${escapeHtml(skillId)} vÃ  táº¡o gá»£i Ã½ tuáº§n tiáº¿p theo</div>
        <div class="portal-week-meta"><span>Sau khi lÃ m quiz</span><span>BKT Update</span></div>
      </div>
      <div class="portal-week-arrow">â€º</div>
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
  button.textContent = collapsed ? '+' : 'âˆ’';
  button.setAttribute('aria-label', collapsed ? 'Má»Ÿ lá»™ trÃ¬nh' : 'Thu gá»n lá»™ trÃ¬nh');
}

function renderStudentPortalRadar(rows) {
  const el = document.getElementById('studentPortalRadar');
  if(!el) return;
  if(!Array.isArray(rows) || !rows.length) {
    el.innerHTML = '<div class="empty text-muted">ChÆ°a cÃ³ dá»¯ liá»‡u BKT cho mÃ´n nÃ y.</div>';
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
      id: row?.skill_id || `PLO${index + 1}`,
      label: row?.skill_name || row?.skill_id || `PLO${index + 1}`,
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
      ${axis.classValue !== null ? `<text x="${p.x}" y="${p.y + 41}" text-anchor="${anchor}" fill="#f59e0b" font-size="11" font-weight="800">Lá»›p ${Math.round(axis.classValue * 100)}%</text>` : ''}
    `;
  }).join('');
  const valueLabels = axes.map((axis, index) => {
    const p = valuePoints[index];
    return `
      <circle cx="${p.x}" cy="${p.y}" r="8" fill="${axis.color}" stroke="#ffffff" stroke-width="2.4"/>
      <text x="${p.x + 12}" y="${p.y - 8}" text-anchor="start" fill="${axis.color}" font-size="13" font-weight="900">${Math.round(axis.value * 100)}%</text>`;
  }).join('');
  const valueList = [...axes]
    .sort((a, b) => a.value - b.value)
    .map((axis, index) => `
      <g transform="translate(632 ${166 + index * 44})">
        <circle cx="0" cy="0" r="5" fill="${axis.color}"/>
        <text x="14" y="-7" fill="#0f172a" font-size="12" font-weight="900">${escapeHtml(axis.id)} Â· SV ${Math.round(axis.value * 100)}%</text>
        <text x="124" y="-7" fill="#f59e0b" font-size="12" font-weight="900">${axis.classValue !== null ? `Lá»›p ${Math.round(axis.classValue * 100)}%` : 'Lá»›p --'}</text>
        <text x="14" y="12" fill="#64748b" font-size="11" font-weight="700">${escapeHtml(truncateLabel(axis.label, 28))}</text>
      </g>
    `).join('');
  const weakCount = axes.filter(axis => axis.value < 0.6).length;
  const average = axes.reduce((sum, axis) => sum + axis.value, 0) / axes.length;
  const classAverage = hasClassAverage
    ? axes.reduce((sum, axis) => sum + (axis.classValue ?? axis.value), 0) / axes.length
    : null;
  el.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Biá»ƒu Ä‘á»“ Radar BKT theo ká»¹ nÄƒng sinh viÃªn">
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
      <rect x="606" y="86" width="220" height="${Math.min(330, 78 + axes.length * 44)}" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
      <text x="716" y="112" text-anchor="middle" fill="#1f2937" font-size="14" font-weight="900">Mastery BKT</text>
      <line x1="632" y1="134" x2="660" y2="134" stroke="#2563eb" stroke-width="3"/>
      <text x="668" y="138" fill="#334155" font-size="11" font-weight="800">Sinh viÃªn</text>
      <line x1="744" y1="134" x2="772" y2="134" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="7 5"/>
      <text x="780" y="138" fill="#334155" font-size="11" font-weight="800">Lá»›p</text>
      ${valueList}
      <rect x="606" y="438" width="220" height="76" rx="8" fill="#eff6ff"/>
      <text x="626" y="464" fill="#1f2937" font-size="13" font-weight="900">TÃ³m táº¯t há»‡ thá»‘ng</text>
      <text x="626" y="486" fill="#334155" font-size="12" font-weight="700">SV TB: ${Math.round(average * 100)}%${classAverage !== null ? ` Â· Lá»›p TB: ${Math.round(classAverage * 100)}%` : ''}</text>
      <text x="626" y="506" fill="${weakCount ? '#dc2626' : '#0f766e'}" font-size="12" font-weight="800">${weakCount ? `${weakCount} ká»¹ nÄƒng cáº§n cáº£i thiá»‡n` : 'KhÃ´ng cÃ³ ká»¹ nÄƒng dÆ°á»›i 60%'}</text>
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
      <div class="portal-skill-row ${stateClass}" title="${escapeHtml(row.skill_id)} Â· ${escapeHtml(row.skill_name || row.skill_id)}">
        <div>
          <div class="portal-skill-name">${escapeHtml(row.skill_id)} Â· ${escapeHtml(row.skill_name || row.skill_id)}</div>
          <div class="portal-skill-sub">${mastery < 60 ? 'Cáº§n Æ°u tiÃªn trong lá»™ trÃ¬nh tuáº§n nÃ y' : mastery < 75 ? 'NÃªn luyá»‡n thÃªm Ä‘á»ƒ á»•n Ä‘á»‹nh' : 'Äang khÃ¡ vá»¯ng'}</div>
          <div class="portal-skill-bar"><div class="portal-skill-fill" style="width:${mastery}%; background:${fill};"></div></div>
        </div>
        <div class="portal-skill-value" style="color:${fill};">${mastery}%</div>
      </div>
    `;
  }).join('');
  el.innerHTML = `
    <div class="portal-skill-list" role="region" aria-label="Danh sÃ¡ch mastery BKT nhiá»u ká»¹ nÄƒng">
      <div class="portal-skill-list-head">
        <div>
          <div class="portal-skill-list-title">Mastery BKT theo ká»¹ nÄƒng</div>
          <div class="portal-skill-list-note">MÃ´n cÃ³ nhiá»u ká»¹ nÄƒng nÃªn xem theo thá»© tá»± Æ°u tiÃªn thay vÃ¬ Ã©p háº¿t vÃ o radar.</div>
        </div>
        <div class="portal-skill-count">${rows.length} ká»¹ nÄƒng Â· ${weakCount} yáº¿u</div>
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
  button.textContent = 'Ã—';
  button.setAttribute('aria-expanded', String(!collapsed));
  button.setAttribute('aria-label', collapsed ? 'Má»Ÿ trá»£ lÃ½ AI' : 'ÄÃ³ng trá»£ lÃ½ AI');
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
  const bot = document.getElementById('studentPortalBot');
  const head = bot?.querySelector('.portal-bot-head');
  if(!bot || !head || bot.dataset.dragReady) return;
  // Keep the fixed assistant outside panels/pages that clip overflowing content.
  document.body.appendChild(bot);
  bot.dataset.dragReady = '1';
  bot.style.display = 'block';
  bot.style.visibility = 'visible';

  let drag = null;
  const startDrag = (event) => {
    const target = event.target;
    if(target?.closest?.('button, input, textarea, select, a')) return;
    const point = event.touches?.[0] || event;
    const rect = bot.getBoundingClientRect();
    drag = {
      dx: point.clientX - rect.left,
      dy: point.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      startX: point.clientX,
      startY: point.clientY,
      moved: false
    };
    bot.classList.add('is-dragging');
    bot.classList.remove('is-returning');
    bot.style.left = `${rect.left}px`;
    bot.style.top = `${rect.top}px`;
    bot.style.right = 'auto';
    bot.style.bottom = 'auto';
    if(event.type === 'touchstart') event.preventDefault();
  };
  const moveDrag = (event) => {
    if(!drag) return;
    const point = event.touches?.[0] || event;
    const margin = 8;
    const left = Math.min(Math.max(point.clientX - drag.dx, margin), window.innerWidth - drag.width - margin);
    const top = Math.min(Math.max(point.clientY - drag.dy, margin), window.innerHeight - drag.height - margin);
    if(Math.abs(point.clientX - drag.startX) > 4 || Math.abs(point.clientY - drag.startY) > 4) drag.moved = true;
    bot.style.left = `${left}px`;
    bot.style.top = `${top}px`;
    event.preventDefault();
  };
  const endDrag = () => {
    if(!drag) return;
    const moved = drag.moved;
    drag = null;
    bot.classList.remove('is-dragging');
    resetStudentPortalBotHome(bot);
    if(moved) {
      bot.dataset.justDragged = '1';
      window.setTimeout(() => { delete bot.dataset.justDragged; }, 0);
    }
  };

  head.addEventListener('click', (event) => {
    if(bot.dataset.justDragged) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  head.addEventListener('mousedown', startDrag);
  head.addEventListener('touchstart', startDrag, { passive:false });
  window.addEventListener('mousemove', moveDrag, { passive:false });
  window.addEventListener('touchmove', moveDrag, { passive:false });
  window.addEventListener('mouseup', endDrag);
  window.addEventListener('touchend', endDrag);
  window.addEventListener('resize', () => resetStudentPortalBotHome(bot));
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
  messages.insertAdjacentHTML('beforeend', `<div class="portal-bot-message" id="${thinkingId}">Äang phÃ¢n tÃ­ch há»“ sÆ¡ há»c táº­p...</div>`);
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// Component Helpers
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
  modal.innerHTML = `<div class="login-content" style="max-width:720px"><div class="login-header"><h3 class=\"login-title\">${title}</h3></div><div style=\"padding:12px 0 20px;\">${htmlContent}</div><div style=\"text-align:right;\"><button class=\"btn btn-secondary\" id=\"modalCloseBtn\">ÄÃ³ng</button></div></div>`;
  document.body.appendChild(modal);
  document.getElementById('modalCloseBtn').onclick = ()=> { modal.remove(); };
  return modal;
}

function createEmptyState({title, subtitle}){
  const el = document.createElement('div');
  el.className = 'card';
  el.innerHTML = `<div style=\"text-align:center; padding:40px 20px; color:var(--text-muted);\"><div style=\"font-size:28px; margin-bottom:8px;\">ðŸ“­</div><div style=\"font-weight:800; margin-bottom:6px;\">${title}</div><div style=\"font-size:13px;\">${subtitle}</div></div>`;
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


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// SYSTEM AUTHENTICATION
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function handleLogin(event) {
  event.preventDefault();
  const uname = document.getElementById('username').value.trim().toLowerCase();
  const pass = document.getElementById('password').value.trim();
  const alertEl = document.getElementById('loginAlert');
  alertEl.classList.add('hidden');

  if(!uname || !pass) {
    alertEl.textContent = 'Vui lÃ²ng nháº­p Ä‘áº§y Ä‘á»§ tÃªn Ä‘Äƒng nháº­p vÃ  máº­t kháº©u.';
    alertEl.classList.remove('hidden');
    return;
  }
  
  // Simple check based on demo accounts
  let matchedUser = null;
  if(uname === 'sv001' && pass === '123456') matchedUser = dbMock.students[1001];
  else if(uname === 'sv002' && pass === '123456') matchedUser = dbMock.students[1002];
  else if(uname === 'gv001' && pass === '123456') matchedUser = { username: "gv001", name: "TS. LÃª VÄƒn X", email: "gv001@tvu.edu.vn", role: "teacher", id: "2001", allowed_courses: ["QLDA_CNTT"], allowed_classes: ["DA22TTA", "DA22TTB", "DA22TTC"] };
  else if(uname === 'gv002' && pass === '123456') matchedUser = { username: "gv002", name: "TS. Nguyá»…n Thá»‹ Y", email: "gv002@tvu.edu.vn", role: "teacher", id: "2002", allowed_courses: ["DBS"], allowed_classes: ["DBS22A", "DBS22B"] };
  else if(uname === 'gv003' && pass === '123456') matchedUser = { username: "gv003", name: "ThS. Tráº§n Minh K", email: "gv003@tvu.edu.vn", role: "teacher", id: "2003", allowed_courses: ["SOA"], allowed_classes: ["SOA22A", "SOA22B"] };
  else if(uname === 'gv004' && pass === '123456') matchedUser = { username: "gv004", name: "ThS. Pháº¡m Thu H", email: "gv004@tvu.edu.vn", role: "teacher", id: "2004", allowed_courses: ["WEB"], allowed_classes: ["WEB22A", "WEB22B"] };
  else if(uname === 'gv005' && pass === '123456') matchedUser = { username: "gv005", name: "ThS. VÃµ Thá»‹ M", email: "gv005@tvu.edu.vn", role: "teacher", id: "2005", allowed_courses: ["QLDA_CNTT"], allowed_classes: ["DA22TTD"] };
  else if(uname === 'gv006' && pass === '123456') matchedUser = { username: "gv006", name: "ThS. Nguyá»…n VÄƒn G", email: "gv006@tvu.edu.vn", role: "teacher", id: "2006", allowed_courses: ["220245"], allowed_classes: ["12526"] };
  else if(uname === 'crawler' && pass === '123456') matchedUser = { username: "crawler", name: "RAG Test Crawler", email: "crawler-test@tvu.edu.vn", role: "crawler", id: "8001", allowed_courses: ["QLDA_CNTT", "SOA", "DBS", "WEB", "220245"], allowed_classes: [] };
  else if(uname === 'admin' && pass === '123456') matchedUser = { name: "Quáº£n trá»‹ viÃªn", email: "admin@tvu.edu.vn", role: "admin", id: "9001" };
  
  if(!matchedUser) {
    alertEl.textContent = 'Sai tÃªn Ä‘Äƒng nháº­p hoáº·c máº­t kháº©u.';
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
  
  // Update HTML elements
  document.getElementById('headerUserName').textContent = currentUser.name;
  document.getElementById('headerUserRole').textContent = getRoleText(currentUser.role);
  document.getElementById('sidebarEmail').textContent = currentUser.email;
  document.getElementById('roleBadge').textContent = getRoleText(currentUser.role);
  
  // Update Body Theme
  document.body.className = `${currentUser.role}-theme`;
  
  updateSidebarMenu();
  showDashboard();
  
  // Boot admin logs terminal if admin
  if(currentUser.role === 'admin') {
    startAdminLogsTerminalSimulation();
    drawSystemResourceChart();
  }
}

function getRoleText(role) {
  const names = { student: 'ðŸ‘¥ Sinh viÃªn', teacher: 'ðŸ‘¨â€ðŸ« Giáº£ng viÃªn', crawler: 'ðŸ§ª RAG Test', admin: 'âš™ï¸ Admin' };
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
  localStorage.removeItem('tvu_session');
  location.reload();
}

function updateSidebarMenu() {
  document.querySelectorAll('.role-menu').forEach(menu => menu.style.display = 'none');
  document.getElementById(`${currentUser.role}Menu`).style.display = 'block';
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// NAVIGATION & PAGE SWITCHER
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function switchPage(pageId, src = null) {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  
  const fullPageId = `${pageId}-${currentUser.role}`;
  const pageEl = document.getElementById(fullPageId) || document.getElementById(pageId);
  if(pageEl) {
    pageEl.style.display = 'block';
  }
  
  // Sidebar styling
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  if(src && src.closest('.nav-item')) {
    src.closest('.nav-item').classList.add('active');
    document.getElementById('pageTitle').textContent = src.closest('.nav-item').textContent.trim();
  }
  
  // Trigger subpage loaders
  if(currentUser.role === 'student') {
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
  const dashboardId = `dashboard-${currentRole}`;
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  const dashboard = document.getElementById(dashboardId);
  if (dashboard) dashboard.style.display = 'block';

  const titles = {
    student: 'ðŸ“Š Dashboard - Há»c táº­p cÃ¡ nhÃ¢n',
    teacher: 'ðŸ“Š Dashboard - Quáº£n lÃ½ lá»›p',
    crawler: 'ðŸ“š Quáº£n lÃ½ TÃ i liá»‡u & Web',
    admin: 'ðŸ“Š Dashboard - Há»‡ thá»‘ng'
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// SINH VIÃŠN: 1. DASHBOARD
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
          <span class="alert-box-icon">ðŸš¨</span>
          <div><strong>Monitoring Agent:</strong> PhÃ¡t hiá»‡n nguy cÆ¡ há»c kÃ©m á»Ÿ LO2/LO4. Vui lÃ²ng hoÃ n thÃ nh cÃ¡c bÃ i há»c Ä‘á» xuáº¥t Ä‘á»ƒ cáº£i thiá»‡n Ä‘iá»ƒm sá»‘.</div>
        </div>
      `;
    }
    alertsEl.innerHTML += `
      <div class="alert-box alert-box-info">
        <span class="alert-box-icon">ðŸ’¡</span>
        <div><strong>Recommendation Agent:</strong> Báº¡n cÃ³ 4 tÃ i liá»‡u Ä‘á» xuáº¥t má»›i cho chÆ°Æ¡ng trÃ¬nh há»c! Nháº¥p qua 'Há»“ sÆ¡ & BKT' Ä‘á»ƒ kiá»ƒm tra há»c liá»‡u.</div>
      </div>
    `;
  }
  
  // Render recent grades
  const grades = dbMock.grades[sid] || [];
  const tbody = document.getElementById('studentGradesTable');
  if(tbody) {
    tbody.innerHTML = '';
    if(grades.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-muted text-center">ChÆ°a cÃ³ Ä‘iá»ƒm sá»‘ ghi nháº­n.</td></tr>';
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
    soa_LO1: "Kiáº¿n trÃºc hÆ°á»›ng dá»‹ch vá»¥ SOA Basics",
    soa_LO2: "Thiáº¿t káº¿ giao tiáº¿p RESTful API",
    soa_LO3: "Giao thá»©c SOAP & TiÃªu chuáº©n WSDL",
    soa_LO4: "Kiáº¿n trÃºc MSA & Container Cloud",
    dbs_LO1: "Thiáº¿t káº¿ CSDL Quan há»‡ ERD",
    dbs_LO2: "Truy váº¥n dá»¯ liá»‡u nÃ¢ng cao SQL",
    dbs_LO3: "Chuáº©n hÃ³a dá»¯ liá»‡u 1NF/2NF/3NF",
    dbs_LO4: "Transactions & Tá»‘i Æ°u Index"
  };
  return maps[id] || id;
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// SINH VIÃŠN: 2. ADAPTIVE RAG QUIZ ENGINE
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
    QLDA_CNTT: 'Quáº£n trá»‹ dá»± Ã¡n CNTT',
    SOA: 'Service Oriented Architecture (SOA)',
    DBS: 'Database Systems (DBS)',
    WEB: 'Thiáº¿t káº¿ Web',
    '220245': 'TÆ°Æ¡ng tÃ¡c ngÆ°á»i - mÃ¡y'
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
      skill_id: item.plo_id,
      skill_name: item.plo_name,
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
  const cSelect = normalizeQuizCourseCode(document.getElementById('quiz-course-select').value);
  const subject = document.getElementById('quiz-subject-input').value.trim();
  const num = QUIZ_QUESTION_COUNT;
  const rag = document.getElementById('quiz-rag-mode').value;
  
  if(!subject) {
    alert('Vui lÃ²ng nháº­p chá»§ Ä‘á» thi thÃ­ch á»©ng!'); return;
  }
  
  const sid = getActiveMoodleStudentId();
  const legacySid = currentUser?.student_id || 1001;
  const sObj = dbMock.students[legacySid] || dbMock.students[1001];
  
  const genBtn = document.querySelector('.quiz-setup-panel .btn-accent');
  genBtn.disabled = true;
  genBtn.innerHTML = 'â³ AI Ä‘ang RAG & Táº¡o Ä‘á»...';
  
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
      throw new Error(body.detail || `RAG API lá»—i ${res.status}`);
    }
    if (body.questions) {
      data = body;
      showGlobalAlert('ÄÃ£ táº¡o quiz tá»« embedding RAG.', 'success', 3500);
    } else if (body.job_id) {
      showGlobalAlert(`ÄÃ£ gá»­i yÃªu cáº§u táº¡o quiz. Job: ${body.job_id}`, 'info', 3500);
      const pollResult = await pollQuizJob(body.job_id);
      data = pollResult && pollResult.result ? pollResult.result : null;
    }
    if(!data || !Array.isArray(data.questions) || !data.questions.length) {
      throw new Error('RAG khÃ´ng tráº£ vá» cÃ¢u há»i cÃ³ cÄƒn cá»© tá»« tÃ i liá»‡u.');
      }
    
    // Start Quiz
    data.questions = normalizeQuizQuestions(data.questions, payload);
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
    alert(`KhÃ´ng thá»ƒ táº¡o Quiz tá»« embedding: ${e.message || 'Lá»—i khÃ´ng xÃ¡c Ä‘á»‹nh'}`);
  } finally {
    genBtn.disabled = false;
    genBtn.innerHTML = 'âœ¨ KÃ­ch hoáº¡t AI & Táº¡o Quiz';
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

function generateSimulatedQuiz(course, subject, num, student) {
  const questions = [];
  const courseCode = normalizeQuizCourseCode(course);
  const activeLOs = latestQuizSkillStates.length
    ? latestQuizSkillStates.map(s => s.skill_id)
    : courseCode === 'QLDA_CNTT'
      ? ['PLO3', 'PLO5', 'PLO7', 'PLO1']
      : courseCode === 'SOA'
        ? ['soa_LO1', 'soa_LO2', 'soa_LO3', 'soa_LO4']
        : ['dbs_LO1', 'dbs_LO2', 'dbs_LO3', 'dbs_LO4'];
  
  for(let i=0; i<num; i++) {
    const targetLO = activeLOs[i % activeLOs.length];
    const mastery = (latestQuizSkillStates.find(s => s.skill_id === targetLO)?.p_mastery) || student.skill_mastery[targetLO] || 0.5;
    
    const difficulty = mastery >= 0.75 ? 'hard' : mastery >= 0.45 ? 'medium' : 'easy';
    const bloom = mastery >= 0.75 ? 'analyze' : mastery >= 0.45 ? 'apply' : 'remember';
    
    questions.push({
      id: i + 1,
      question: `[Simulated] CÃ¢u há»i thÃ­ch á»©ng sá»‘ ${i+1} vá» ${subject}. (Ká»¹ nÄƒng: ${targetLO}, Äá»™ khÃ³: ${difficulty.toUpperCase()})`,
      options: [
        { id: "A", text: `Lá»±a chá»n Ä‘Ã¡p Ã¡n A cá»§a cÃ¢u há»i ${i+1}` },
        { id: "B", text: `Lá»±a chá»n Ä‘Ã¡p Ã¡n B chÃ­nh xÃ¡c phÃ¹ há»£p nháº¥t` },
        { id: "C", text: `Lá»±a chá»n Ä‘Ã¡p Ã¡n C sai lá»‡ch logic` },
        { id: "D", text: `Lá»±a chá»n Ä‘Ã¡p Ã¡n D Ä‘Ã¡nh láº¡c hÆ°á»›ng` }
      ],
      correct_answer: "B",
      explanation: `ÄÃ¢y lÃ  giáº£i thÃ­ch giáº£ láº­p cá»§a cÃ¢u há»i BKT thÃ­ch á»©ng. ÄÃ¡p Ã¡n B lÃ  Ä‘Ã¡p Ã¡n chÃ­nh xÃ¡c nháº¥t vÃ¬ nÃ³ Ä‘Ã¡p á»©ng tiÃªu chÃ­ lÃ½ thuyáº¿t cá»§a ${targetLO}.`,
      bloom_level: bloom,
      skill_id: targetLO,
      difficulty: difficulty,
      difficulty_reason: `Há»c lá»±c cá»§a há»c viÃªn á»Ÿ ${targetLO} Ä‘áº¡t ${(mastery*100).toFixed(0)}%, do Ä‘Ã³ AI phÃ¢n phá»‘i cÃ¢u há»i á»Ÿ Bloom level '${bloom}' vÃ  Ä‘á»™ khÃ³ '${difficulty}'.`,
      source_label: `GiÃ¡o trÃ¬nh ${course.toUpperCase()} TVU (RAG Source)`
    });
  }
  
  return {
    questions,
    ai_assessment: `Há»c sinh Ä‘ang cÃ³ há»c lá»±c phÃ¢n bá»• khÃ´ng Ä‘á»u á»Ÿ mÃ´n há»c. AI Ä‘Ã£ chá»§ Ä‘á»™ng thiáº¿t káº¿ Ä‘á» RAG xoay quanh cÃ¡c ká»¹ nÄƒng yáº¿u nháº¥t Ä‘á»ƒ tá»‘i Æ°u hÃ³a kháº£ nÄƒng Knowledge Tracing.`,
    adaptive_note: `Äá»™ khÃ³ cá»§a bÃ i thi Ä‘Æ°á»£c thay Ä‘á»•i theo real-time BKT.`
  };
}

function normalizeQuizQuestions(questions, payload = {}) {
  return (questions || []).map((q, idx) => {
    if (Array.isArray(q.options)) {
      return {
        id: q.id || idx + 1,
        question: q.question || q.text || `Cau hoi ${idx + 1}`,
        options: q.options,
        correct_answer: q.correct_answer || q.answer || 'A',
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
      correct_answer: q.correct_answer || q.answer || 'A',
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
  document.getElementById('quiz-progress-text').textContent = `CÃ¢u há»i ${quizCurrentIndex + 1} / ${quizQuestions.length}`;
  
  // Metadata & Difficulty Reason
  document.getElementById('quiz-question-reason').textContent = `âœ¨ AI Adaptivity: ${q.difficulty_reason}`;
  
  const metaContainer = document.getElementById('quiz-question-meta');
  metaContainer.innerHTML = `
    <span class="badge badge-info">${q.skill_id}</span>
    <span class="badge badge-warning">${q.bloom_level}</span>
    <span class="badge badge-success">${q.difficulty}</span>
    <span class="badge badge-primary">${q.source_label}</span>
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

function finishQuizTaking() {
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
  document.getElementById('quizResultFraction').textContent = `Báº¡n tráº£ lá»i Ä‘Ãºng ${correctCount} / ${quizQuestions.length} cÃ¢u`;
  
  const gradeLabel = document.getElementById('quizResultGradeLabel');
  if(scorePct >= 75) {
    gradeLabel.textContent = 'Xuáº¥t Sáº¯c! ðŸŽ‰';
    gradeLabel.style.color = 'var(--success)';
  } else if(scorePct >= 50) {
    gradeLabel.textContent = 'Äáº¡t YÃªu Cáº§u ðŸ‘';
    gradeLabel.style.color = 'var(--accent)';
  } else {
    gradeLabel.textContent = 'Cáº§n Cá»‘ Gáº¯ng âš ï¸';
    gradeLabel.style.color = 'var(--danger)';
  }
  
  // AI Feedback Generation
  const feedbackEl = document.getElementById('quizResultFeedback');
  if(scorePct >= 75) {
    feedbackEl.textContent = `Tuyá»‡t vá»i! Báº¡n Ä‘Ã£ chá»©ng minh sá»± náº¯m vá»¯ng xuáº¥t sáº¯c trong chá»§ Ä‘á» nÃ y. Ká»¹ nÄƒng BKT cá»§a cÃ¡c LO liÃªn quan sáº½ Ä‘Æ°á»£c kÃ©o tÄƒng máº¡nh. Báº¡n Ä‘Ã£ sáºµn sÃ ng há»c cÃ¡c bÃ i há»c nÃ¢ng cao tiáº¿p theo.`;
  } else {
    feedbackEl.textContent = `Há»‡ thá»‘ng phÃ¢n tÃ­ch báº¡n váº«n cÃ²n lÃºng tÃºng trong cÃ¡c cÃ¢u há»i thuá»™c má»©c Bloom '${quizQuestions[0].bloom_level}'. Planning Agent sáº½ tá»± Ä‘á»™ng kÃ©o giÃ£n thá»i háº¡n lá»™ trÃ¬nh há»c Ä‘á»ƒ há»— trá»£ báº¡n bá»• sung kiáº¿n thá»©c yáº¿u nÃ y.`;
  }
  
  // Render detailed review list
  const reviewList = document.getElementById('quizReviewQuestionsList');
  reviewList.innerHTML = '';
  quizQuestions.forEach(q => {
    const userAns = quizAnswers[q.id] || 'ChÆ°a tráº£ lá»i';
    const isCorrect = userAns === q.correct_answer;
    const itemClass = isCorrect ? 'correct' : 'wrong';
    const borderLeftColor = isCorrect ? 'var(--success)' : 'var(--danger)';
    
    reviewList.innerHTML += `
      <div class="card" style="border-left: 4px solid ${borderLeftColor}; padding:18px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
          <span class="badge ${isCorrect ? 'badge-success' : 'badge-danger'}">${isCorrect ? 'âœ“ ÄÃºng' : 'âœ— Sai'}</span>
          <span class="badge badge-info">${q.skill_id}</span>
        </div>
        <div style="font-weight:700; font-size:14px; margin-bottom:12px;">${q.question}</div>
        <div style="display:grid; gap:8px; font-size:12.5px; margin-bottom:12px;">
          <div>ðŸ”´ Lá»±a chá»n cá»§a báº¡n: <strong>${userAns}</strong></div>
          <div>ðŸŸ¢ ÄÃ¡p Ã¡n chÃ­nh xÃ¡c: <strong>${q.correct_answer}</strong></div>
        </div>
        <div style="background:var(--bg-secondary); padding:10px 14px; border-radius:8px; font-size:12.5px; line-height:1.5; color:var(--text-muted);">
          <strong>ðŸ“Œ Giáº£i thÃ­ch:</strong> ${q.explanation}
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
    subject: `Quiz AI: ${quizQuestions[0].question.split('vá» ')[1]?.split('.')[0] || 'Kiáº¿n thá»©c thÃ­ch á»©ng'}`,
    grade: `${correctCount} / ${quizQuestions.length}`,
    date: new Date().toLocaleDateString('vi-VN')
  });

  // Update BKT radar chart with new mastery
  try { drawBktRadarChart(currentUser.skill_mastery); } catch(e) { console.warn('Radar draw failed', e); }
}

function backToQuizSetup() {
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// SINH VIÃŠN: 3. LEARNING PATH MAP & PLANNING
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
        document.getElementById('plan-hours-label').textContent = `${plan.total_hours} giá»`;
      }
    } catch(e) { console.warn('Plan fetch failed, using fallback', e); }
  }
  
  // Render timeline steps
  const timeline = document.getElementById('learningPathTimeline');
  timeline.innerHTML = '';
  
  steps.forEach(step => {
    const statusText = step.is_completed ? 'âœ“ HoÃ n thÃ nh' : 'â³ ChÆ°a há»c';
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
            <span>Ká»¹ nÄƒng: <strong>${step.skill_id}</strong></span>
            <span>Æ¯u tiÃªn: <strong>${(step.priority*100).toFixed(0)}%</strong></span>
            <span>Thá»i lÆ°á»£ng: <strong>${step.estimated_hours}h</strong></span>
            <span>Thá»i háº¡n: <strong>${step.deadline}</strong></span>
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
    { day: 3, title: "Lá»›p há»c SOA", type: "p" },
    { day: 5, title: "Ná»™p bÃ i LO1", type: "y" },
    { day: 10, title: "Quiz LO2 REST", type: "r" },
    { day: 14, title: "Lá»›p há»c DBS", type: "p" },
    { day: 18, title: "Ná»™p Assignment CSDL", type: "y" },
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// SINH VIÃŠN: 4. BKT RADAR CHART & RECOMMENDATIONS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
    `<option value="${escapeHtml(row.code)}">${index === 0 ? 'Æ¯u tiÃªn 1 Â· ' : ''}${escapeHtml(row.profile.name)} (${escapeHtml(row.code)}) â€” ${Math.round(row.average * 100)}%</option>`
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
  if(hint) hint.textContent = `${profile.name}: mastery trung bÃ¬nh ${average}%. Ká»¹ nÄƒng yáº¿u nháº¥t: ${profile.skill_names[weakest[0]] || weakest[0]} (${Math.round(weakest[1] * 100)}%).`;
  if(subtitle) subtitle.textContent = `${profile.name} Â· ${Object.keys(profile.mastery).length} ká»¹ nÄƒng/PLO Â· trung bÃ¬nh ${average}%`;
}

function updateStudentProfileFromCourseFallback(courseId, student) {
  const profile = STUDENT_PROGRESS_COURSES[courseId] || STUDENT_PROGRESS_COURSES.SOA;
  const ranked = Object.entries(profile.mastery).sort((a, b) => b[1] - a[1]);
  const format = ([skill, mastery]) => `<li>${escapeHtml(skill)} - ${escapeHtml(profile.skill_names[skill] || skill)} (${Math.round(mastery * 100)}%)</li>`;
  const nameEl = document.getElementById('profileStudentName');
  const emailEl = document.getElementById('profileStudentEmail');
  const strengths = document.getElementById('profileStrengthList');
  const weak = document.getElementById('profileWeakList');
  if(nameEl) nameEl.textContent = student?.name || 'Sinh viÃªn';
  if(emailEl) emailEl.textContent = `${student?.email || getActiveMoodleStudentId()} Â· ${profile.name} Â· mastery ${Math.round(getAverageMastery(profile.mastery) * 100)}%`;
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
      mastery[item.plo_id] = Number(item.student_percent || 0) / 100;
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
  if(nameEl) nameEl.textContent = student.name || fallbackStudent?.name || 'Sinh viÃªn';
  if(emailEl) emailEl.textContent = `${student.student_id || getActiveMoodleStudentId()} Â· ${data?.course?.course_name || 'QLDA_CNTT'} Â· ${summary.correct_questions || 0}/${summary.total_questions || 0} cÃ¢u Ä‘Ãºng`;
  if(avatarEl) avatarEl.textContent = 'SV';

  const strengthList = document.getElementById('profileStrengthList');
  if(strengthList && strengths.length) {
    strengthList.innerHTML = strengths.slice(0, 2).map(item => `<li>${escapeHtml(item.plo_id)} - ${escapeHtml(item.plo_name)} (${item.student_percent}%)</li>`).join('');
  }

  const weakList = document.getElementById('profileWeakList');
  if(weakList && weak.length) {
    weakList.innerHTML = weak.slice(0, 3).map(item => `<li>${escapeHtml(item.plo_id)} - ${escapeHtml(item.plo_name)} (${item.student_percent}%)</li>`).join('');
  }
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value == null ? '' : String(value);
  return div.innerHTML;
}

function renderCompetencyBasis(item) {
  const basis = Array.isArray(item?.competency_basis) ? item.competency_basis : [];
  const related = Array.isArray(item?.related_plos) ? item.related_plos : [];
  const rows = basis.length ? basis : related.map(plo => ({ plo_id: plo, mastery_pct: null, target_pct: 60, gap_pct: null, status: 'review' }));
  if(!rows.length) return '<span style="font-size:11px;color:var(--text-muted);">ChÆ°a cÃ³ PLO liÃªn quan</span>';
  return rows.map(row => {
    const mastery = Number.isFinite(Number(row.mastery_pct)) ? `${Number(row.mastery_pct)}%` : 'Ä‘ang cáº­p nháº­t';
    const target = Number.isFinite(Number(row.target_pct)) ? `${Number(row.target_pct)}%` : '60%';
    const gap = Number.isFinite(Number(row.gap_pct)) ? ` - thiáº¿u ${Number(row.gap_pct)}%` : '';
    const color = row.status === 'weak' ? '#f97316' : '#60a5fa';
    return `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 9px;border:1px solid rgba(15,23,42,.09);border-radius:8px;background:rgba(248,250,252,.75);">
        <span style="font-size:11px;font-weight:800;color:${color};">${escapeHtml(row.plo_id || 'PLO')}</span>
        <span style="font-size:11px;color:var(--text-muted);">Mastery ${escapeHtml(mastery)} / má»¥c tiÃªu ${escapeHtml(target)}${escapeHtml(gap)}</span>
      </div>`;
  }).join('');
}

function renderRankingSignals(item) {
  const signals = item?.ranking_signals || {};
  const labels = {
    competency_gap: 'Khoáº£ng trá»‘ng nÄƒng lá»±c',
    failed_question_match: 'Khá»›p cÃ¢u sai',
    teacher_material_quality: 'Nguá»“n GV/LMS',
    urgency: 'Má»©c Æ°u tiÃªn Ã´n táº­p'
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
  if(courseId === 'SOA') return dbMock.recommendations[currentUser?.student_id || 1001] || dbMock.recommendations[1001] || [];
  const profile = STUDENT_PROGRESS_COURSES[courseId] || STUDENT_PROGRESS_COURSES.SOA;
  const weakest = Object.entries(profile.mastery).sort((a, b) => a[1] - b[1])[0];
  const specs = {
    QLDA_CNTT: { item_id: 'qlda_pert_cpm', title: 'BÃ i há»c PERT/CPM vÃ  Æ°á»›c lÆ°á»£ng dá»± Ã¡n', item_type: 'slide', bloom_level: 'apply', reason: 'Ká»¹ nÄƒng Æ°á»›c lÆ°á»£ng thá»i gian vÃ  chi phÃ­ Ä‘ang tháº¥p nháº¥t trong mÃ´n Quáº£n trá»‹ dá»± Ã¡n CNTT.' },
    DBS: { item_id: 'dbs_query_optimization', title: 'Thá»±c hÃ nh tá»‘i Æ°u truy váº¥n SQL', item_type: 'exercise', bloom_level: 'apply', reason: 'Tá»‘i Æ°u truy váº¥n lÃ  ká»¹ nÄƒng cÃ³ mastery tháº¥p nháº¥t trong mÃ´n CÆ¡ sá»Ÿ dá»¯ liá»‡u.' },
    WEB: { item_id: 'web_dom_practice', title: 'BÃ i thá»±c hÃ nh JavaScript DOM', item_type: 'demo', bloom_level: 'apply', reason: 'JavaScript DOM lÃ  ká»¹ nÄƒng cáº§n Æ°u tiÃªn cáº£i thiá»‡n trong mÃ´n Thiáº¿t káº¿ Web.' }
  };
  const spec = specs[courseId] || specs.QLDA_CNTT;
  const masteryPct = Math.round(weakest[1] * 100);
  const gap = Math.max(0, 70 - masteryPct);
  return [{
    ...spec,
    rank: 1,
    skill_id: weakest[0],
    local_url: `recommendation-resource.html?item=${encodeURIComponent(spec.item_id)}`,
    score: 0.9,
    source: 'LMS demo',
    related_plos: [weakest[0]],
    competency_basis: [{ plo_id: weakest[0], mastery_pct: masteryPct, target_pct: 70, gap_pct: gap, status: masteryPct < 60 ? 'weak' : 'review' }],
    ranking_signals: { competency_gap: Math.min(1, gap / 40), failed_question_match: 0.62, teacher_material_quality: 0.75, urgency: masteryPct < 60 ? 0.88 : 0.64 },
    matched_questions: [{ question_id: `${courseId}_WEAK_01` }]
  }];
}

function getCourseTargetSkills(courseId) {
  const course = Object.values(dbMock.courses).find(c => c.code === String(courseId).toUpperCase());
  return course?.target_skills || Object.keys((STUDENT_PROGRESS_COURSES[courseId] || {}).mastery || {});
}

async function loadTopRagRecommendations(courseId, profile, limit = 5) {
  try {
    const res = await fetch(`${QUIZ_API}/kb/stats`);
    if(!res.ok) return [];
    const stats = await res.json();
    const docs = stats.documents || [];
    const targetSkills = new Set(getCourseTargetSkills(courseId));
    const mastery = profile?.mastery || {};
    const rows = docs
      .filter(doc => {
        const subject = String(doc.subject || '').toUpperCase();
        const skill = String(doc.skill_id || '');
        return subject === String(courseId).toUpperCase() || targetSkills.has(skill);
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
          title: doc.filename || `TÃ i liá»‡u RAG ${doc.doc_id}`,
          item_type: doc.source_type === 'url' ? 'link' : (doc.file_type || 'document'),
          bloom_level: 'Ã”n táº­p',
          skill_id: skill,
          score,
          source: doc.source_type === 'url' ? 'RAG Web Ä‘Ã£ crawl' : 'TÃ i liá»‡u giÃ¡o viÃªn upload',
          source_type: doc.source_type || 'document',
          related_plos: skill ? [skill] : [],
          competency_basis: skill ? [{ plo_id: skill, mastery_pct: masteryPct, target_pct: 70, gap_pct: gapPct, status: masteryPct < 60 ? 'weak' : 'review' }] : [],
          ranking_signals: { competency_gap: Math.min(1, gapPct / 40), failed_question_match: 0.55, teacher_material_quality: 0.96, urgency: masteryPct < 60 ? 0.9 : 0.64 },
          matched_questions: [],
          why_recommended: `Nguá»“n tháº­t trong RAG Ä‘Ã£ Ä‘Æ°á»£c ${doc.source_type === 'url' ? 'crawl tá»« web' : 'giÃ¡o viÃªn upload'}, gáº¯n vá»›i ${skill || 'mÃ´n há»c'} vÃ  cÃ³ ${doc.num_chunks || 0} Ä‘oáº¡n tri thá»©c Ä‘á»ƒ má»Ÿ há»c ngay.`,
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
  let items = getFallbackRecommendationsForCourse(courseId);
  let explanation = `Äang Æ°u tiÃªn há»c liá»‡u cho ${profile.name}, dá»±a trÃªn ká»¹ nÄƒng cÃ³ mastery tháº¥p nháº¥t. Recommendation API/LMS chÆ°a káº¿t ná»‘i nÃªn há»‡ thá»‘ng Ä‘ang dÃ¹ng há»c liá»‡u demo ná»™i bá»™.`;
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
          skill_id: (item.related_plos || []).join(', ') || 'Theo nÄƒng lá»±c yáº¿u',
          bloom_level: item.bloom_level || 'Ã”n táº­p'
        }));
        explanation = `Recommendation Agent Ä‘Ã£ Ä‘á»‘i chiáº¿u ${rec.failed_questions || 0} cÃ¢u tráº£ lá»i sai vá»›i ${rec.materials_analyzed || 0} há»c liá»‡u LMS. CÃ¡ch xáº¿p háº¡ng: khoáº£ng trá»‘ng nÄƒng lá»±c BKT + Ä‘á»™ khá»›p cÃ¢u sai + nguá»“n há»c liá»‡u giÃ¡o viÃªn/LMS + má»©c Æ°u tiÃªn Ã´n táº­p.`;
      }
    } catch(e) { console.warn('Rec fetch failed', e); }
  }

  if(ragItems.length) {
    items = ragItems.map((item, index) => ({ ...item, rank: index + 1 }));
    explanation = `<strong>Top tÃ i liá»‡u tháº­t:</strong> há»‡ thá»‘ng Ä‘ang gá»£i Ã½ ${ragItems.length} tÃ i liá»‡u giÃ¡o viÃªn Ä‘Ã£ upload hoáº·c nguá»“n web Ä‘Ã£ crawl cho ${escapeHtml(profile.name)}. Slide/video demo Ä‘Ã£ Ä‘Æ°á»£c loáº¡i khá»i danh sÃ¡ch khi cÃ³ nguá»“n tháº­t.`;
  }
  
  const container = document.getElementById('studentRecommendationsList');
  container.innerHTML = '';
  window.latestStudentRecommendations = items;
  
  const explanationEl = document.getElementById('recommendationGeneralExplanation');
  if(explanation) {
    explanationEl.innerHTML = explanation.replace(/\n/g, '<br/>');
  }
  
  if(items.length === 0) {
    container.innerHTML = '<div class="empty text-muted">ChÆ°a cÃ³ gá»£i Ã½ nÃ o tá»« cÃ¡c Agents.</div>';
    return;
  }
  
  const icons = { slide: 'SL', document: 'DOC', presentation: 'SL', video: 'VID', exercise: 'EX', quiz: 'QZ', demo: 'DEMO', case_study: 'CS', link: 'LINK' };
  items.forEach(r => {
    const why = r.why_recommended || r.reason || 'Recommendation Agent chá»n há»c liá»‡u nÃ y vÃ¬ phÃ¹ há»£p vá»›i nÄƒng lá»±c Ä‘ang yáº¿u vÃ  dá»¯ liá»‡u há»c táº­p gáº§n nháº¥t.';
    const score = Number.isFinite(Number(r.score)) ? `${Math.round(Number(r.score) * 100)}%` : 'N/A';
    const isQuiz = String(r.item_type || '').toLowerCase() === 'quiz';
    const actionLabel = isQuiz ? 'LÃ m tráº¯c nghiá»‡m' : 'Má»Ÿ tÃ i liá»‡u';
    container.innerHTML += `
      <div class="list-item" style="align-items:flex-start;border-left:4px solid var(--primary-light);padding:16px;gap:14px;cursor:pointer;" onclick="openRecommendationResource('${escapeHtml(r.item_id)}')">
        <div style="width:42px;height:42px;border-radius:10px;background:rgba(56,189,248,.12);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:var(--accent);flex-shrink:0;">${icons[r.item_type] || 'MAT'}</div>
        <div style="flex:1;min-width:0;display:grid;gap:10px;">
          <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
            <div>
              <div style="font-size:14px;font-weight:800;color:var(--text-primary);line-height:1.35;">#${r.rank || ''} ${escapeHtml(r.title)}</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Nguá»“n: ${escapeHtml(r.source || 'recommendation_agent')} - Ká»¹ nÄƒng/PLO: ${escapeHtml(r.skill_id || '')}</div>
            </div>
            <div style="font-size:11px;font-weight:800;color:var(--accent);white-space:nowrap;">Score ${score}</div>
          </div>
          <div style="display:grid;gap:6px;">${renderRankingSignals(r)}</div>
          <div style="font-size:11.5px;color:var(--accent);font-weight:700;">Bloom Level: ${escapeHtml(r.bloom_level)} - Khá»›p ${(r.matched_questions || []).length} cÃ¢u sai gáº§n nháº¥t</div>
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
    alert('KhÃ´ng tÃ¬m tháº¥y há»c liá»‡u trong danh sÃ¡ch hiá»‡n táº¡i.');
    return;
  }

  if(String(item.item_type || '').toLowerCase() === 'quiz') {
    toast('ÄÃ£ chuyá»ƒn sang mÃ n bÃ i kiá»ƒm tra Ä‘á»ƒ táº¡o tráº¯c nghiá»‡m theo skill Ä‘Æ°á»£c gá»£i Ã½.', 'info');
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
    showLearningResourceModal(item, '', `<div style="line-height:1.7;color:var(--text-secondary);padding:18px;border:1px dashed var(--border);border-radius:12px;background:var(--surface);"><strong>ChÆ°a cÃ³ tá»‡p há»c liá»‡u Ä‘á»ƒ má»Ÿ.</strong><br>Recommendation Agent má»›i táº¡o gá»£i Ã½ tá»« nÄƒng lá»±c yáº¿u, nhÆ°ng giáº£ng viÃªn/LMS chÆ°a cung cáº¥p URL hoáº·c tá»‡p tÆ°Æ¡ng á»©ng vá»›i mÃ£ <code>${escapeHtml(item.item_id)}</code>.</div>`);
    return;
  }

  const cleanUrl = url.split('?')[0].toLowerCase();
  let viewer = '';
  const isTextFile = /\.(txt|md|csv|json|js|py|html|css|log|xml)$/i.test(cleanUrl);

  if(isTextFile) {
    try {
      showLearningResourceModal(item, url, `<div style="padding:30px;text-align:center;color:var(--text-muted);">Äang táº£i ná»™i dung vÄƒn báº£n...</div>`);
      const res = await fetch(url);
      if(!res.ok) throw new Error('Fetch failed');
      const text = await res.text();
      viewer = `<div style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;overflow:auto;padding:16px;white-space:pre-wrap;font-family:monospace;font-size:13px;color:#333;line-height:1.6;">${escapeHtml(text)}</div>`;
      showLearningResourceModal(item, url, viewer);
      return;
    } catch(e) {
      viewer = `<iframe src="${escapeHtml(url)}" title="${escapeHtml(item.title || 'TÃ i liá»‡u')}" style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
    }
  } else if(cleanUrl.endsWith('.pdf')) {
    viewer = `<iframe src="${escapeHtml(url)}" title="${escapeHtml(item.title || 'TÃ i liá»‡u')}" style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
  } else if(/\.(png|jpg|jpeg|webp|gif)$/i.test(cleanUrl)) {
    viewer = `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.title || 'TÃ i liá»‡u')}" style="max-width:100%;max-height:72vh;display:block;margin:0 auto;border-radius:12px;border:1px solid var(--border);">`;
  } else if(/\.(mp4|webm|ogg)$/i.test(cleanUrl)) {
    viewer = `<video src="${escapeHtml(url)}" controls style="width:100%;max-height:72vh;border-radius:12px;background:#000;"></video>`;
  } else {
    viewer = `<iframe src="${escapeHtml(url)}" title="${escapeHtml(item.title || 'TÃ i liá»‡u')}" style="width:100%;height:72vh;border:1px solid var(--border);border-radius:12px;background:white;"></iframe>`;
  }

  showLearningResourceModal(item, url, viewer);
}

async function openRagRecommendationResource(item, docId) {
  try {
    const res = await fetch(`${QUIZ_API}/documents/${encodeURIComponent(docId)}/content`);
    if(!res.ok) throw new Error('KhÃ´ng Ä‘á»c Ä‘Æ°á»£c ná»™i dung RAG');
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
      fileViewer = `<div style="padding:16px;border:1px dashed var(--border);border-radius:12px;background:var(--surface);color:var(--text-muted);">Nguá»“n nÃ y khÃ´ng cÃ³ tá»‡p gá»‘c Ä‘á»ƒ má»Ÿ trá»±c tiáº¿p. Báº¡n váº«n cÃ³ thá»ƒ Ä‘á»c báº£n há»c liá»‡u hoÃ n chá»‰nh do AI tá»•ng há»£p.</div>`;
    }
    const viewer = `
      <style>
        .rag-study-guide h2 { margin:0 0 10px; font-size:18px; color:var(--text-primary); }
        .rag-study-guide h3 { margin:18px 0 6px; font-size:14px; color:var(--accent); }
        .rag-study-guide p { margin:0 0 10px; color:var(--text-secondary); line-height:1.65; white-space:pre-wrap; }
        .rag-study-guide ul, .rag-study-guide ol { margin:8px 0 14px 20px; color:var(--text-secondary); line-height:1.65; }
        .rag-study-guide section { padding-bottom:10px; border-bottom:1px solid rgba(148,163,184,.22); }
        .rag-study-guide section:last-child { border-bottom:0; }
      </style>
      <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,.85fr);gap:14px;align-items:start;">
        <div>${fileViewer}</div>
        <div style="padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--surface);max-height:54vh;overflow:auto;">
          ${data.study_guide_html || '<p>ChÆ°a cÃ³ báº£n há»c nhanh.</p>'}
        </div>
      </div>
    `;
    showLearningResourceModal({ ...item, title: item.title || doc.filename, skill_id: item.skill_id || doc.skill_id, related_plos: item.related_plos || [doc.skill_id].filter(Boolean) }, publicUrl, viewer);
  } catch(e) {
    showLearningResourceModal(item, '', `<div style="line-height:1.7;color:var(--text-secondary);padding:18px;border:1px dashed var(--border);border-radius:12px;background:var(--surface);"><strong>KhÃ´ng má»Ÿ Ä‘Æ°á»£c ná»™i dung RAG.</strong><br>${escapeHtml(e.message || 'Lá»—i khÃ´ng xÃ¡c Ä‘á»‹nh')}</div>`);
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
          <div style="font-size:16px;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.title || 'Há»c liá»‡u Ä‘á» xuáº¥t')}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">${escapeHtml((item.related_plos || []).join(', ') || item.skill_id || 'Theo nÄƒng lá»±c yáº¿u')}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-shrink:0;">
          ${url ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(url)}" target="_blank" rel="noopener">Má»Ÿ tab má»›i</a>` : ''}
          ${url ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(url)}" download>Táº£i xuá»‘ng</a>` : ''}
          <button class="btn btn-secondary btn-sm" onclick="document.getElementById('learningResourceModal')?.remove()">ÄÃ³ng</button>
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
    text = `ðŸ¤– **Giáº£i thÃ­ch tá»« TÃ¡c nhÃ¢n XAI (Explainable AI):**\n\nHá»‡ thá»‘ng Ä‘á» xuáº¥t tÃ i liá»‡u nÃ y vÃ¬ má»©c náº¯m vá»¯ng Bayesian Knowledge Tracing cá»§a báº¡n á»Ÿ LO2 hiá»‡n lÃ  28%, á»Ÿ ngÆ°á»¡ng ráº¥t nguy cÆ¡ (< 40%). TÃ i liá»‡u dáº¡ng 'Slide' khá»›p 45% vá»›i Phong cÃ¡ch há»c táº­p Visual cá»§a báº¡n. Trá»ng sá»‘ xáº¿p háº¡ng Ä‘áº¡t 0.95.`;
  }
  
  alert(text);
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// SINH VIÃŠN: 5. EARLY WARNING & CHATBOT
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadStudentAlertsAndChat() {
  const sid = currentUser.student_id || 1001;
  let riskObj = {
    risk_level: "MEDIUM",
    risk_score: 0.45,
    at_risk_skills: ["soa_LO2"],
    suggested_action: "ðŸ”´ NGUY Cáº¤P: HÃ£y Ã´n táº­p ngay LO2."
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
  badge.textContent = `Nguy cÆ¡: ${riskObj.risk_level}`;
  badge.className = `badge ${levelClass}`;
  
  // Set causes
  const causes = document.getElementById('riskCausesList');
  causes.innerHTML = '';
  if(riskObj.risk_score >= 0.7) {
    causes.innerHTML += `<div>â€¢ BKT Mastery tháº¥p nghiÃªm trá»ng trÃªn 2/4 LO.</div>`;
    causes.innerHTML += `<div>â€¢ KhÃ´ng ná»™p bÃ i táº­p > 7 ngÃ y.</div>`;
  } else if(riskObj.risk_score >= 0.4) {
    causes.innerHTML += `<div>â€¢ Ká»¹ nÄƒng LO2 (REST API) dÆ°á»›i 30% (má»©c bÃ¡o Ä‘á»™ng Ä‘á»).</div>`;
    causes.innerHTML += `<div>â€¢ CÃ³ Ä‘iá»ƒm sá»‘ quiz dÆ°á»›i 5.0 gáº§n Ä‘Ã¢y.</div>`;
  } else {
    causes.innerHTML += `<div>â€¢ KhÃ´ng phÃ¡t hiá»‡n yáº¿u tá»‘ nguy cÆ¡ rá»›t mÃ´n.</div>`;
  }
  
  // Set suggestions
  const suggestions = document.getElementById('riskSuggestionsList');
  suggestions.innerHTML = '';
  if(riskObj.risk_score >= 0.4) {
    suggestions.innerHTML += `<div>â€¢ Nháº¥p vÃ o 'Quiz AI ThÃ­ch á»©ng' Ä‘á»ƒ Ã´n luyá»‡n láº¡i LO2.</div>`;
    suggestions.innerHTML += `<div>â€¢ Tham kháº£o slide bÃ i giáº£ng gá»£i Ã½ trong Dashboard.</div>`;
  } else {
    suggestions.innerHTML += `<div>â€¢ Tiáº¿p tá»¥c hoÃ n thÃ nh tá»‘t cÃ¡c bÃ i há»c theo tiáº¿n trÃ¬nh.</div>`;
  }
}

// AI Assistant Chatbot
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
      causes: getElementText('riskCausesList') ? getElementText('riskCausesList').split('â€¢').map(s => s.trim()).filter(Boolean) : [],
      suggestions: getElementText('riskSuggestionsList') ? getElementText('riskSuggestionsList').split('â€¢').map(s => s.trim()).filter(Boolean) : []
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
  const weak = ctx.student_model.weakest_skill || 'ká»¹ nÄƒng yáº¿u nháº¥t';
  const mastery = ctx.student_model.weakest_mastery_pct;
  const recs = ctx.recommendations.map(r => r.title).filter(Boolean).slice(0, 3);
  return [
    `MÃ¬nh tráº£ lá»i theo dá»¯ liá»‡u hiá»‡n cÃ³ tá»« cÃ¡c agent: Student Model Ä‘ang bÃ¡o ${weak} á»Ÿ má»©c ${mastery}%.`,
    ctx.monitoring.risk_score ? `Monitoring Agent ghi nháº­n ${ctx.monitoring.risk_level || 'nguy cÆ¡ há»c táº­p'} vá»›i risk score ${ctx.monitoring.risk_score}.` : '',
    ctx.planning.summary ? `Planning Agent láº­p lá»™ trÃ¬nh: ${ctx.planning.summary}` : '',
    recs.length ? `Recommendation/RAG Agent gá»£i Ã½ tÃ i liá»‡u: ${recs.join('; ')}.` : '',
    'Báº¡n nÃªn há»c Ä‘Ãºng ká»¹ nÄƒng Ä‘ang yáº¿u trÆ°á»›c, sau Ä‘Ã³ lÃ m quiz thÃ­ch á»©ng Ä‘á»ƒ cáº­p nháº­t láº¡i BKT.'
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
    'plo', 'bkt', 'mastery', 'ky nang', 'nang luc', 'quiz', 'kiem tra',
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
    return 'ChÃ o báº¡n! MÃ¬nh lÃ  trá»£ lÃ½ há»c táº­p TVU. Báº¡n muá»‘n há»i vá» mÃ´n há»c, tÃ i liá»‡u, lá»™ trÃ¬nh Ã´n táº­p, quiz hay má»©c mastery/BKT nÃ o?';
  }
  if(intent === 'thanks') {
    return 'KhÃ´ng cÃ³ gÃ¬ nha. Khi cáº§n giáº£i thÃ­ch bÃ i há»c, tÃ¬m tÃ i liá»‡u RAG hoáº·c xem ká»¹ nÄƒng nÃ o cáº§n Ã´n trÆ°á»›c, báº¡n cá»© há»i mÃ¬nh.';
  }
  return 'MÃ¬nh cáº§n báº¡n há»i rÃµ hÆ¡n má»™t chÃºt vá» ná»™i dung há»c táº­p nhÃ©, vÃ­ dá»¥: "REST khÃ¡c SOAP tháº¿ nÃ o?", "TÃ´i yáº¿u PLO nÃ o?", hoáº·c "Gá»£i Ã½ tÃ i liá»‡u Ã´n PLO3".';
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
  if(!res.ok) throw new Error(`AI chat API lá»—i ${res.status}`);
  const payload = await res.json();
  let answer = payload.reply || buildAgentAwareFallbackReply(question);
  if(Array.isArray(payload.sources) && payload.sources.length) {
    answer += '\n\nNguá»“n Ä‘Ã£ dÃ¹ng:';
    payload.sources.slice(0, 3).forEach((src, idx) => {
      answer += `\n${idx + 1}. ${src.title || src.source_type}`;
    });
  }
  return answer;
}

function buildLocalLearningCoachReply(question) {
  const intent = classifyChatIntent(question);
  if(intent !== 'learning') return buildSmallTalkReply(intent);
  const lower = question.toLowerCase();
  if(lower.includes('thiáº¿t káº¿ web') || lower.includes('thiet ke web') || lower.includes('html') || lower.includes('css') || lower.includes('javascript')) {
    return [
      'MÃ´n Thiáº¿t káº¿ Web thÆ°á»ng nÃªn bá»• sung theo 4 nhÃ³m nÄƒng lá»±c:',
      '',
      '1. Ná»n táº£ng giao diá»‡n: HTML semantic, CSS layout, Flexbox/Grid, responsive cho mobile.',
      '2. TÆ°Æ¡ng tÃ¡c phÃ­a client: JavaScript cÆ¡ báº£n, DOM, form validation, fetch API.',
      '3. Tráº£i nghiá»‡m ngÆ°á»i dÃ¹ng: bá»‘ cá»¥c rÃµ, mÃ u sáº¯c nháº¥t quÃ¡n, accessibility, kiá»ƒm tra lá»—i hiá»ƒn thá»‹.',
      '4. Sáº£n pháº©m thá»±c hÃ nh: lÃ m má»™t trang/á»©ng dá»¥ng nhá» cÃ³ Ä‘Äƒng nháº­p, danh sÃ¡ch dá»¯ liá»‡u, form thÃªm/sá»­a/xÃ³a vÃ  deploy demo.',
      '',
      'Náº¿u báº¡n Ä‘ang yáº¿u pháº§n nÃ o, hÃ£y gá»­i mÃ¬nh tÃªn bÃ i hoáº·c áº£nh mÃ n hÃ¬nh, mÃ¬nh sáº½ chia lá»™ trÃ¬nh Ã´n theo tá»«ng bÆ°á»›c.'
    ].join('\n');
  }
  if(lower.includes('soa')) {
    return 'SOA lÃ  kiáº¿n trÃºc hÆ°á»›ng dá»‹ch vá»¥: há»‡ thá»‘ng Ä‘Æ°á»£c tÃ¡ch thÃ nh cÃ¡c dá»‹ch vá»¥ Ä‘á»™c láº­p, giao tiáº¿p qua chuáº©n nhÆ° HTTP/SOAP/REST, giÃºp tÃ¡i sá»­ dá»¥ng vÃ  tÃ­ch há»£p tá»‘t hÆ¡n.';
  }
  if(lower.includes('rest') && lower.includes('soap')) {
    return 'REST nháº¹, thÆ°á»ng dÃ¹ng HTTP + JSON, phÃ¹ há»£p web/mobile hiá»‡n Ä‘áº¡i. SOAP cháº·t cháº½ hÆ¡n, dÃ¹ng XML vÃ  cÃ¡c chuáº©n WS-*, phÃ¹ há»£p há»‡ thá»‘ng enterprise cáº§n há»£p Ä‘á»“ng giao tiáº¿p rÃµ.';
  }
  return buildAgentAwareFallbackReply(question);
}

function formatCoachAnswer(payload, originalQuestion) {
  const data = payload?.data || payload || {};
  let answer = data.answer || data.response || data.message || buildLocalLearningCoachReply(originalQuestion);
  const followUps = data.follow_up_questions || data.followups || [];
  const resources = data.suggested_resources || data.resources || [];

  if(Array.isArray(resources) && resources.length) {
    answer += '\n\nTÃ i liá»‡u nÃªn xem:';
    resources.slice(0, 3).forEach((res, idx) => {
      answer += `\n${idx + 1}. ${res.title || res.name || 'Há»c liá»‡u Ä‘á» xuáº¥t'}${res.type ? ` (${res.type})` : ''}`;
    });
  }
  if(Array.isArray(followUps) && followUps.length) {
    answer += '\n\nBáº¡n cÃ³ thá»ƒ há»i tiáº¿p:';
    followUps.slice(0, 3).forEach((q, idx) => {
      answer += `\n${idx + 1}. ${q}`;
    });
  }
  return answer;
}

async function sendChatMessage() {
  const input = document.getElementById('chatMessageInput');
  const txt = input.value.trim();
  if(!txt) return;
  const intent = classifyChatIntent(txt);
  
  input.value = '';
  const container = document.getElementById('chatbotMessagesContainer');
  
  // Append user bubble
  container.innerHTML += `<div class="chat-bubble user">${escapeHtml(txt)}</div>`;
  container.scrollTop = container.scrollHeight;

  if(intent !== 'learning') {
    const answer = buildSmallTalkReply(intent);
    container.innerHTML += `<div class="chat-bubble bot">${escapeHtml(answer).replace(/\n/g, '<br/>')}</div>`;
    container.scrollTop = container.scrollHeight;
    return;
  }
  
  container.innerHTML += `<div class="chat-bubble bot" id="chatBotThinking">â³ Trá»£ lÃ½ AI Ä‘ang tra cá»©u cÆ¡ sá»Ÿ tri thá»©c (RAG)...</div>`;
  container.scrollTop = container.scrollHeight;

  let answer = '';
  try {
    answer = await askAgentAwareChat(txt);
  } catch(e) {
    console.warn('AI chat API failed', e);
    answer = buildLocalLearningCoachReply(txt);
  }

  const thinking = document.getElementById('chatBotThinking');
  if(thinking) thinking.remove();
  
  container.innerHTML += `<div class="chat-bubble bot">${escapeHtml(answer).replace(/\n/g, '<br/>')}</div>`;
  container.scrollTop = container.scrollHeight;
}

function clearChatMessages() {
  const container = document.getElementById('chatbotMessagesContainer');
  container.innerHTML = '<div class="chat-bubble bot">Xin chÃ o! MÃ¬nh Ä‘Ã£ lÃ m má»›i cuá»™c há»™i thoáº¡i. HÃ£y há»i mÃ¬nh báº¥t ká»³ cÃ¢u há»i nÃ o liÃªn quan Ä‘áº¿n mÃ´n há»c nhÃ©!</div>';
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// GIáº¢NG VIÃŠN: 9. LECTURER DASHBOARD & CHART DRAWING
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
  const ploMap = new Map();
  valid.forEach(({ dashboard }) => {
    (dashboard.radar || []).forEach(row => {
      const prev = ploMap.get(row.plo_id) || { plo_id: row.plo_id, plo_name: row.plo_name, total: 0, count: 0, class_percent: row.class_percent || 0 };
      prev.total += Number(row.student_percent || 0);
      prev.count += 1;
      prev.class_percent = Number(row.class_percent || prev.class_percent || 0);
      ploMap.set(row.plo_id, prev);
    });
  });

  const ploStats = Array.from(ploMap.values()).map(row => ({
    plo_id: row.plo_id,
    plo_name: row.plo_name,
    avg_percent: row.count ? Math.round((row.total / row.count) * 10) / 10 : 0,
    class_percent: row.class_percent,
  })).sort((a, b) => a.plo_id.localeCompare(b.plo_id));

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
    ploStats,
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
    { value: 'all', label: `Táº¥t cáº£ lá»›p (${classIds.length || 1} lá»›p)` },
    ...classIds.map(classId => {
      const count = dataset.students.filter(s => s.class_id === classId).length;
      return { value: classId, label: `${classId} - ${count} sinh viÃªn` };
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

  const ploMap = new Map();
  students.forEach(student => {
    (student.dashboard?.radar || []).forEach(row => {
      const prev = ploMap.get(row.plo_id) || { plo_id: row.plo_id, plo_name: row.plo_name, total: 0, count: 0, class_percent: 0 };
      prev.total += Number(row.student_percent || 0);
      prev.count += 1;
      ploMap.set(row.plo_id, prev);
    });
  });

  const ploStats = Array.from(ploMap.values()).map(row => ({
    plo_id: row.plo_id,
    plo_name: row.plo_name,
    avg_percent: row.count ? Math.round((row.total / row.count) * 10) / 10 : 0,
    class_percent: row.count ? Math.round((row.total / row.count) * 10) / 10 : 0,
  })).sort((a, b) => a.plo_id.localeCompare(b.plo_id));

  const classIds = new Set(students.map(s => s.class_id).filter(Boolean));
  return {
    ...dataset,
    selected_class_id: classId,
    students,
    ploStats,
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
    const label = scoped.selected_class_id === 'all' ? 'táº¥t cáº£ lá»›p phá»¥ trÃ¡ch' : `lá»›p ${scoped.selected_class_id}`;
    summary.textContent = `Äang xem ${label}: ${scoped.total_students} sinh viÃªn, trung bÃ¬nh ${scoped.avg_percent || 0}%, nguy cÆ¡ cao ${scoped.high_risk}.`;
  }
  updateTeacherStatCards(scoped || { class_count: 0, total_students: 0, avg_percent: 0, high_risk: 0 });
  teacherStudentCache = scoped?.students || [];
  drawTeacherLineChart(scoped?.ploStats || []);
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

function drawTeacherLineChart(ploStats = []) {
  const canvas = document.getElementById('classAnalyticsCanvas');
  if(!canvas) return;
  const { ctx, width, height } = prepareCanvas(canvas, null, 240);
  const styles = getComputedStyle(document.documentElement);
  const textMuted = styles.getPropertyValue('--text-muted').trim() || '#64748b';
  const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#0f172a';
  
  const padding = 35;
  const w = width - 2 * padding;
  const h = height - 2 * padding;
  const data = ploStats.length ? ploStats : [];
  
  ctx.font = '12px Outfit, sans-serif';
  ctx.fillStyle = textPrimary;
  ctx.fillText('Tá»· lá»‡ thÃ nh tháº¡o trung bÃ¬nh theo PLO (%)', padding, 18);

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
    ctx.fillText('Äang táº£i dá»¯ liá»‡u BKT tá»« Moodle...', width / 2, height / 2);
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
    ctx.fillText(row.plo_id, x + barW / 2, height - padding + 16);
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
  ctx.fillText('ThÃ nh tháº¡o BKT', cx, cy - 4);
  ctx.fillStyle = textMuted;
  ctx.font = '11px Outfit, sans-serif';
  ctx.fillText(`${students.length || 0} sinh viÃªn`, cx, cy + 14);
  ctx.textAlign = 'left';
  [['Tá»‘t', low, colors[0]], ['Cáº§n theo dÃµi', medium, colors[1]], ['Nguy cÆ¡', high, colors[2]]].forEach((item, idx) => {
    const y = height - 46 + idx * 15;
    ctx.fillStyle = item[2];
    ctx.fillRect(12, y - 8, 10, 10);
    ctx.fillStyle = textMuted;
    ctx.fillText(`${item[0]}: ${item[1]}`, 28, y);
  });
}

function updateTeacherSkillSelect(ploStats = []) {
  const select = document.getElementById('teacherSkillBarSelect');
  if(!select) return;
  const current = select.value || 'overall';
  const options = [
    { value: 'overall', label: 'Tá»•ng há»£p' },
    ...ploStats.map(row => ({
      value: row.plo_id,
      label: `${row.plo_id} - ${row.plo_name || 'Ká»¹ nÄƒng'}`
    }))
  ];
  select.innerHTML = options.map(opt => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`).join('');
  select.value = options.some(opt => opt.value === current) ? current : 'overall';
}

function drawTeacherStudentSkillChart(dataset) {
  const canvas = document.getElementById('teacherStudentSkillCanvas');
  if(!canvas) return;

  const students = dataset?.students || [];
  updateTeacherSkillSelect(dataset?.ploStats || []);

  const select = document.getElementById('teacherSkillBarSelect');
  const selectedPlo = select?.value || 'overall';
  const selectedStat = (dataset?.ploStats || []).find(row => row.plo_id === selectedPlo);
  const rows = students.map(student => {
    const radarRow = (student.dashboard?.radar || []).find(row => row.plo_id === selectedPlo);
    const value = selectedPlo === 'overall'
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
  const avgValue = selectedPlo === 'overall'
    ? Number(dataset?.avg_percent || 0)
    : Number(selectedStat?.avg_percent || 0);
  if(summary) {
    const title = selectedPlo === 'overall' ? 'Tá»•ng há»£p lá»›p' : `${selectedPlo} - ${selectedStat?.plo_name || 'Ká»¹ nÄƒng'}`;
    summary.innerHTML = `
      <span><i class="student-skill-chart-dot" style="background:#059669;"></i>Äáº¡t tá»‘t â‰¥ 70%</span>
      <span><i class="student-skill-chart-dot" style="background:#f59e0b;"></i>Cáº§n theo dÃµi 50-69%</span>
      <span><i class="student-skill-chart-dot" style="background:#e11d48;"></i>Nguy cÆ¡ &lt; 50%</span>
      <span>${escapeHtml(title)}: trung bÃ¬nh ${Math.round(avgValue)}%</span>
    `;
  }

  const pad = { top: 34, right: 24, bottom: 78, left: 48 };
  const plotW = chartWidth - pad.left - pad.right;
  const plotH = chartHeight - pad.top - pad.bottom;

  ctx.fillStyle = textPrimary;
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px Outfit, sans-serif';
  ctx.fillText(selectedPlo === 'overall' ? 'Tá»· lá»‡ hoÃ n thÃ nh tá»•ng há»£p theo sinh viÃªn (%)' : `Má»©c thÃ nh tháº¡o ${selectedPlo} theo tá»«ng sinh viÃªn (%)`, pad.left, 18);

  if(!rows.length) {
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'center';
    ctx.font = '13px Outfit, sans-serif';
    ctx.fillText('Äang táº£i dá»¯ liá»‡u sinh viÃªn...', chartWidth / 2, chartHeight / 2);
    return;
  }

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.10)';
  ctx.fillStyle = textMuted;
  ctx.font = '10px Outfit, sans-serif';
  ctx.textAlign = 'right';
  [0, 25, 50, 75, 100].forEach(tick => {
    const y = pad.top + plotH - (tick / 100) * plotH;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(chartWidth - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${tick}%`, pad.left - 8, y + 3);
  });

  const avgY = pad.top + plotH - (avgValue / 100) * plotH;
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
  const barW = Math.max(18, Math.min(32, (plotW - gap * (rows.length - 1)) / rows.length));
  rows.forEach((row, i) => {
    const x = pad.left + i * (barW + gap);
    const barH = (row.value / 100) * plotH;
    const y = pad.top + plotH - barH;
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
  ctx.lineTo(pad.left, pad.top + plotH);
  ctx.lineTo(chartWidth - pad.right, pad.top + plotH);
  ctx.stroke();
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// GIáº¢NG VIÃŠN: 11. STUDENT ANALYTICS & STUDENT LIST
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadTeacherStudentsManager() {
  const container = document.getElementById('teacherStudentsListContainer');
  container.innerHTML = '<div class="text-muted">Äang táº£i danh sÃ¡ch sinh viÃªn tá»« Moodle...</div>';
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
    container.innerHTML = '<div class="empty text-muted">ChÆ°a táº£i Ä‘Æ°á»£c dá»¯ liá»‡u sinh viÃªn tháº­t.</div>';
    return;
  }
  students.forEach(s => {
    const riskClass = { HIGH: 'badge-danger', MEDIUM: 'badge-warning', LOW: 'badge-success' }[s.risk_level] || 'badge-success';
    container.innerHTML += `
      <div class="list-item" style="cursor:pointer;" onclick="selectStudentAsTeacher('${escapeHtml(s.student_id)}')">
        <div style="flex:1;">
          <div style="font-weight:700; font-size:13.5px;">${escapeHtml(s.name)}</div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(s.student_id)} Â· ${escapeHtml(s.class_id || '')} Â· ${s.correct_questions}/${s.total_questions} cÃ¢u Ä‘Ãºng</div>
        </div>
        <span class="badge ${riskClass}">${s.risk_level}</span>
      </div>
    `;
  });
}

async function selectStudentAsTeacher(studentId) {
  const container = document.getElementById('teacherStudentAnalyticsContainer');
  container.innerHTML = '<div class="empty text-muted">Äang táº£i radar ká»¹ nÄƒng sinh viÃªn...</div>';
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
    container.innerHTML = '<div class="empty text-muted">KhÃ´ng cÃ³ dá»¯ liá»‡u BKT cho sinh viÃªn nÃ y.</div>';
    return;
  }
  const radarRows = (s.dashboard.radar || []).map(row => ({
    skill_id: row.plo_id,
    skill_name: row.plo_name,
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
        <h2 style="font-size:18px; font-weight:800; color:var(--text-primary);">ðŸ‘¤ ${escapeHtml(s.name)} (MSSV: ${escapeHtml(s.student_id)})</h2>
        <p style="font-size:12.5px; color:var(--text-muted);">Lá»›p: <strong>${escapeHtml(s.class_id || '--')}</strong> Â· Äiá»ƒm: <strong>${s.score_10}/10</strong> Â· ÄÃºng: <strong>${s.correct_questions}/${s.total_questions}</strong></p>
      </div>
      <span class="badge ${s.risk_level === 'HIGH' ? 'badge-danger' : s.risk_level === 'MEDIUM' ? 'badge-warning' : 'badge-success'}">Má»©c nguy cÆ¡: ${s.risk_level}</span>
    </div>
    
    <div style="font-weight:700; font-size:13px; color:var(--accent); text-transform:uppercase; margin-bottom:12px;">ðŸŽ¯ Radar ká»¹ nÄƒng tá»«ng sinh viÃªn:</div>
    <div id="teacherStudentRadar" style="min-height:280px;display:flex;align-items:center;justify-content:center;margin-bottom:18px;"></div>

    <div style="font-weight:700; font-size:13px; color:var(--accent); text-transform:uppercase; margin-bottom:12px;">ðŸ“Š Bayesian Knowledge Mastery (BKT):</div>
    <div style="margin-bottom:20px;">${bktRows}</div>
    
    <div style="font-weight:700; font-size:13px; color:var(--accent); text-transform:uppercase; margin-bottom:12px;">ðŸŽ¥ Heatmap Hoáº¡t Ä‘á»™ng BÃ i giáº£ng (Video dwell-time):</div>
    <div class="heatmap" style="margin-bottom:20px;">
      ${Array.from({length: 24}).map((_, i) => {
        const val = i === 4 || i === 8 || i === 12 || i === 16 ? 80 : i === 15 || i === 20 ? 40 : 10;
        const color = val === 80 ? '#e11d48' : val === 40 ? '#f59e0b' : 'rgba(255,255,255,0.04)';
        return `<div class="heatmap-cell" style="background:${color};" data-tip="PhÃºt ${i+1}: dwell-time ${val}s"></div>`;
      }).join('')}
    </div>
    
    <div style="display:flex; gap:12px;">
      <button class="btn btn-primary btn-sm" onclick="alert('ÄÃ£ gá»­i thÃ´ng bÃ¡o giao bÃ i táº­p trá»±c tiáº¿p Ä‘áº¿n tÃ i khoáº£n sinh viÃªn!')">âœ‰ Gá»­i bÃ i táº­p cÃ¡ nhÃ¢n</button>
      <button class="btn btn-secondary btn-sm" onclick="switchPage('intervention')">ðŸ’‰ Trung tÃ¢m can thiá»‡p</button>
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
    el.innerHTML = '<div class="empty text-muted">KhÃ´ng cÃ³ dá»¯ liá»‡u radar.</div>';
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
      <text x="16" y="24" fill="#0ea5e9" font-size="12" font-weight="800">Lá»›p</text>
      <text x="68" y="24" fill="#f59e0b" font-size="12" font-weight="800">Sinh viÃªn</text>
    </svg>
  `;
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// GIáº¢NG VIÃŠN: 10. COURSE & DATA MANAGEMENTS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function loadTeacherContentManagement() {
  // Populate course selects
  const courseSel = document.getElementById('teacherDocCourseSelect');
  courseSel.innerHTML = '';
  const allowedCourses = new Set(currentUser?.allowed_courses || []);
  const courses = Object.values(dbMock.courses).filter(c => currentRole === 'admin' || !allowedCourses.size || allowedCourses.has(c.code));
  courses.forEach(c => {
    courseSel.innerHTML += `<option value="${c.code}">${c.code} â€¢ ${c.name}</option>`;
  });
  if (!courseSel.options.length) {
    Object.values(dbMock.courses).forEach(c => {
      courseSel.innerHTML += `<option value="${c.code}">${c.code} â€¢ ${c.name}</option>`;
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
    PLO1: 'Láº­p káº¿ hoáº¡ch dá»± Ã¡n', PLO2: 'Quáº£n lÃ½ pháº¡m vi vÃ  rá»§i ro', PLO3: 'Æ¯á»›c lÆ°á»£ng thá»i gian vÃ  chi phÃ­', PLO4: 'Theo dÃµi tiáº¿n Ä‘á»™',
    soa_LO1: 'Service Basics', soa_LO2: 'REST API', soa_LO3: 'SOAP Services', soa_LO4: 'Microservices',
    dbs_LO1: 'MÃ´ hÃ¬nh dá»¯ liá»‡u', dbs_LO2: 'SQL', dbs_LO3: 'Tá»‘i Æ°u truy váº¥n', dbs_LO4: 'Giao dá»‹ch vÃ  phá»¥c há»“i',
    web_LO1: 'HTML ngá»¯ nghÄ©a', web_LO2: 'CSS responsive', web_LO3: 'JavaScript DOM', web_LO4: 'Kháº£ nÄƒng truy cáº­p'
  };
  const skills = course?.target_skills || [];
  const docOptions = [
    `<option value="__auto__" selected>AI tá»± phÃ¢n tÃ­ch LO tá»« tÃ i liá»‡u</option>`,
    ...skills.map(skill => `<option value="${escapeHtml(skill)}">${escapeHtml(skill)} â€“ ${escapeHtml(names[skill] || skill)}</option>`)
  ].join('');
  const urlOptions = [
    `<option value="__auto__" selected>AI tá»± phÃ¢n tÃ­ch LO khi crawl</option>`,
    ...skills.map(skill => `<option value="${escapeHtml(skill)}">${escapeHtml(skill)} â€“ ${escapeHtml(names[skill] || skill)}</option>`)
  ].join('');
  if(docSelect) docSelect.innerHTML = docOptions;
  if(urlSelect) urlSelect.innerHTML = urlOptions;
}

// Admin: load quiz jobs
async function loadAdminQuizJobs() {
  const tbody = document.getElementById('adminQuizJobsTBody');
  tbody.innerHTML = `<tr><td colspan="7">â³ Äang táº£i...</td></tr>`;
  try {
    const res = await fetch(`${QUIZ_API}/quiz/jobs`);
    if(!res.ok) throw new Error('Failed');
    const rows = await res.json();
    if(!rows || rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7">KhÃ´ng cÃ³ job nÃ o</td></tr>`;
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
    tbody.innerHTML = `<tr><td colspan="7">Lá»—i khi táº£i job: ${e.message}</td></tr>`;
  }
}

async function viewAdminQuizJob(jobId) {
  try {
    const res = await fetch(`${QUIZ_API}/quiz/${jobId}`);
    if(!res.ok) throw new Error('KhÃ´ng tÃ¬m tháº¥y job');
    const job = await res.json();
    alert(JSON.stringify(job, null, 2));
  } catch(e) {
    alert('Xem job tháº¥t báº¡i: ' + e.message);
  }
}

async function refreshTeacherContentLibrary() {
  const courseCode = document.getElementById('teacherDocCourseSelect')?.value || 'SOA';
  const normalizedCourse = courseCode.toUpperCase();
  const alertEl = document.getElementById('teacherDocAlert');
  if (alertEl) {
    alertEl.className = 'alert alert-info';
    alertEl.textContent = `â³ Äang táº£i tÃ i liá»‡u cá»§a mÃ´n ${normalizedCourse}...`;
    alertEl.classList.remove('hidden');
  }

  let docs = [];
  try {
    if (isApiOnline) {
      const res = await fetch(`${QUIZ_API}/courses/${normalizedCourse}/documents`);
      if (res.ok) {
        docs = await res.json();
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
    alertEl.textContent = `âœ“ ÄÃ£ táº£i ${teacherContentCache.docs.length} tÃ i liá»‡u cho mÃ´n ${normalizedCourse}.`;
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
          ChÆ°a cÃ³ tÃ i liá»‡u nÃ o cho mÃ´n Ä‘ang chá»n.
        </td>
      </tr>
    `;
    return;
  }

  docs.forEach(doc => {
    tbody.innerHTML += `
      <tr>
        <td style="font-weight:600;">ðŸ“„ ${doc.title}</td>
        <td><span class="badge badge-info">${doc.skill_id || doc.course_code || selectedCourse.toUpperCase()}</span></td>
        <td>${doc.type || 'file'}</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="downloadTeacherDoc('${doc.url || '#'}')">Táº£i xuá»‘ng</button>
          <button class="btn btn-danger btn-sm" onclick="deleteDocAsTeacher('${doc.doc_id}')">XÃ³a</button>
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
    const skillLabel = url.skill_id === '__auto__' ? 'AI tá»± phÃ¢n tÃ­ch' : url.skill_id;
    tbody.innerHTML += `
      <tr>
        <td style="font-weight:600;"><a href="${url.url}" target="_blank">ðŸŒ ${url.title}</a></td>
        <td><span class="badge ${isCrawled ? 'badge-success' : 'badge-warning'}">${url.status}</span></td>
        <td><span class="badge badge-info">${escapeHtml(skillLabel || '')}</span></td>
        <td>
          <button class="btn btn-primary btn-sm" ${isCrawled ? 'disabled' : ''} onclick="crawlUrlAsTeacher('${url.src_id}')">${isCrawled ? 'Crawl OK' : 'Crawl'}</button>
          <button class="btn btn-danger btn-sm" onclick="deleteUrlAsTeacher('${url.src_id}')">XÃ³a</button>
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
    alert('Vui lÃ²ng Ä‘iá»n tiÃªu Ä‘á» bÃ i há»c vÃ  chá»n file Ä‘á»ƒ Ä‘Äƒng táº£i!'); return;
  }
  
  const alertEl = document.getElementById('teacherDocAlert');
  alertEl.className = 'alert alert-info';
  alertEl.textContent = `â³ Äang upload tÃ i liá»‡u cho mÃ´n ${courseCode} & náº¡p vÃ o RAG...`;
  alertEl.classList.remove('hidden');
  
  const form = new FormData();
  form.append('file', file.files[0]);
  form.append('title', title);
  form.append('doc_type', type);
  form.append('uploaded_by', currentUser?.username || currentUser?.email || currentUser?.name || 'gv001');
  // include metadata expected by backend
  form.append('skill_id', skill);
  form.append('course_code', courseCode);
  
  try {
    let uploadedDoc = null;
    if(isApiOnline) {
      const res = await fetch(`${QUIZ_API}/courses/${courseCode}/documents`, {
        method: 'POST',
        body: form
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || 'Upload failed');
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
    
    const detectedSkill = uploadedDoc?.skill_id && uploadedDoc.skill_id !== '__auto__' ? uploadedDoc.skill_id : '';
    const confidence = uploadedDoc?.auto_skill?.confidence ? ` (${Math.round(uploadedDoc.auto_skill.confidence * 100)}%)` : '';
    const detectedText = uploadedDoc?.skill_auto_detected && detectedSkill
      ? ` AI Ä‘Ã£ tá»± gÃ¡n ${detectedSkill}${confidence}.`
      : '';
    alertEl.className = 'alert alert-success';
    alertEl.textContent = `âœ“ Upload thÃ nh cÃ´ng cho mÃ´n ${courseCode} & Ä‘Ã£ kÃ­ch hoáº¡t RAG.${detectedText}`;
    document.getElementById('teacherDocTitleInput').value = '';
    file.value = null;
    
    renderTeacherDocsTable();
  } catch(e) {
    alertEl.className = 'alert alert-danger';
    alertEl.textContent = `âŒ Lá»—i Ä‘Äƒng táº£i tÃ i liá»‡u: ${e.message || 'khÃ´ng xÃ¡c Ä‘á»‹nh'}`;
  }
}

function downloadTeacherDoc(url) {
  if (!url || url === '#') {
    toast('TÃ i liá»‡u chÆ°a cÃ³ link táº£i trá»±c tiáº¿p.', 'info');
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
    alert('Vui lÃ²ng Ä‘iá»n Ä‘á»§ tiÃªu Ä‘á» vÃ  liÃªn káº¿t Web URL!'); return;
  }
  
  const alertEl = document.getElementById('teacherUrlAlert');
  alertEl.className = 'alert alert-info';
  alertEl.textContent = 'â³ Äang lÆ°u trá»¯ vÃ  gá»­i lá»‡nh Crawl tri thá»©c...';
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
    alertEl.textContent = 'âœ“ LÆ°u liÃªn káº¿t thÃ nh cÃ´ng! HÃ£y nháº¥n "Crawl" Ä‘á»ƒ táº£i dá»¯ liá»‡u.';
    document.getElementById('teacherUrlTitleInput').value = '';
    document.getElementById('teacherUrlInput').value = '';
    
    renderTeacherUrlsTable();
  } catch(e) {
    alertEl.className = 'alert alert-danger';
    alertEl.textContent = 'âŒ Lá»—i thÃªm nguá»“n URL!';
  }
}

async function crawlUrlAsTeacher(srcId) {
  toast('â³ AI Ä‘ang thu tháº­p vÃ  trÃ­ch xuáº¥t thÃ´ng tin...', 'info');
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
      ? ` AI Ä‘Ã£ gÃ¡n ${crawlResult.skill_id}.`
      : '';
    toast(`âœ“ Thu tháº­p dá»¯ liá»‡u Web & Äá»“ng bá»™ RAG hoÃ n táº¥t!${detected}`, 'ok');
    renderTeacherUrlsTable();
  } catch(e) {
    toast('âŒ Lá»—i Crawler URL!', 'err');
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// GIáº¢NG VIÃŠN: 12. AT-RISK STUDENTS & ALERT RISK SCORE
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
          <button class="btn btn-primary btn-sm" onclick="switchPage('intervention')">Can thiá»‡p</button>
        </td>
      </tr>
    `;
  });
}

async function triggerMonitoringCheck() {
  toast('â³ Monitoring Agent Ä‘ang quÃ©t toÃ n bá»™ há»c báº¡ sá»‘ cá»§a lá»›p...', 'info');
  try {
    if(isApiOnline) {
      await fetch(`${MAS_API}/monitoring/check`, { method: 'POST' });
    } else {
      await new Promise(r => setTimeout(r, 1200));
    }
    toast('âœ“ ÄÃ£ cáº­p nháº­t chá»‰ sá»‘ Risk Score & phÃ¢n bá»‘ nguy cÆ¡ cá»§a lá»›p!', 'ok');
    loadTeacherMonitoringGrid();
  } catch(e) {
    toast('âŒ QuÃ©t tháº¥t báº¡i!', 'err');
  }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// GIáº¢NG VIÃŠN: 13 & 14. INTERVENTION CENTER & REC REVIEW
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
          <h3 style="font-weight:800; font-size:14.5px;">MSSV ${int.student_id} â€“ ${int.student_name}</h3>
          <span class="badge ${badgeClass}">${int.urgency}</span>
        </div>
        <p style="font-size:13px; line-height:1.6; color:var(--text-secondary); margin-bottom:12px;"><strong>Váº¥n Ä‘á» phÃ¡t hiá»‡n:</strong> ${int.problem}</p>
        <div style="background:var(--bg-secondary); padding:10px 14px; border-radius:10px; font-size:12.5px; margin-bottom:14px;">
          <strong style="color:var(--accent);">ðŸ’‰ HÃ nh Ä‘á»™ng can thiá»‡p Ä‘á» xuáº¥t:</strong>
          <div style="margin-top:6px; font-weight:700;">${int.title}</div>
          <div style="color:var(--text-muted); font-size:12px; margin-top:2px;">${int.description}</div>
          <div style="margin-top:8px; font-weight:600; font-size:12px;">CÃ¡c bÆ°á»›c:</div>
          <ul style="padding-left:16px; margin-top:4px;">
            ${int.specific_steps.map(s => `<li>${s}</li>`).join('')}
          </ul>
        </div>
        <div style="display:flex; gap:10px; justify-content:flex-end;">
          <button class="btn btn-secondary btn-sm" onclick="editInterventionAction(${i})">Sá»­a cÃ¡c bÆ°á»›c</button>
          <button class="btn btn-primary btn-sm" onclick="approveInterventionAction(${i})">âœ“ PhÃª duyá»‡t Can thiá»‡p</button>
        </div>
      </div>
    `;
  });
}

function approveInterventionAction(idx) {
  const int = dbMock.interventions[idx];
  toast(`âœ“ ÄÃ£ duyá»‡t vÃ  gá»­i cáº£nh bÃ¡o can thiá»‡p Ä‘áº¿n ${int.student_name}!`, 'ok');
  
  // Add warning to student alert list simulation
  dbMock.students[int.student_id].risk_level = 'LOW'; // Intervention active reduces risk
  dbMock.interventions.splice(idx, 1);
  
  renderTeacherInterventions();
}

function editInterventionAction(idx) {
  const steps = prompt("Chá»‰nh sá»­a cÃ¡c bÆ°á»›c can thiá»‡p (phÃ¢n cÃ¡ch báº±ng dáº¥u pháº©y):", dbMock.interventions[idx].specific_steps.join(', '));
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
    container.innerHTML = '<div class="empty text-muted">KhÃ´ng cÃ²n danh sÃ¡ch gá»£i Ã½ chá» duyá»‡t.</div>';
    return;
  }
  
  recs.forEach((r, idx) => {
    container.innerHTML += `
      <div class="list-item" style="display:flex; flex-direction:column; align-items:stretch; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <strong style="font-size:13.5px; color:white;">Gá»£i Ã½: ${r.title}</strong>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">DÃ nh cho: Nguyá»…n VÄƒn A (1001) Â· LO: ${r.skill_id}</div>
          </div>
          <span class="badge badge-info">${r.bloom_level}</span>
        </div>
        <div style="font-size:12.5px; font-style:italic; color:var(--text-muted); background:var(--bg-tertiary); padding:10px; border-radius:8px;">
          "LÃ½ do AI: ${r.reason}"
        </div>
        <div style="display:flex; gap:10px; justify-content:flex-end;">
          <button class="btn btn-secondary btn-sm" onclick="editRecommendationReason(${idx})">Sá»­a lÃ½ do</button>
          <button class="btn btn-primary btn-sm" onclick="approveSingleRecommendation(${idx})">âœ“ Duyá»‡t gá»­i</button>
          <button class="btn btn-danger btn-sm" onclick="rejectSingleRecommendation(${idx})">Tá»« chá»‘i</button>
        </div>
      </div>
    `;
  });
}

function approveSingleRecommendation(idx) {
  toast('âœ“ Gá»£i Ã½ Ä‘á» xuáº¥t há»c liá»‡u Ä‘Ã£ Ä‘Æ°á»£c duyá»‡t gá»­i Ä‘áº¿n sinh viÃªn!', 'ok');
}

function rejectSingleRecommendation(idx) {
  dbMock.recommendations[1001].splice(idx, 1);
  renderTeacherRecommendationReview();
  toast('âœ— Gá»£i Ã½ Ä‘Ã£ bá»‹ tá»« chá»‘i vÃ  loáº¡i bá».', 'warn');
}

function editRecommendationReason(idx) {
  const reason = prompt("Chá»‰nh sá»­a lÃ½ do Ä‘á» xuáº¥t sÆ° pháº¡m:", dbMock.recommendations[1001][idx].reason);
  if(reason) {
    dbMock.recommendations[1001][idx].reason = reason;
    renderTeacherRecommendationReview();
  }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// QUáº¢N TRá»Š VIÃŠN: 15. ADMIN DASHBOARD & SYSTEM MONITORING
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// QUáº¢N TRá»Š VIÃŠN: 16. USER ACCOUNT MANAGER
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
        <td><button class="btn btn-danger btn-sm" onclick="deleteUserAsAdmin('sv_${s.student_id}')">XÃ³a</button></td>
      </tr>
    `;
  });
  
  // Add a teacher
  tbody.innerHTML += `
    <tr>
      <td><strong>gv001</strong></td>
      <td>TS. LÃª VÄƒn X</td>
      <td>gv001@tvu.edu.vn</td>
      <td><span class="badge badge-success">Teacher</span></td>
      <td><button class="btn btn-danger btn-sm" disabled>System</button></td>
    </tr>
    <tr>
      <td><strong>gv002</strong></td>
      <td>TS. Nguyá»…n Thá»‹ Y</td>
      <td>gv002@tvu.edu.vn</td>
      <td><span class="badge badge-success">Teacher</span></td>
      <td><button class="btn btn-danger btn-sm" disabled>System</button></td>
    </tr>
    <tr><td><strong>gv003</strong></td><td>ThS. Tráº§n Minh K</td><td>gv003@tvu.edu.vn</td><td><span class="badge badge-success">Teacher</span></td><td><button class="btn btn-danger btn-sm" disabled>System</button></td></tr>
    <tr><td><strong>gv004</strong></td><td>ThS. Pháº¡m Thu H</td><td>gv004@tvu.edu.vn</td><td><span class="badge badge-success">Teacher</span></td><td><button class="btn btn-danger btn-sm" disabled>System</button></td></tr>
    <tr><td><strong>gv005</strong></td><td>ThS. VÃµ Thá»‹ M</td><td>gv005@tvu.edu.vn</td><td><span class="badge badge-success">Teacher</span></td><td><button class="btn btn-danger btn-sm" disabled>System</button></td></tr>
  `;
}

function addUserAccountAsAdmin() {
  const username = document.getElementById('adminNewUsername').value.trim();
  const name = document.getElementById('adminNewName').value.trim();
  const email = document.getElementById('adminNewEmail').value.trim();
  const role = document.getElementById('adminNewRole').value;
  
  if(!username || !name || !email) {
    alert('Vui lÃ²ng nháº­p Ä‘á»§ thÃ´ng tin tÃ i khoáº£n!'); return;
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
  
  toast(`âœ“ ThÃªm tÃ i khoáº£n [${username}] thÃ nh cÃ´ng!`, 'ok');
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
    toast('âœ“ ÄÃ£ xÃ³a tÃ i khoáº£n sinh viÃªn thÃ nh cÃ´ng!', 'ok');
  }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// QUáº¢N TRá»Š VIÃŠN: 17. LMS DATA CENTER & AUGMENTATION
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function loadAdminLmsDataCenter() {
  // Sync status
}

function syncMoodleLmsAsAdmin() {
  toast('â³ Äang liÃªn káº¿t Moodle API vÃ  táº£i gÃ³i tin cáº­y...', 'info');
  setTimeout(() => {
    document.getElementById('adminDataSyncStatusMessage').innerHTML = `
      âœ“ <strong>TÃ¬nh tráº¡ng Ä‘á»“ng bá»™:</strong> Äá»“ng bá»™ hoÃ n táº¥t vá»›i Moodle LMS lÃºc <strong>${new Date().toLocaleTimeString('vi-VN')}</strong>. ÄÃ£ náº¡p 22 Click-Stream Events vÃ  2 bÃ i thi má»›i.
    `;
    toast('âœ“ Äá»“ng bá»™ dá»¯ liá»‡u LMS thÃ nh cÃ´ng!', 'ok');
  }, 1500);
}

function runDataAugmentationAsAdmin() {
  toast('âš¡ Äang khá»Ÿi táº¡o Generator & Thuáº­t toÃ¡n sinh há»c sinh áº£o...', 'info');
  setTimeout(() => {
    // Inject 5 more simulated students
    for(let i=1; i<=15; i++) {
      const mockId = 1005 + i;
      dbMock.students[mockId] = {
        student_id: mockId,
        name: `Há»c sinh giáº£ láº­p ${i}`,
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
    
    toast('âœ“ Data Augmentation hoÃ n táº¥t! ÄÃ£ sinh 15 há»c viÃªn máº«u cá»±c nhanh!', 'ok');
  }, 1800);
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// QUáº¢N TRá»Š VIÃŠN: 18. ORCHESTRATOR LIVE LOGS TERMINAL
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// GENERAL UTILS & TOASTS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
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
  el.innerHTML = `<span style="font-size:16px;">${type === 'ok' ? 'âœ…' : type === 'err' ? 'âŒ' : 'â„¹ï¸'}</span> <span>${msg}</span>`;
  document.getElementById('toast-wrap').appendChild(el);
  
  setTimeout(() => {
    el.style.animation = 'toastOut 0.3s forwards';
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

function saveSystemSettingsConfig() {
  const mas = document.getElementById('cfgMasApiPort').value;
  const lms = document.getElementById('cfgLmsApiPort').value;
  
  MAS_API = `http://localhost:${mas}/api`;
  LMS_API = `http://localhost:${mas}`;
  QUIZ_API = `http://localhost:${lms}`;
  
  toast('âœ“ ÄÃ£ lÆ°u cáº¥u hÃ¬nh cá»•ng káº¿t ná»‘i Agents!', 'ok');
  checkApiPings();
}

// Session checker on startup
window.onload = function() {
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
};


