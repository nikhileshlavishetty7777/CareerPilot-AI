# 🚀 CareerPilot AI — Production-Ready Career Advisor Platform

A full-stack AI-powered career advisor platform built with **FastAPI + React + Gemini AI**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | JWT login/register/forgot-password |
| 📊 **Dashboard** | Stats, streak, points, badges, quick actions |
| 🧠 **Career Assessment** | 30 questions → personality + career matches |
| 🎯 **AI Recommendations** | Gemini-powered top-5 career suggestions |
| 📄 **Resume Analyzer** | PDF upload → skill extraction, scoring, tips |
| ⚡ **Skill Gap Analysis** | Radar/bar charts vs target career requirements |
| 🗺️ **Learning Roadmap** | AI roadmap with milestones, courses, projects |
| 💬 **AI Chat** | ChatGPT-style career advisor with history |
| 💰 **Salary Insights** | Role + country + experience → pay data |
| 🎤 **Interview Prep** | AI-generated questions with tips and answers |
| ⚖️ **Career Compare** | Side-by-side radar comparison of two paths |
| 👤 **Profile** | Skills, badges, XP system, level tracking |
| 🛡️ **Admin Panel** | Platform stats + user management |

---

## 🛠️ Tech Stack

**Backend:** Python 3.11 · FastAPI · SQLAlchemy · PostgreSQL · JWT · Gemini API  
**Frontend:** React 19 · TypeScript · Vite · Tailwind CSS · Framer Motion · Recharts · Zustand

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 14+

### 1. Clone & Setup

```bash
git clone <repo-url>
cd careerpilot
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, SECRET_KEY, GEMINI_API_KEY

python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit: **http://localhost:5173**  
API Docs: **http://localhost:8000/api/docs**

---

## 🐳 Docker (Recommended)

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your GEMINI_API_KEY

docker compose up --build
```

Visit **http://localhost:5173**

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `SECRET_KEY` | ✅ | JWT signing secret (min 32 chars) |
| `GEMINI_API_KEY` | ✅ | Google Gemini API key |
| `ALGORITHM` | — | JWT algorithm (default: HS256) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | — | Token TTL (default: 10080 = 7 days) |
| `ALLOWED_ORIGINS` | — | CORS origins (comma-separated) |

---

## 📁 Project Structure

```
careerpilot/
├── backend/
│   ├── app/
│   │   ├── api/routes/        # auth, assessments, resumes, roadmaps, chat, ai_tools, admin
│   │   ├── core/              # config, security (JWT)
│   │   ├── db/                # database session + init
│   │   ├── models/            # SQLAlchemy models
│   │   ├── repositories/      # data access layer
│   │   ├── schemas/           # Pydantic request/response schemas
│   │   ├── services/          # GeminiService (AI integration)
│   │   └── main.py            # FastAPI app entrypoint
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/               # Axios client + all API functions
│   │   ├── components/        # Layout, UI primitives
│   │   ├── pages/             # All 14 pages
│   │   ├── store/             # Zustand (auth, theme)
│   │   └── App.tsx            # Router + layout
│   ├── tailwind.config.js
│   └── Dockerfile
└── docker-compose.yml
```

---

## 🎮 Demo Credentials

After setup, create an admin account:

```bash
# Register normally, then promote via psql:
psql -U postgres -d careerpilot -c "UPDATE users SET is_admin = true WHERE email = 'your@email.com';"
```

---

## 📡 API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login → JWT |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/me` | Update profile |
| POST | `/api/assessments/submit` | Submit assessment |
| GET | `/api/assessments/my` | My assessments |
| POST | `/api/resumes/upload` | Upload PDF resume |
| GET | `/api/resumes/my` | My resumes |
| POST | `/api/roadmaps/generate` | Generate roadmap |
| PUT | `/api/roadmaps/{id}/progress` | Update progress |
| POST | `/api/chat/message` | Send chat message |
| GET | `/api/chat/sessions` | Chat sessions |
| GET | `/api/ai/recommendations` | Career recommendations |
| POST | `/api/ai/salary` | Salary insights |
| POST | `/api/ai/interview-questions` | Interview questions |
| POST | `/api/ai/compare-careers` | Career comparison |
| GET | `/api/ai/skill-gap` | Skill gap analysis |
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | All users |

Full interactive docs: **http://localhost:8000/api/docs**

---

## 🎨 Design System

- **Colors:** Purple (#7C3AED) · Blue (#2563EB) · Cyan (#06B6D4) · Pink (#EC4899)
- **Dark/Light mode** toggle with persistent preference
- **Glassmorphism** cards with backdrop blur
- **Framer Motion** page transitions and micro-animations
- **Recharts** animated data visualizations

---

## 🚢 Production Deployment

### Railway / Render
1. Push to GitHub
2. Connect repo to Railway/Render
3. Set environment variables
4. Deploy backend as Python web service (port 8000)
5. Deploy frontend as static site (`npm run build`)

### VPS (Ubuntu)
```bash
# Install nginx, postgres, pm2
# Backend: pm2 start "uvicorn app.main:app --host 0.0.0.0 --port 8000"
# Frontend: npm run build → serve dist/ via nginx
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Open a pull request

---

## 📄 License

MIT License — see LICENSE file.

---

Made with ❤️ for developers navigating their careers.
