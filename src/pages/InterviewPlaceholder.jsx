import React from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useSession } from '../hooks/useSession';

export default function InterviewPlaceholder() {
  const navigate = useNavigate();
  const { interviewType, subType, difficulty } = useSession();

  return (
    <div style={{ minHeight: '100vh', background: '#050510', display: 'flex', flexDirection: 'column' }}>
      <NavBar back="/difficulty" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: '4rem' }}>🎯</div>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: '2rem' }}>
          Interview Chamber
        </h1>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            ['Type', interviewType],
            ['Sub-type', subType || '–'],
            ['Difficulty', difficulty],
          ].map(([k, v]) => (
            <div key={k} style={{ padding: '8px 20px', background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.25)', borderRadius: 50, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>
              <span style={{ color: 'rgba(255,255,255,0.4)' }}>{k}: </span>
              <span style={{ color: '#00f0ff' }}>{v}</span>
            </div>
          ))}
        </div>
        <p style={{ color: 'rgba(255,255,255,0.5)', maxWidth: 480, lineHeight: 1.6 }}>
          The interview engine is ready to be wired in here. Questions will be loaded from the
          <strong style={{ color: 'white' }}> questionService</strong> (dataset or LLM API) based on your selections above.
        </p>
        <button
          style={{ padding: '14px 32px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#00f0ff,#a855f7)', color: '#050510', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, cursor: 'pointer', fontSize: '1rem' }}
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
