import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useSession } from '../hooks/useSession';

const ROLES = [
  { id: 'hr',       emoji: '🤝', label: 'HR Interview',         desc: 'Behavioural, situational & leadership questions.' },
  { id: 'swe',      emoji: '💻', label: 'Software Engineer',     desc: 'DSA, system design, OOP, and CS fundamentals.' },
  { id: 'cybersec', emoji: '🛡️', label: 'Cyber Security',        desc: 'Network security, pen testing, threat analysis.' },
  { id: 'cloud',    emoji: '☁️', label: 'Cloud Engineer',         desc: 'AWS/GCP/Azure, IaC, containerisation & scalability.' },
  { id: 'data',     emoji: '📊', label: 'Data Scientist',         desc: 'ML concepts, Python, statistics, model evaluation.' },
  { id: 'devops',   emoji: '⚙️', label: 'DevOps Engineer',        desc: 'CI/CD, Kubernetes, monitoring, infrastructure.' },
  { id: 'product',  emoji: '🧩', label: 'Product Manager',        desc: 'Roadmapping, metrics, user research, strategy.' },
  { id: 'design',   emoji: '🎨', label: 'UI/UX Designer',         desc: 'User flows, design systems, accessibility, prototyping.' },
];

export default function RoleSelectionPage() {
  const navigate = useNavigate();
  const setSubType = useSession(s => s.setSubType);
  const [selected, setSelected] = useState(null);

  const handleSelect = (role) => {
    setSelected(role.id);
    setSubType(role.id);
  };

  const handleContinue = () => selected && navigate('/difficulty');

  return (
    <div style={pg.page}>
      <style>{`
        @keyframes blobFloat { 0%,100%{transform:translate(0,0)}50%{transform:translate(15px,-20px)} }
        @keyframes cardIn { from{opacity:0;transform:scale(0.93)translateY(18px)} to{opacity:1;transform:none} }
      `}</style>

      <div style={{ ...pg.blob, top: -100, right: -80, background: 'radial-gradient(circle,rgba(255,45,120,0.1),transparent 70%)' }} />
      <div style={{ ...pg.blob, bottom: -80, left: -60, background: 'radial-gradient(circle,rgba(0,240,255,0.07),transparent 70%)', animationDelay: '4s' }} />

      <NavBar back="/dashboard" />

      <main style={pg.main}>
        <div style={pg.header}>
          <div style={pg.pill}>ROLE BASED INTERVIEW</div>
          <h1 style={pg.h1}>Select Your Target Role</h1>
          <p style={pg.sub}>AI-generated questions tailored to your chosen career track and difficulty level.</p>
        </div>

        {/* Role grid */}
        <div style={pg.grid}>
          {ROLES.map((role, i) => {
            const isSelected = selected === role.id;
            return (
              <div
                key={role.id}
                style={{
                  ...rc.card,
                  borderColor: isSelected ? '#ff2d78' : 'rgba(255,255,255,0.08)',
                  background: isSelected ? 'rgba(255,45,120,0.1)' : 'rgba(10,10,28,0.7)',
                  boxShadow: isSelected ? '0 0 30px rgba(255,45,120,0.25)' : '0 4px 20px rgba(0,0,0,0.4)',
                  transform: isSelected ? 'scale(1.03)' : 'none',
                  animation: `cardIn 0.35s ${i * 0.06}s ease both`,
                }}
                onClick={() => handleSelect(role)}
              >
                {/* Selected tick */}
                {isSelected && (
                  <div style={rc.tick}>✓</div>
                )}
                <span style={rc.emoji}>{role.emoji}</span>
                <h3 style={{ ...rc.label, color: isSelected ? '#ff2d78' : 'white' }}>{role.label}</h3>
                <p style={rc.desc}>{role.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Bottom bar */}
        <div style={pg.bottomBar}>
          {selected ? (
            <p style={{ color: '#ff2d78', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>
              ✓ {ROLES.find(r => r.id === selected)?.label} selected
            </p>
          ) : (
            <p style={{ color: 'rgba(255,255,255,0.35)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>
              Select a role to continue
            </p>
          )}
          <button
            style={{
              ...pg.ctaBtn,
              opacity: selected ? 1 : 0.4,
              cursor: selected ? 'pointer' : 'not-allowed',
            }}
            disabled={!selected}
            onClick={handleContinue}
          >
            Set Difficulty →
          </button>
        </div>
      </main>
    </div>
  );
}

const pg = {
  page: { minHeight: '100vh', background: 'radial-gradient(ellipse at 70% 0%,#1a0010 0%,#050510 60%)', position: 'relative', overflow: 'hidden' },
  blob: { position: 'fixed', width: 500, height: 500, borderRadius: '50%', animation: 'blobFloat 12s ease-in-out infinite', pointerEvents: 'none', zIndex: 0 },
  main: { position: 'relative', zIndex: 1, maxWidth: 960, margin: '0 auto', padding: '48px 24px 120px' },
  header: { textAlign: 'center', marginBottom: 48 },
  pill: { display: 'inline-block', padding: '5px 18px', borderRadius: 50, background: 'rgba(255,45,120,0.1)', border: '1px solid rgba(255,45,120,0.3)', color: '#ff2d78', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', letterSpacing: '0.15em', marginBottom: 14 },
  h1: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 'clamp(1.8rem,4vw,2.6rem)', margin: '0 0 12px' },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: '1rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 16 },
  bottomBar: {
    position: 'fixed', bottom: 0, left: 0, right: 0,
    background: 'rgba(5,5,16,0.9)', backdropFilter: 'blur(16px)',
    borderTop: '1px solid rgba(255,255,255,0.08)',
    padding: '20px 32px', display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', zIndex: 50,
  },
  ctaBtn: {
    padding: '12px 32px', borderRadius: 12, border: 'none',
    background: 'linear-gradient(135deg,#ff2d78,#a855f7)',
    color: '#050510', fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 800, fontSize: '1rem', transition: 'all 0.2s',
    boxShadow: '0 0 20px rgba(255,45,120,0.3)',
  },
};

const rc = {
  card: {
    padding: '22px 18px', borderRadius: 16, border: '1.5px solid',
    cursor: 'pointer', transition: 'all 0.22s cubic-bezier(0.4,0,0.2,1)',
    position: 'relative', backdropFilter: 'blur(12px)',
    display: 'flex', flexDirection: 'column', gap: 8,
  },
  tick: {
    position: 'absolute', top: 12, right: 12,
    width: 22, height: 22, borderRadius: '50%',
    background: '#ff2d78', color: '#050510',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.75rem', fontWeight: 900,
  },
  emoji: { fontSize: '1.8rem' },
  label: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: '1rem', margin: 0, transition: 'color 0.2s' },
  desc: { color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem', lineHeight: 1.45, margin: 0 },
};
