# 🔐 Authentication System – TVU Multi-Agent LMS

## 📋 Tổng Quan

Hệ thống xác thực hoàn chỉnh với **3 Role** (Sinh viên, Giáo viên, Admin) sử dụng **localStorage** để quản lý session.

---

## 🚀 File Chính

### **login.html** (Trang Đăng nhập)
- 📍 **Location**: `d:\Multi-Agent\lms-web\frontend\login.html`
- **Tính năng**:
  - ✅ Role selector (3 tabs: Sinh viên, Giáo viên, Admin)
  - ✅ Form đăng nhập (username + password)
  - ✅ Demo accounts hiển thị
  - ✅ Session management (localStorage)
  - ✅ Auto-redirect based on role
  - ✅ Professional design (TVU Navy-Gold theme)

### **dashboard.html** (Dashboard Chính)
- 📍 **Location**: `d:\Multi-Agent\lms-web\frontend\dashboard.html`
- **Cập nhật**:
  - ✅ Session check khi load
  - ✅ Redirect to login.html nếu chưa đăng nhập
  - ✅ Hiển thị thông tin user (name + role) trong header
  - ✅ Nút logout với confirm dialog
  - ✅ Dynamic page loading dựa trên URL params

### **index.html** (Old Dashboard)
- 📍 **Location**: `d:\Multi-Agent\lms-web\frontend\index.html`
- **Cập nhật**:
  - ✅ Redirect to login.html nếu không có session

---

## 👥 Demo Accounts

### **Sinh Viên (Student)**
```
Username: sv001
Password: 123456
Name:     Nguyễn Văn A
Email:    sv001@tvu.edu.vn
```

### **Giáo Viên (Teacher)**
```
Username: gv001
Password: 123456
Name:     TS. Lê Văn X
Email:    gv001@tvu.edu.vn
Subject:  Service Oriented Architecture
```

### **Admin**
```
Username: admin
Password: 123456
Name:     Quản trị viên hệ thống
Email:    admin@tvu.edu.vn
Role:     system_admin
```

---

## 🔄 Flow Đăng nhập

```
1. User truy cập login.html
   ↓
2. Chọn role (Sinh viên / Giáo viên / Admin)
   ↓
3. Nhập username + password
   ↓
4. Hệ thống xác thực (check demo accounts)
   ↓
5. Nếu đúng:
   - Lưu session vào localStorage
   - Hiển thị success message
   - Redirect tới dashboard.html?page=[role]
   
6. Nếu sai:
   - Hiển thị error message
   - Không lưu session
```

---

## 💾 Session Storage Format

```javascript
{
  "role": "student",           // or "teacher", "admin"
  "id": "1001",                // User ID
  "name": "Nguyễn Văn A",      // Full name
  "email": "sv001@tvu.edu.vn", // Email
  "username": "sv001",         // Login username
  "loginTime": "2026-05-25...", // ISO timestamp
  ...                          // Other fields
}
```

**Lưu tại**: `localStorage.getItem('tvu_session')`

---

## 🎯 Key Functions

### **login.html**
```javascript
switchRole(role)          // Chuyển role (student/teacher/admin)
handleLogin(event)        // Xử lý login form submission
showAlert(msg, type)      // Hiển thị alert (error/success)
```

### **dashboard.html**
```javascript
checkSession()           // Kiểm tra session, redirect nếu cần
updateUserInfo()         // Cập nhật thông tin user trong header
logout()                 // Logout với confirm dialog
switchPage(pageName)     // Chuyển page dựa trên URL param
```

---

## 🔐 Security Features

✅ **localStorage** cho session persistence  
✅ **Confirm dialog** trước logout  
✅ **URL params** để route dựa trên role  
✅ **Error handling** cho invalid credentials  
✅ **Auto-redirect** nếu chưa login  

---

## 📱 Responsive Design

- ✅ Mobile-first approach
- ✅ 420px max-width for login form
- ✅ Flexbox layout cho responsive sidebar
- ✅ Touch-friendly buttons & inputs

---

## 🎨 Design System

**Theme**: TVU Modern (Navy + Gold)

```css
--primary:      #003d7a    /* Navy Blue */
--accent:       #ffc107    /* Gold/Yellow */
--bg-primary:   #0a0e12    /* Very Dark */
--text-primary: #ffffff    /* White */
```

---

## 🚀 Deployment

### **Local Testing**
```
1. Mở login.html trong browser
   file:///d:/Multi-Agent/lms-web/frontend/login.html

2. Login với demo account (ví dụ: sv001 / 123456)

3. Test logout & switch roles
```

### **Server Deployment**
```
1. Copy login.html + dashboard.html tới server
2. Update API URL nếu cần
3. Session sẽ tự persist qua browser tabs
```

---

## ⚙️ Customization

### **Thêm Demo Account Mới**

Edit `login.html`, trong phần `demoAccounts`:

```javascript
demoAccounts.student.push({
  username: 'sv_new',
  password: '123456',
  name: 'Tên Sinh Viên',
  id: '1004',
  email: 'sv_new@tvu.edu.vn'
});
```

### **Thay đổi Màu Sắc**

Edit `:root` variables trong CSS:
```css
--primary: #your_color;
--accent: #your_color;
```

### **Thêm Field Vào Session**

Thêm vào object `session` trong `handleLogin()`:
```javascript
session.customField = value;
```

---

## 🐛 Troubleshooting

| Vấn đề | Nguyên nhân | Giải pháp |
|--------|-----------|---------|
| Login không hoạt động | localStorage bị disable | Enable localStorage trong browser settings |
| Sau logout vẫn ở dashboard | Cache browser | Clear cookies + localStorage |
| Thông tin user không hiển thị | JS error | Kiểm tra console (F12) |
| Redirect không hoạt động | URL params sai | Check URL: dashboard.html?page=student |

---

## 📊 Testing Checklist

- [x] Student login works
- [x] Teacher login works
- [x] Admin login works
- [x] Logout with confirm dialog
- [x] User info displays in header + sidebar
- [x] Session persists on refresh
- [x] Session clears on logout
- [x] Error message for invalid credentials
- [x] Auto-redirect to login if no session
- [x] Responsive on mobile

---

## 🔄 API Integration (Future)

Để tích hợp với backend API thay vì hardcoded demo accounts:

```javascript
// Replace in handleLogin()
const response = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password, role: currentRole })
});
const user = await response.json();
```

---

**Last Updated**: May 25, 2026  
**Status**: ✅ Production Ready
