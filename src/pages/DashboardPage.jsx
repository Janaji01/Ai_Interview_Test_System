import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useSession } from '../hooks/useSession';

const TYPES = [
  {
    id: 'quick',
    icon: '⚡',
    label: 'Quick Test',
    tagline: '5 Random Aptitude MCQs',
    desc: 'Lightning-fast aptitude round. General reasoning, math, and verbal questions.',
    color: '#ffe45e',
    glow: 'rgba(255,228,94,0.3)',
    border: 'rgba(255,228,94,0.4)',
    bg: 'rgba(255,228,94,0.06)',
    gradient: 'linear-gradient(135deg,#ffe45e,#ff9f43)',
    route: '/difficulty',
  },
  {
    id: 'resume',
    icon: '📄',
    label: 'Resume Based',
    tagline: 'AI Learns Your Profile',
    desc: 'Personalised questions generated purely based on the skills and projects found in your resume.',
    color: '#00f0ff',
    glow: 'rgba(0,240,255,0.3)',
    border: 'rgba(0,240,255,0.4)',
    bg: 'rgba(0,240,255,0.06)',
    gradient: 'linear-gradient(135deg,#00f0ff,#0ea5e9)',
    route: '/resume',
  },
  {
    id: 'government',
    icon: '🏛️',
    label: 'Civil Services',
    tagline: 'TNPSC · UPSC Prep',
    desc: 'Real previous-year dataset questions from TNPSC and UPSC curations.',
    color: '#a855f7',
    glow: 'rgba(168,85,247,0.3)',
    border: 'rgba(168,85,247,0.4)',
    bg: 'rgba(168,85,247,0.06)',
    gradient: 'linear-gradient(135deg,#a855f7,#ec4899)',
    route: '/government',
  },
  {
    id: 'role',
    icon: '💼',
    label: 'Tech Roles',
    tagline: 'Engineers & Product',
    desc: 'Target specific career tracks. System design, algorithms, cybersecurity, and more.',
    color: '#ff2d78',
    glow: 'rgba(255,45,120,0.35)',
    border: 'rgba(255,45,120,0.45)',
    bg: 'rgba(255,45,120,0.07)',
    gradient: 'linear-gradient(135deg,#ff2d78,#a855f7)',
    route: '/roles',
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const setInterviewType = useSession(s => s.setInterviewType);
  const [hovered, setHovered] = useState(null);
  const hoveredData = TYPES.find(t => t.id === hovered);

  const handleSelect = (type) => {
    setInterviewType(type.id);
    navigate(type.route);
  };

  return (
    <div style={pg.page}>
      {/* Ambient blobs */}
      <div style={{ ...pg.blob, top: -120, left: -100, background: `radial-gradient(circle,${hoveredData ? hoveredData.glow : 'rgba(0,240,255,0.08)'},transparent 70%)`, transition: 'background 0.5s ease' }} />
      <div style={{ ...pg.blob, bottom: -100, right: -80, background: `radial-gradient(circle,${hoveredData ? hoveredData.glow : 'rgba(168,85,247,0.1)'},transparent 70%)`, animationDelay: '2s', transition: 'background 0.5s ease' }} />

      <NavBar />

      <main style={pg.main}>
        {/* Header */}
        <div style={pg.header}>
          <div style={pg.pill}>INTERVIEW MODES</div>
          <h1 style={pg.h1}>Select Your Target</h1>
          <p style={pg.sub}>Choose a hyper-focused pathway to align the AI agent with your upcoming interview.</p>
        </div>

        {/* Cards grid */}
        <div style={pg.grid}>
          {TYPES.map((t) => (
            <InterviewCard
              key={t.id}
              type={t}
              hovered={hovered === t.id}
              onEnter={() => setHovered(t.id)}
              onLeave={() => setHovered(null)}
              onSelect={() => handleSelect(t)}
            />
          ))}
        </div>

        {/* Dynamic Display Panel */}
        <div style={{
          marginTop: 40,
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: 20,
          padding: 24,
          minHeight: 120,
          display: 'flex', alignItems: 'center', gap: 24,
          backdropFilter: 'blur(10px)',
          transition: 'all 0.4s ease',
          boxShadow: hoveredData ? `0 0 40px ${hoveredData.glow}` : '0 10px 30px rgba(0,0,0,0.5)',
          borderColor: hoveredData ? hoveredData.border : 'rgba(255,255,255,0.05)',
        }}>
          {hoveredData ? (
             <div style={{ display: 'flex', gap: 24, alignItems: 'center', animation: 'fadeUp 0.3s ease' }}>
                <div style={{ fontSize: '3rem', opacity: 0.8 }}>{hoveredData.icon}</div>
                <div>
                   <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", color: hoveredData.color, margin: '0 0 8px 0', fontSize: '1.2rem' }}>{hoveredData.label} Mode Discovered</h3>
                   <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>
                     {hoveredData.desc}
                   </p>
                </div>
             </div>
          ) : (
             <div style={{ opacity: 0.4, display: 'flex', alignItems: 'center', gap: 12, margin: '0 auto', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.9rem' }}>
                <span style={{ display: 'inline-block', width: 8, height: 8, background: '#fff', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
                Scanning targets... Hover module to preview configurations
             </div>
          )}
        </div>
      </main>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none} }
        @keyframes blobFloat {
          0%,100% { transform:translate(0,0) scale(1); }
          50%      { transform:translate(20px,-20px) scale(1.05); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes cardIn { from{opacity:0;transform:scale(0.92)translateY(20px)}to{opacity:1;transform:none} }
        @keyframes levitate { 0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)} }
      `}</style>
    </div>
  );
}

function InterviewCard({ type, hovered, onEnter, onLeave, onSelect }) {
  return (
    <div
      onClick={onSelect}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        padding:'24px 20px', borderRadius:20, cursor:'pointer',
        border:`1.5px solid ${hovered?`${type.border}88`:'rgba(255,255,255,0.07)'}`,
        background: hovered?type.bg:'rgba(10,10,28,0.72)',
        boxShadow: hovered?`0 0 40px ${type.glow},0 20px 40px rgba(0,0,0,0.5)`:'0 4px 24px rgba(0,0,0,0.4)',
        transform: hovered?'scale(1.03)translateY(-5px)':'none',
        transition:'all 0.28s cubic-bezier(0.4,0,0.2,1)',
        backdropFilter:'blur(16px)', position:'relative', overflow:'hidden',
        display:'flex', flexDirection:'column', gap:10, minHeight:'200px',
        animation:'cardIn 0.4s ease both',
      }}
    >
      <div style={{textAlign:'center',padding:'16px 0'}}>
        <div style={{fontSize:'3rem',animation:hovered?'levitate 2s ease-in-out infinite':'none'}}>{type.icon}</div>
        <h2 style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:900,fontSize:'1.5rem',color:hovered?type.color:'white',letterSpacing:'0.08em',margin:'12px 0 0'}}>{type.label}</h2>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.75rem',color:type.color,letterSpacing:'0.1em',marginTop:6}}>{type.tagline}</div>
      </div>
      <div style={{flex:1}} />
    </div>
  );
}

const pg = {
  page: {
    minHeight: '100vh',
    background: 'radial-gradient(ellipse at 30% 0%,#0d0025 0%,#050510 60%)',
    position: 'relative', overflow: 'hidden',
  },
  blob: {
    position: 'fixed', width: 500, height: 500, borderRadius: '50%',
    animation: 'blobFloat 12s ease-in-out infinite',
    pointerEvents: 'none', zIndex: 0,
  },
  main: { position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto', padding: '48px 24px 80px' },
  header: { textAlign: 'center', marginBottom: 52 },
  pill: {
    display: 'inline-block', padding: '5px 18px', borderRadius: 50,
    background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.25)',
    color: '#00f0ff', fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.72rem', letterSpacing: '0.15em', marginBottom: 14,
  },
  h1: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 800, fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
    margin: '0 0 12px',
  },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: '1rem', maxWidth: 520, margin: '0 auto' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 24,
  },
};
