import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const rand = (min, max) => Math.random() * (max - min) + min;

export default function WelcomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [phase, setPhase] = useState(0);     // 0→1→2→3 (navigate)
  const [progress, setProgress] = useState(0);

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'User';

  // Progress bar + phase transitions
  useEffect(() => {
    let p = 0;
    const interval = setInterval(() => {
      p += 1;
      setProgress(p);
      if (p >= 30 && phase === 0) setPhase(1);
      if (p >= 65 && phase <= 1) setPhase(2);
      if (p >= 100) {
        clearInterval(interval);
        setTimeout(() => navigate('/dashboard'), 400);
      }
    }, 16); // ~2 seconds total (100 steps × 16ms + 400ms delay)
    return () => clearInterval(interval);
  }, [phase, navigate]);

  // Lightning bolts
  const bolts = Array.from({ length: 12 }, (_, i) => ({
    left: `${rand(5, 95)}%`,
    delay: rand(0, 2.5),
    dur: rand(0.3, 0.8),
    height: rand(60, 200),
    opacity: rand(0.3, 0.9),
  }));

  // Floating orbs
  const orbs = Array.from({ length: 20 }, (_, i) => ({
    left: `${rand(0, 100)}%`,
    top: `${rand(0, 100)}%`,
    size: rand(3, 8),
    delay: rand(0, 3),
    dur: rand(2, 5),
    color: ['#00f0ff', '#a855f7', '#ff2d78', '#4ade80'][i % 4],
  }));

  const MESSAGES = [
    '⚡ Powering up neural systems…',
    '🧠 Calibrating AI interview engine…',
    '🚀 Ready to launch!',
  ];

  return (
    <div style={pg.page}>
      {/* Animated gradient background */}
      <div style={pg.gradientOrb1} />
      <div style={pg.gradientOrb2} />
      <div style={pg.gradientOrb3} />

      {/* Grid overlay */}
      <div style={pg.gridOverlay} />

      {/* Lightning bolts */}
      {bolts.map((b, i) => (
        <div key={i} style={{
          position: 'fixed', left: b.left, top: 0, width: 2,
          height: b.height, zIndex: 1,
          background: `linear-gradient(180deg, #00f0ff, transparent)`,
          opacity: 0, pointerEvents: 'none',
          animation: `lightning ${b.dur}s ease-in-out ${b.delay}s infinite`,
        }} />
      ))}

      {/* Floating orbs */}
      {orbs.map((o, i) => (
        <div key={i} style={{
          position: 'fixed', left: o.left, top: o.top,
          width: o.size, height: o.size, borderRadius: '50%',
          background: o.color, pointerEvents: 'none', zIndex: 1,
          boxShadow: `0 0 ${o.size * 3}px ${o.color}`,
          animation: `orbFloat ${o.dur}s ease-in-out ${o.delay}s infinite alternate`,
          opacity: 0.6,
        }} />
      ))}

      {/* Main content */}
      <div style={pg.center}>
        {/* Animated AI emblem */}
        <div style={pg.emblemWrap}>
          <div style={pg.emblemRing1} />
          <div style={pg.emblemRing2} />
          <div style={pg.emblemRing3} />
          <div style={pg.emblemCore}>
            <span style={pg.emblemText}>AI</span>
          </div>
        </div>

        {/* Welcome text */}
        <h1 style={{
          ...pg.title,
          animation: 'welcomeFade 0.8s ease both',
        }}>
          Welcome, <span style={{ color: '#00f0ff' }}>{username}</span>
        </h1>

        <p style={{
          ...pg.subtitle,
          animation: 'welcomeFade 0.8s ease 0.3s both',
        }}>
          {MESSAGES[phase]}
        </p>

        {/* Progress bar */}
        <div style={pg.barOuter}>
          <div style={{ ...pg.barInner, width: `${progress}%` }}>
            <div style={pg.barGlow} />
          </div>
        </div>

        {/* Percentage */}
        <span style={pg.percent}>{progress}%</span>

        {/* Phase indicators */}
        <div style={pg.phaseRow}>
          {['Neural Core', 'AI Engine', 'Launch'].map((label, i) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              opacity: phase >= i ? 1 : 0.3,
              transition: 'all 0.4s ease',
            }}>
              <div style={{
                width: 10, height: 10, borderRadius: '50%',
                background: phase >= i ? '#4ade80' : 'rgba(255,255,255,0.15)',
                boxShadow: phase >= i ? '0 0 8px #4ade80' : 'none',
                transition: 'all 0.3s',
              }} />
              <span style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.7rem',
                color: phase >= i ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)',
                letterSpacing: '0.08em',
              }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes welcomeFade {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes lightning {
          0%, 100% { opacity: 0; }
          5%       { opacity: 0.9; }
          10%      { opacity: 0; }
          12%      { opacity: 0.6; }
          15%      { opacity: 0; }
        }
        @keyframes orbFloat {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(${rand(-30,30)}px, ${rand(-40,40)}px) scale(1.4); }
        }
        @keyframes ringRotate {
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes ringPulse {
          0%, 100% { transform: translate(-50%, -50%) rotate(0deg) scale(1); opacity: 0.6; }
          50%      { transform: translate(-50%, -50%) rotate(180deg) scale(1.1); opacity: 0.3; }
        }
        @keyframes corePulse {
          0%, 100% { box-shadow: 0 0 20px rgba(0,240,255,0.5), 0 0 60px rgba(0,240,255,0.2); transform: translate(-50%, -50%) scale(1); }
          50%      { box-shadow: 0 0 40px rgba(0,240,255,0.8), 0 0 100px rgba(168,85,247,0.4); transform: translate(-50%, -50%) scale(1.05); }
        }
        @keyframes gridScroll {
          to { transform: translateY(40px); }
        }
        @keyframes barShine {
          from { left: -50%; }
          to   { left: 150%; }
        }
      `}</style>
    </div>
  );
}

const pg = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden',
    background: 'radial-gradient(ellipse at 50% 30%, #0a0030 0%, #020208 70%)',
  },
  gradientOrb1: {
    position: 'fixed', width: 600, height: 600, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,240,255,0.15), transparent 70%)',
    top: '-200px', left: '-150px', pointerEvents: 'none', zIndex: 0,
    animation: 'orbFloat 8s ease-in-out infinite alternate',
  },
  gradientOrb2: {
    position: 'fixed', width: 500, height: 500, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(168,85,247,0.2), transparent 70%)',
    bottom: '-150px', right: '-100px', pointerEvents: 'none', zIndex: 0,
    animation: 'orbFloat 10s ease-in-out 1s infinite alternate-reverse',
  },
  gradientOrb3: {
    position: 'fixed', width: 400, height: 400, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,45,120,0.1), transparent 70%)',
    top: '40%', left: '60%', pointerEvents: 'none', zIndex: 0,
    animation: 'orbFloat 12s ease-in-out 2s infinite alternate',
  },
  gridOverlay: {
    position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.04,
    backgroundImage: 'linear-gradient(rgba(0,240,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.3) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
    animation: 'gridScroll 4s linear infinite',
  },
  center: {
    position: 'relative', zIndex: 10,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
    padding: '40px',
  },
  emblemWrap: {
    position: 'relative', width: 140, height: 140, marginBottom: 10,
  },
  emblemRing1: {
    position: 'absolute', top: '50%', left: '50%', width: 140, height: 140,
    border: '2px solid rgba(0,240,255,0.4)', borderRadius: '50%',
    borderTopColor: '#00f0ff', borderRightColor: 'transparent',
    animation: 'ringRotate 2s linear infinite',
  },
  emblemRing2: {
    position: 'absolute', top: '50%', left: '50%', width: 110, height: 110,
    border: '2px solid rgba(168,85,247,0.3)', borderRadius: '50%',
    borderBottomColor: '#a855f7', borderLeftColor: 'transparent',
    animation: 'ringRotate 3s linear infinite reverse',
  },
  emblemRing3: {
    position: 'absolute', top: '50%', left: '50%', width: 80, height: 80,
    border: '1.5px solid rgba(255,45,120,0.25)', borderRadius: '50%',
    borderTopColor: '#ff2d78',
    animation: 'ringPulse 2.5s ease-in-out infinite',
  },
  emblemCore: {
    position: 'absolute', top: '50%', left: '50%',
    width: 56, height: 56, borderRadius: '50%',
    background: 'radial-gradient(circle, #0a0040, #050518)',
    border: '2px solid rgba(0,240,255,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    animation: 'corePulse 2s ease-in-out infinite',
  },
  emblemText: {
    fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
    fontSize: '1.3rem', color: '#00f0ff',
    textShadow: '0 0 10px rgba(0,240,255,0.8)',
  },
  title: {
    fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800,
    fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
    textAlign: 'center', color: 'white', margin: 0,
  },
  subtitle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.85rem', color: 'rgba(0,240,255,0.7)',
    textAlign: 'center', minHeight: '1.2em',
    transition: 'all 0.3s ease',
  },
  barOuter: {
    width: '100%', maxWidth: 360, height: 8, borderRadius: 50,
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(0,240,255,0.15)',
    overflow: 'hidden',
  },
  barInner: {
    height: '100%', borderRadius: 50,
    background: 'linear-gradient(90deg, #00f0ff, #a855f7, #ff2d78)',
    boxShadow: '0 0 15px rgba(0,240,255,0.5)',
    transition: 'width 0.05s linear',
    position: 'relative', overflow: 'hidden',
  },
  barGlow: {
    position: 'absolute', top: 0, width: '30%', height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
    animation: 'barShine 1.2s ease-in-out infinite',
  },
  percent: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.8rem', color: '#00f0ff',
    letterSpacing: '0.12em',
  },
  phaseRow: {
    display: 'flex', gap: 24, marginTop: 8,
  },
};
