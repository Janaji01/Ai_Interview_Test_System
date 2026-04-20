# 🎯 AI Interview Prep System

An AI-powered interview preparation platform that generates dynamic, personalized interview questions and provides intelligent feedback using Groq LLM. Built with React, Vite, Supabase, and the Groq API.

---

## ✨ Features

- **AI-Generated Questions** — Dynamic interview questions powered by Groq LLM, tailored to your resume and selected role
- **Multiple Difficulty Levels** — Easy, Medium, and Hard modes with distinct UI/UX effects
- **Resume Parsing** — Upload your resume (PDF) for personalized, role-specific questions
- **Government Exam Prep** — Dedicated section for government exam preparation
- **Real-time Evaluation** — AI-driven answer evaluation with detailed feedback and scoring
- **User Authentication** — Secure email OTP authentication via Supabase Auth
- **Interactive UI** — Countdown timers, interview chambers, and animated result pages

---

## 🛠️ Tech Stack

| Layer        | Technology                                   |
|-------------|----------------------------------------------|
| Frontend    | React 19, React Router v7                    |
| Build Tool  | Vite 8                                       |
| Styling     | Vanilla CSS with modern animations           |
| AI/LLM      | Groq API (LLaMA models)                     |
| Backend     | Supabase (Auth, Database, Row Level Security)|
| Email       | EmailJS                                      |
| State       | Zustand                                      |
| PDF Parsing | pdf.js                                       |

---

## 📁 Project Structure

```
Ai_interview_prep/
├── public/                  # Static assets (favicon, icons)
├── src/
│   ├── assets/              # Images and SVGs
│   ├── components/          # Reusable UI components
│   │   └── NavBar.jsx
│   ├── context/             # React context providers
│   │   └── AuthContext.jsx
│   ├── hooks/               # Custom React hooks
│   │   └── useSession.js
│   ├── pages/               # Page components
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── RoleSelectionPage.jsx
│   │   ├── DifficultyPage.jsx
│   │   ├── ResumeUploadPage.jsx
│   │   ├── CountdownPage.jsx
│   │   ├── InterviewChamber.jsx
│   │   ├── ResultsPage.jsx
│   │   └── GovernmentExamPage.jsx
│   ├── services/            # API and external service integrations
│   │   ├── groqService.js
│   │   ├── questionService.js
│   │   ├── resumeParser.js
│   │   ├── supabaseClient.js
│   │   └── otpService.js
│   ├── App.jsx              # Root component with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── .env.example             # Environment variable template
├── .gitignore               # Git ignore rules
├── index.html               # HTML entry point
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite configuration
└── eslint.config.js         # ESLint configuration
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- npm (comes with Node.js)
- A [Groq](https://console.groq.com) API key
- A [Supabase](https://supabase.com) project
- An [EmailJS](https://www.emailjs.com) account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Janaji01/Ai-Interview-Test-System-.git
   cd Ai-Interview-Test-System-
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your API keys.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to `http://localhost:5173`

---

## 📜 Available Scripts

| Command           | Description                          |
|-------------------|--------------------------------------|
| `npm run dev`     | Start development server with HMR    |
| `npm run build`   | Build for production                 |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Run ESLint checks                    |

---

## 🔒 Environment Variables

See [`.env.example`](.env.example) for all required variables. **Never commit your `.env` file.**

| Variable                    | Description              |
|-----------------------------|--------------------------|
| `VITE_GROQ_API_KEY`        | Groq LLM API key         |
| `VITE_SUPABASE_URL`        | Supabase project URL     |
| `VITE_SUPABASE_ANON_KEY`   | Supabase anonymous key   |
| `VITE_EMAILJS_PUBLIC_KEY`  | EmailJS public key       |
| `VITE_EMAILJS_SERVICE_ID`  | EmailJS service ID       |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template ID      |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is private and not licensed for public distribution.
