# Aegis LMS — AI-Powered Smart Student Learning Management System

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.1-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![React](https://img.shields.io/badge/React-18.3%20%2B%20TS-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)

**Aegis LMS** is a full-stack academic workspace combining Spring Boot 3 REST APIs, JWT authentication, STOMP WebSockets, and a React + TypeScript dashboard. It unifies attendance & GPA tracking, study streaks with XP/levels, Pomodoro timers, timetable scheduling, OCR note management, AI quiz synthesis, group study chat rooms, and placement ATS resume evaluation.

---

## Tech Stack

| Layer | Implementation |
| :--- | :--- |
| **Backend** | Java 17, Spring Boot 3.3.1, Spring Security, JWT (`jjwt 0.11.5`), Spring Data JPA, WebSocket STOMP (`/ws`) |
| **Database** | H2 in-memory DB (`MODE=MySQL`, active by default in `application.yml`) + MySQL 8.0 (`docker-compose.yml`, `mysql-connector-j`) |
| **Frontend** | React 18.3, TypeScript 5.2, Vite 5.3 (port `5180`), Tailwind CSS 3.4, Framer Motion, Recharts, Axios, `@stomp/stompjs`, `sockjs-client` |
| **AI & Media Hooks** | Gemini 1.5 Flash (`GeminiService.java`) and Cloudinary config placeholders |

---

## Feature Modules

- **Student Dashboard & Gamification**: Attendance alerts, XP/levels, badges, daily/weekly study goals (`GoalController`), and Pomodoro focus sessions (`PomodoroController`).
- **Academic & Exam Tracking**: Semester GPA/marks tracker (`AcademicController`), exam priority plans (`ExamController`), and weekly class/study timetables (`TimetableController`).
- **Notes Manager & AI Quiz Generator**: Organize notes by folder, run OCR/transcription workflows (`NotesController`), and generate MCQs (`QuizController`).
- **Real-Time Group Study**: Live study rooms backed by SockJS + STOMP WebSockets (`WebSocketConfig`, `GroupStudyController`).
- **Career Hub & Admin Panel**: Resume ATS scoring (`CareerController`) and administrative oversight (`AdminController`).

---

## Repository Structure

```text
smart-student-lms/
├── backend/
│   ├── pom.xml                               # Spring Boot 3.3.1, Java 17, JPA, Security, WS, H2 & MySQL
│   └── src/main/
│       ├── java/com/lms/smart/
│       │   ├── SmartStudentLmsApplication.java
│       │   ├── config/                       # SecurityConfig, JwtFilter, JwtUtil, WebSocketConfig
│       │   ├── controller/                   # 14 REST controllers (Auth, Academic, Quiz, GroupStudy, etc.)
│       │   ├── model/ & repository/          # JPA entities & Spring Data repositories
│       │   └── service/                      # AuthService, GeminiService
│       └── resources/
│           ├── application.yml               # Server port 8080, H2 default datasource, JWT & API settings
│           └── schema.sql                    # Auto-initialized DDL
├── database/
│   └── init.sql                              # MySQL 8.0 schema & seed records
├── frontend/
│   ├── src/
│   │   ├── components/                       # Header, Layout, Sidebar, TimerWidget
│   │   ├── context/                          # AuthContext, ThemeContext
│   │   ├── pages/                            # 12 route views (Dashboard, QuizGenerator, GroupStudy, etc.)
│   │   └── services/api.ts
│   ├── package.json
│   └── vite.config.ts                        # Dev server on port 5180, proxies /api and /ws -> :8080
├── docker-compose.yml                        # Optional MySQL 8.0 container (port 3306)
├── run_lms.ps1                               # PowerShell launcher (auto-downloads Maven 3.9.6 if absent)
└── run_app.bat
```

---

## Environment Variables (`backend/src/main/resources/application.yml`)

All external integration keys have development fallbacks in `application.yml` so the app boots out of the box, and can be overridden via environment variables:

| Variable | Default in `application.yml` | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | `mock-key-for-development` | Enables live Gemini 1.5 Flash calls in `GeminiService` |
| `CLOUDINARY_CLOUD_NAME` | `demo` | Cloudinary cloud identifier for file uploads |
| `CLOUDINARY_API_KEY` | `demo-key` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | `demo-secret` | Cloudinary API secret |

> **Database Note:** Out of the box, `application.yml` boots an in-memory **H2** database (`jdbc:h2:mem:smart_lms;MODE=MySQL`) with the H2 console exposed at `/h2-console`. To use **MySQL 8.0** instead, start `docker compose up -d` (which seeds `smart_lms` from `database/init.sql`) and update `spring.datasource` in `application.yml`.

---

## Running Locally

### Option 1: Automated Windows Launcher
Run **`run_app.bat`** or **`run_lms.ps1`**. The PowerShell script detects global Maven (or downloads portable Apache Maven 3.9.6 into `maven/`), boots the Spring Boot backend on `:8080`, starts Vite on `:5180`, and opens `http://localhost:5180`.

### Option 2: Manual Startup
1. **Start Backend (port `8080`)**:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
2. **Start Frontend (port `5180`)**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5180` in your browser. Vite proxies `/api` and `/ws` directly to `http://localhost:8080`.

### Seeded Test Accounts (`database/init.sql`)
| Role | Username | Password |
| :--- | :--- | :--- |
| Student | `student` | `password` |
| Admin | `admin` | `password` |
