import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useSession } from '../hooks/useSession';

const EXAMS = [
  {
    id: 'tnpsc',
    emoji: '🔥',
    name: 'TNPSC',
    fullName: 'Tamil Nadu Public Service Commission',
    theme: 'FIRE',
    desc: 'State-level service exam covering Tamil history, culture, GK, and aptitude. Previous-year questions from Groups I–IV.',
    subjects: ['Tamil History', 'Polity', 'Economy', 'Science & Tech', 'Current Affairs'],
    color: '#ff6b35',
    glow: 'rgba(255,107,53,0.25)',
    border: 'rgba(255,107,53,0.4)',
    gradient: 'linear-gradient(135deg,#ff6b35,#ff2d78)',
    bg: 'rgba(255,107,53,0.06)',
    particle: '🔥',
  },
  {
    id: 'upsc',
    emoji: '❄️',
    name: 'UPSC',
    fullName: 'Union Public Service Commission',
    theme: 'ICE',
    desc: 'India\'s premier civil services exam. Questions from GS Papers I–IV, covering history, geography, polity, economy, ethics & current affairs.',
    subjects: ['Indian Polity', 'Geography', 'Economy', 'History', 'Ethics & Integrity'],
    color: '#7dd8ff',
    glow: 'rgba(125,216,255,0.25)',
    border: 'rgba(125,216,255,0.4)',
    gradient: 'linear-gradient(135deg,#7dd8ff,#a855f7)',
    bg: 'rgba(125,216,255,0.05)',
    particle: '❄️',
  },
];

