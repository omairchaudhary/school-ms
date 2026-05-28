# 🏫 School Management System

A comprehensive, full-stack school administration platform built for Pakistani schools. Features student admission with CNIC/B-Form, fee collection in PKR, conflict-free timetable scheduling, weekly/monthly testing, and professional printable report cards and fee receipts.

![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![React](https://img.shields.io/badge/React-Vite-blue?logo=react)
![SQLite](https://img.shields.io/badge/Database-SQLite-lightgrey?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Features

### 📋 Student Admission
- Photo upload with auto-resize
- B-Form / CNIC number for child
- Father, Mother & Guardian details (name, CNIC, phone, occupation)
- Blood group, religion, date of birth

### 👨‍🏫 Teacher Management
- CNIC, qualification, salary tracking
- Subject assignment with Pakistani curriculum (Urdu, Islamiat, etc.)

### 📅 Timetable & Scheduling
- 8-period daily timetable (Mon–Fri)
- **Conflict detection** — prevents assigning the same teacher to two classes simultaneously
- **Custom period times** — adjust start/end time per slot
- **Replacement teacher** — assign a substitute when regular teacher is absent

### 💰 Fee Collection (PKR)
- All fees in Pakistani Rupees (Rs.)
- Monthly tracking with Paid / Pending / Overdue status
- **Printable fee receipts** with school header, student info, and signature lines

### 📊 Grades & Testing
- Exam types: Mid-term, Final, **Weekly Test** (50 marks), **Monthly Test** (100 marks)
- **Customizable grade thresholds** — admin sets A+, A, B, C minimum percentages via Settings
- Per-student performance graphs (Radar, Line, Bar charts)

### 🖨️ Professional Print Reports
- **Report Card** — school header, grades by exam type, overall result, signature lines
- **Fee Receipt** — receipt number, student & parent info, amount in Rs.
- Clean print layout (sidebar/header hidden automatically)

### 📈 Dashboard
- Live stats: students, teachers, classes, attendance rate
- Attendance trend chart (14-day)
- Fee collection bar chart with Collected vs Pending in PKR

### ⚙️ Settings
- School name, address, phone, email
- School logo upload (appears on printed documents)
- Academic year configuration
- Grading thresholds (A+ ≥ 90%, A ≥ 80%, etc.)

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 19, Vite, Recharts, Lucide   |
| Backend    | Node.js, Express                    |
| Database   | SQLite (via sql.js, in-memory)      |
| Auth       | JWT + bcryptjs                      |
| Styling    | Vanilla CSS (violet/purple theme)   |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+ installed

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/School-ms.git
cd School-ms

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Running the App

Open **two terminals**:

```bash
# Terminal 1 — Backend (port 5000)
cd server
npm start

# Terminal 2 — Frontend (port 5173)
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Default Login

| Field    | Value      |
|----------|------------|
| Username | `admin`    |
| Password | `admin123` |

> ⚠️ Change the default password in **Settings → Change Password** after first login.

---

## 📁 Project Structure

```
School-ms/
├── client/                  # React Frontend (Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── DataTable.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── Toast.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/           # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Students.jsx
│   │   │   ├── StudentProfile.jsx
│   │   │   ├── Teachers.jsx
│   │   │   ├── Classes.jsx
│   │   │   ├── Attendance.jsx
│   │   │   ├── Grades.jsx
│   │   │   ├── Fees.jsx
│   │   │   ├── Timetable.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── PrintReport.jsx
│   │   │   └── Login.jsx
│   │   ├── utils/
│   │   │   └── api.js       # Axios instance
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── server/                  # Express Backend
│   ├── db.js                # Database schema, seed data
│   ├── index.js             # Express server entry point
│   ├── middleware/
│   │   └── auth.js          # JWT authentication
│   ├── routes/
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── students.js
│   │   ├── teachers.js
│   │   ├── classes.js
│   │   ├── attendance.js
│   │   ├── grades.js
│   │   ├── fees.js
│   │   ├── timetable.js
│   │   └── settings.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 📸 Screenshots

### Dashboard
> Attendance trends, fee collection in PKR, recent activity

### Student Admission Form
> 4-tab form: Personal Info → Father/Mother → Guardian → Academic

### Timetable
> 8-period grid with conflict detection and replacement teacher support

### Report Card (Print Preview)
> Professional printable layout with school header and signatures

---

## 🔐 Security Notes

- Passwords are hashed with **bcryptjs** (salt rounds: 10)
- All API routes (except `/auth/login`) require a valid **JWT token**
- Token is stored in `localStorage` and sent via `Authorization: Bearer` header

---

## 📝 License

This project is licensed under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Omair** — Built with ❤️ for Pakistani school administration.
