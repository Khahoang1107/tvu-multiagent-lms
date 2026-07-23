import re

with open('web/frontend/frontend/app.html', 'r', encoding='utf-8') as f:
    html = f.read()

old_code = """function handleLogin(event) {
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
  if(uname === 'sv001' && pass === '123456') matchedUser = { student_id: 1001, name: "Nguyễn Văn Minh", email: "minh.nguyen@tvu.edu.vn", role: "student" };
  else if(uname === 'sv002' && pass === '123456') matchedUser = { student_id: 1002, name: "Trần Thị B", email: "b.tran@tvu.edu.vn", role: "student" };
  else if(uname === 'gv001' && pass === '123456') matchedUser = { username: "gv001", name: "TS. Lê Văn X", email: "gv001@tvu.edu.vn", role: "teacher", id: "2001", allowed_courses: ["QLDA_CNTT"], allowed_classes: ["DA22TTA", "DA22TTB", "DA22TTC"] };
  else if(uname === 'gv002' && pass === '123456') matchedUser = { username: "gv002", name: "TS. Nguyễn Thị Y", email: "gv002@tvu.edu.vn", role: "teacher", id: "2002", allowed_courses: ["DBS"], allowed_classes: ["DBS22A", "DBS22B"] };
  else if(uname === 'gv003' && pass === '123456') matchedUser = { username: "gv003", name: "ThS. Trần Minh K", email: "gv003@tvu.edu.vn", role: "teacher", id: "2003", allowed_courses: ["SOA"], allowed_classes: ["SOA22A", "SOA22B"] };
  else if(uname === 'gv004' && pass === '123456') matchedUser = { username: "gv004", name: "ThS. Phạm Thu H", email: "gv004@tvu.edu.vn", role: "teacher", id: "2004", allowed_courses: ["WEB"], allowed_classes: ["WEB22A", "WEB22B"] };
  else if(uname === 'gv005' && pass === '123456') matchedUser = { username: "gv005", name: "ThS. Võ Thị M", email: "gv005@tvu.edu.vn", role: "teacher", id: "2005", allowed_courses: ["QLDA_CNTT"], allowed_classes: ["DA22TTD"] };
  else if(uname === 'gv006' && pass === '123456') matchedUser = { username: "gv006", name: "ThS. Nguyễn Văn G", email: "gv006@tvu.edu.vn", role: "teacher", id: "2006", allowed_courses: ["220245"], allowed_classes: ["12526"] };
  else if(uname === 'crawler' && pass === '123456') matchedUser = { username: "crawler", name: "RAG Test Crawler", email: "crawler-test@tvu.edu.vn", role: "crawler", id: "8001", allowed_courses: ["QLDA_CNTT", "SOA", "DBS", "WEB", "220245"], allowed_classes: [] };
  else if(uname === 'admin' && pass === '123456') matchedUser = { name: "Quản trị viên", email: "admin@tvu.edu.vn", role: "admin", id: "9001" };
  
  if(!matchedUser) {"""

new_code = """async function handleLogin(event) {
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
  
  // Login via API
  let matchedUser = null;
  try {
    const loginRes = await fetch(`${MAS_API}/auth/login?username=${encodeURIComponent(uname)}&password=${encodeURIComponent(pass)}`);
    const data = await loginRes.json();
    if(data.success) {
      matchedUser = {
        username: data.username,
        name: data.name,
        email: data.email,
        role: data.role,
        id: data.user_id,
        allowed_courses: data.courses,
        allowed_classes: (data.classes || []).map(c => typeof c === 'string' ? c : c.class_id || c.name || ""),
        student_id: data.role === 'student' ? data.user_id : null
      };
    } else {
      alertEl.textContent = data.message || 'Sai tên đăng nhập hoặc mật khẩu.';
      alertEl.classList.remove('hidden');
      return;
    }
  } catch (err) {
    console.error("Login API failed", err);
    // Fallback for admin and crawler
    if(uname === 'crawler' && pass === '123456') matchedUser = { username: "crawler", name: "RAG Test Crawler", email: "crawler-test@tvu.edu.vn", role: "crawler", id: "8001", allowed_courses: ["QLDA_CNTT", "SOA", "DBS", "WEB", "220245"], allowed_classes: [] };
    else if(uname === 'admin' && pass === '123456') matchedUser = { name: "Quản trị viên", email: "admin@tvu.edu.vn", role: "admin", id: "9001" };
  }
  
  if(!matchedUser) {"""

if old_code in html:
    html = html.replace(old_code, new_code)
    with open('web/frontend/frontend/app.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("Replaced handleLogin!")
else:
    print("Could not find handleLogin block!")