export default function GovernmentExamPage() {
  const navigate = useNavigate();
  const setSubType = useSession(s => s.setSubType);
  const [hovered, setHovered] = useState(null);

  const handleSelect = (exam) => {
    setSubType(exam.id);
    navigate('/difficulty');
  };

  return (
    <div style={pg.page}>
      <style>{`
        @keyframes blobFloat { 0%,100%{transform:translate(0,0)}50%{transform:translate(15px,-20px)} }
        @keyframes fireFlicker { 0%,100%{transform:scaleY(1)translateX(0)} 25%{transform:scaleY(1.1)translateX(-2px)} 75%{transform:scaleY(0.95)translateX(2px)} }
        @keyframes iceShimmer { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes cardPop { from{opacity:0;transform:scale(0.93) translateY(20px)} to{opacity:1;transform:none} }
      `}</style>

      <div style={{ ...pg.blob, top: -80, left: -60, background: 'radial-gradient(circle,rgba(255,107,53,0.1),transparent 65%)' }} />
      <div style={{ ...pg.blob, bottom: -100, right: -80, background: 'radial-gradient(circle,rgba(125,216,255,0.08),transparent 65%)', animationDelay: '3s' }} />

      <NavBar back="/dashboard" />

      <main style={pg.main}>
        <div style={pg.header}>
          <div style={pg.pill}>GOVERNMENT EXAM PREP</div>
          <h1 style={pg.h1}>Choose Your Exam</h1>
          <p style={pg.sub}>Practice with curated, previous-year question banks — updated annually.</p>
        </div>

        {/* VS layout */}
        <div style={pg.vsRow}>
          {EXAMS.map((exam, i) => (
            <React.Fragment key={exam.id}>
              <ExamCard
                exam={exam}
                hovered={hovered === exam.id}
                onEnter={() => setHovered(exam.id)}
                onLeave={() => setHovered(null)}
                onSelect={() => handleSelect(exam)}
              />
              {i === 0 && (
                <div style={pg.vs}>
                  <span>VS</span>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </main>
    </div>
  );
}

function ExamCard({ exam, hovered, onEnter, onLeave, onSelect }) {
  const isFire = exam.id === 'tnpsc';
  return (
    <div
      style={{
        ...ec.card,
        background: hovered ? exam.bg : 'rgba(10,10,28,0.7)',
        borderColor: hovered ? exam.border : 'rgba(255,255,255,0.08)',
        boxShadow: hovered ? `0 0 50px ${exam.glow}, 0 24px 48px rgba(0,0,0,0.5)` : '0 4px 24px rgba(0,0,0,0.4)',
        transform: hovered ? 'scale(1.03) translateY(-4px)' : 'none',
        animation: 'cardPop 0.4s ease both',
      }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {/* Theme badge */}
      <div style={{ ...ec.themeBadge, background: exam.gradient }}>
        {exam.emoji} {exam.theme}
      </div>

      {/* Icon area */}
      <div style={{ ...ec.iconArea, background: hovered ? exam.bg : 'rgba(255,255,255,0.03)', borderColor: exam.border }}>
        <span style={{ fontSize: '3.5rem', animation: isFire ? 'fireFlicker 1.5s ease-in-out infinite' : 'iceShimmer 2s ease-in-out infinite' }}>
          {exam.emoji}
        </span>
        <h2 style={{ ...ec.name, color: exam.color }}>{exam.name}</h2>
        <p style={ec.fullName}>{exam.fullName}</p>
      </div>

      {/* Description */}
      <p style={ec.desc}>{exam.desc}</p>

      {/* Subjects */}
      <div style={ec.subjects}>
        {exam.subjects.map(s => (
          <span key={s} style={{ ...ec.tag, borderColor: exam.border, color: exam.color, background: exam.bg }}>
            {s}
          </span>
        ))}
      </div>

      {/* CTA */}
      <button
        style={{ ...ec.btn, background: hovered ? exam.gradient : 'rgba(255,255,255,0.06)', color: hovered ? '#050510' : exam.color }}
        onClick={onSelect}
      >
        Prepare for {exam.name} →
      </button>
    </div>
  );
}

const pg = {
  page: { minHeight: '100vh', background: '#050510', position: 'relative', overflow: 'hidden' },
  blob: { position: 'fixed', width: 500, height: 500, borderRadius: '50%', animation: 'blobFloat 12s ease-in-out infinite', pointerEvents: 'none', zIndex: 0 },
  main: { position: 'relative', zIndex: 1, maxWidth: 1000, margin: '0 auto', padding: '48px 24px 80px' },
  header: { textAlign: 'center', marginBottom: 52 },
  pill: { display: 'inline-block', padding: '5px 18px', borderRadius: 50, background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)', color: '#a855f7', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', letterSpacing: '0.15em', marginBottom: 14 },
  h1: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 'clamp(1.8rem,4vw,2.8rem)', margin: '0 0 12px' },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: '1rem' },
  vsRow: { display: 'flex', gap: 24, alignItems: 'stretch', flexWrap: 'wrap' },
  vs: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
    fontSize: '1.6rem', color: 'rgba(255,255,255,0.15)',
    flexShrink: 0, alignSelf: 'center',
  },
};

const ec = {
  card: {
    flex: 1, minWidth: 280, padding: '28px 24px', borderRadius: 20,
    border: '1.5px solid', cursor: 'pointer',
    display: 'flex', flexDirection: 'column', gap: 16,
    transition: 'all 0.28s cubic-bezier(0.4,0,0.2,1)',
    backdropFilter: 'blur(16px)',
  },
  themeBadge: {
    alignSelf: 'flex-start', padding: '4px 14px', borderRadius: 50,
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem', letterSpacing: '0.14em',
    fontWeight: 700, color: '#050510',
  },
  iconArea: {
    padding: '24px', borderRadius: 14, border: '1px solid',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
    textAlign: 'center', transition: 'all 0.25s',
  },
  name: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: '2rem', margin: 0 },
  fullName: { color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', margin: 0 },
  desc: { color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', lineHeight: 1.55 },
  subjects: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  tag: {
    padding: '4px 12px', borderRadius: 50, border: '1px solid',
    fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem',
    letterSpacing: '0.06em',
  },
  btn: {
    padding: '14px', borderRadius: 12, border: 'none',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700, fontSize: '0.95rem',
    cursor: 'pointer', marginTop: 'auto',
    transition: 'all 0.25s ease',
  },
};
