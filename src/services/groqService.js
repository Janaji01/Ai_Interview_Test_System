/**
 * groqService.js  — All direct Groq API calls live here.
 * Model: llama-3.3-70b-versatile (fast + smart)
 */

const API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL   = 'llama-3.1-8b-instant';

const getKey = () => import.meta.env.VITE_GROQ_API_KEY;

function extractJSON(text) {
  try {
    const cleaned = text.replace(/```(?:json)?\s*/gi, '').replace(/```\s*/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      const substr = text.substring(start, end + 1);
      return JSON.parse(substr);
    }
    // Deep fallback: maybe it's just an array of objects
    const arrStart = text.indexOf('[');
    const arrEnd = text.lastIndexOf(']');
    if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
      return JSON.parse(text.substring(arrStart, arrEnd + 1));
    }
    throw new Error('Failed to parse JSON from AI response.');
  }
}

/** Low-level call to Groq chat API. */
async function callGroq(messages, temperature = 0.7, maxTokens = 3000, signal = null) {
  const reqInit = {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${getKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ 
      model: MODEL, 
      messages, 
      temperature, 
      max_tokens: maxTokens,
      response_format: { type: "json_object" }
    }),
  };
  if (signal) reqInit.signal = signal;

  const res = await fetch(API_URL, reqInit);
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.choices[0]?.message?.content ?? '';
}

// ── Context labels ────────────────────────────────────────────────────────────
const ROLE_LABELS = {
  hr:       'HR behavioural & situational leadership',
  swe:      'software engineering — DSA, OOP, system design, algorithms',
  cybersec: 'cyber security — network, pen-testing, threat models, OWASP',
  cloud:    'cloud engineering — AWS/GCP/Azure, Kubernetes, IaC, serverless',
  data:     'data science — ML, statistics, Python, model evaluation',
  devops:   'DevOps — CI/CD, Docker, Kubernetes, monitoring, SRE',
  product:  'product management — roadmapping, metrics, user research',
  design:   'UI/UX design — user flows, design systems, accessibility',
};

function topicFrom(interviewType, subType) {
  if (interviewType === 'quick')  return 'general aptitude — verbal reasoning, mathematical reasoning, logical thinking, sequences, probability';
  if (interviewType === 'resume') return 'candidate profile, professional experience, technical skills, and past projects (resume-based)';
  if (interviewType === 'role')   return ROLE_LABELS[subType] || subType;
  return 'general knowledge';
}

function diffDesc(difficulty) {
  return { easy: 'beginner level', medium: 'intermediate level', hard: 'advanced / expert level' }[difficulty] || difficulty;
}

// ── Question generation ───────────────────────────────────────────────────────
/**
 * Generate questions via Groq.
 * Hard mode: all written. Easy/Medium: all MCQ.
 * Resume mode: questions based on the candidate's actual resume content.
 */
export async function generateQuestions({ interviewType, subType, difficulty, resumeText }, signal = null) {
  const topic = topicFrom(interviewType, subType);
  const level = diffDesc(difficulty);
  const total = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 20;

  let prompt;

  // Resume-based interview: use the actual resume content
  if (interviewType === 'resume' && resumeText) {
    const resumeSnippet = resumeText.substring(0, 3000); // limit to avoid token overflow

    if (difficulty === 'hard') {
      prompt = `You are an expert technical interviewer. The candidate has uploaded their resume. Based ONLY on the content of this resume, generate ${total} challenging written interview questions.

RESUME CONTENT:
"""
${resumeSnippet}
"""

Generate questions that:
- Target specific skills, technologies, and tools mentioned in the resume
- Ask about their projects and how they solved problems
- Test depth of knowledge on their claimed expertise
- Include scenario-based questions relevant to their experience

Return ONLY valid JSON (no markdown):
{
  "questions": [
    { "id":1,"type":"written","question":"...","keywords":["kw1","kw2","kw3"],"sampleAnswer":"one sentence hint","explanation":"brief explanation" }
  ]
}`;
    } else {
      prompt = `You are an expert technical interviewer. The candidate has uploaded their resume. Based ONLY on the content of this resume, generate ${total} MCQ interview questions at ${level}.

RESUME CONTENT:
"""
${resumeSnippet}
"""

Generate questions that:
- Target specific skills, technologies, and tools mentioned in the resume
- Test knowledge of their claimed expertise areas
- Ask about concepts related to their projects and experience
- Are fair and directly relevant to what the candidate claims to know

Return ONLY valid JSON (no markdown). Options must NOT start with "A." "B." etc — just the plain text:
{
  "questions": [
    { "id":1,"type":"mcq","question":"...","options":["plain text A","plain text B","plain text C","plain text D"],"correct":0,"explanation":"..." }
  ]
}`;
    }
  } else if (difficulty === 'hard') {
    // Hard mode: ALL questions are written/typed — no MCQ
    prompt = `Generate ${total} interview questions on "${topic}" at ${level}.
ALL questions must be written/descriptive type — the candidate will type their answer.
Mix short-answer, conceptual, and scenario-based questions. Vary difficulty within the set.

Return ONLY valid JSON (no markdown):
{
  "questions": [
    { "id":1,"type":"written","question":"...","keywords":["kw1","kw2","kw3"],"sampleAnswer":"one sentence hint","explanation":"brief explanation" }
  ]
}`;
  } else {
    prompt = `Generate ${total} MCQ interview questions on "${topic}" at ${level}.

Return ONLY valid JSON (no markdown). Options must NOT start with "A." "B." etc — just the plain text:
{
  "questions": [
    { "id":1,"type":"mcq","question":"...","options":["plain text A","plain text B","plain text C","plain text D"],"correct":0,"explanation":"..." }
  ]
}`;
  }

  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      if (signal?.aborted) throw new Error('Aborted by user');

      const maxT = difficulty === 'hard' ? 2400 : difficulty === 'medium' ? 1200 : 800;
      
      const content = await callGroq([
        { role: 'system', content: 'You are an expert interviewer. Always respond with raw JSON only — no prose, no markdown fences.' },
        { role: 'user',   content: prompt },
      ], 0.7, maxT, signal);

      const parsed = extractJSON(content);
      const qs = Array.isArray(parsed) ? parsed : (parsed.questions || parsed.data || Object.values(parsed)[0] || []);
      
      if (!Array.isArray(qs) || qs.length === 0) {
        throw new Error('Groq returned no questions or malformed structure.');
      }
      
      return qs;
    } catch (e) {
      lastError = e;
      console.warn(`Groq generation attempt ${attempt + 1} failed:`, e.message);
    }
  }

  throw lastError;
}

// ── Written answer evaluation ─────────────────────────────────────────────────
/**
 * Evaluate a single written answer. Returns { score:0-100, grade, feedback }.
 */
export async function evaluateWrittenAnswer(question, userAnswer) {
  if (!userAnswer || userAnswer.trim().length < 5)
    return { score: 0, grade: 'F', feedback: 'No answer provided.' };

  const prompt = `Evaluate this interview answer fairly.
Question: ${question.question}
Keywords expected: ${(question.keywords || []).join(', ')}
Sample answer hint: ${question.sampleAnswer || 'N/A'}
Candidate's answer: ${userAnswer}

Score 0–100. Return ONLY JSON:
{ "score": 72, "grade": "B", "feedback": "2-3 sentence feedback." }`;

  const content = await callGroq([
    { role: 'system', content: 'You are an expert senior interviewer. Be fair but critical. Reply with JSON only.' },
    { role: 'user',   content: prompt },
  ], 0.3, 400);

  return extractJSON(content);
}
