# 🧠 AI Resume Analyzer

An intelligent, full-stack web application that analyzes resumes against job descriptions — providing match scores, keyword insights, and actionable feedback to help candidates land their dream jobs.

---

## ✨ Features

- 📄 **Resume Upload & Parsing** — Upload PDF resumes and extract text automatically
- 🔍 **Keyword Matching Engine** — Compares resume content against job descriptions
- 📊 **Compatibility Score** — Generates a match percentage based on skills and keywords
- ✅ **Matched Skills** — Highlights skills present in both resume and job description
- ❌ **Missing Skills** — Identifies gaps to help candidates improve their resumes
- 🎨 **Style & Format Detection** — Evaluates resume formatting quality
- 🔐 **Admin Panel** — Manage roles and applicants with admin-level access

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript + Vite |
| Backend | Node.js + Express + TypeScript |
| Database | SQLite |
| Styling | CSS / Tailwind |

---

## 📁 Project Structure

```
AI Resume Analyzer/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── pages/     # Home, Upload, Results, Admin
│   │   ├── components/# Navbar, shared components
│   │   └── App.tsx
├── backend/           # Express + TypeScript API
│   ├── src/
│   │   ├── routes/    # applicants.ts, roles.ts
│   │   ├── services/  # analyzer.ts (core logic)
│   │   └── index.ts
└── uploads/           # Uploaded resume files
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### 1. Clone the Repository
```bash
git clone https://github.com/Thanujadevi/AI_Resume_Analyzer.git
cd AI_Resume_Analyzer
```

### 2. Setup Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Open in Browser
```
http://localhost:5173
```

---

## 📸 Usage

1. **Upload** your resume (PDF format)
2. **Paste** the job description you're targeting
3. **Analyze** — the AI engine processes both
4. **View Results** — see your match score, matched & missing keywords
5. **Improve** — use the feedback to strengthen your resume

---

## 👩‍💻 Author

**Thanuja Devi**  
[GitHub](https://github.com/Thanujadevi)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
