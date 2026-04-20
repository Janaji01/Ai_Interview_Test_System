import { create } from 'zustand';

export const useSession = create((set) => ({
  // ── Selection ──────────────────────────────────────────────────────────────
  interviewType: null,   // 'quick' | 'resume' | 'government' | 'role'
  subType:       null,   // 'tnpsc' | 'upsc' | 'hr' | 'swe' | ...
  difficulty:    null,   // 'easy' | 'medium' | 'hard'
  resume:        null,   // File object
  resumeText:    null,   // Extracted text from resume PDF

  setInterviewType: (t) => set({ interviewType: t, subType: null }),
  setSubType:       (s) => set({ subType: s }),
  setDifficulty:    (d) => set({ difficulty: d }),
  setResume:        (f) => set({ resume: f }),
  setResumeText:    (t) => set({ resumeText: t }),

  // ── Questions (set after Groq / dataset fetch) ────────────────────────────
  questions: [],
  setQuestions: (q) => set({ questions: q }),

  // ── Answers (saved at end of interview) ───────────────────────────────────
  // Each entry: { questionId, type, answer, isCorrect, question }
  answers: [],
  setAnswers: (a) => set({ answers: a }),

  // ── Final scored results (written evaluations from Groq) ──────────────────
  // { mcqScore, writtenEvals: [{score, grade, feedback}], totalScore, timeTaken }
  sessionResults: null,
  setSessionResults: (r) => set({ sessionResults: r }),

  // ── Full reset ────────────────────────────────────────────────────────────
  reset: () => set({
    interviewType: null, subType: null, difficulty: null, resume: null, resumeText: null,
    questions: [], answers: [], sessionResults: null,
  }),
}));
