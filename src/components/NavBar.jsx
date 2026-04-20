import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { useAuth } from '../context/AuthContext';

export default function NavBar({ title = 'AI Interview Prep System', back = null }) {
  const navigate = useNavigate();
  const reset = useSession(s => s.reset);
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      reset();
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <nav style={n.bar}>
      {back ? (
        <button style={n.backBtn} onClick={() => navigate(back)}>
          ← Back
        </button>
      ) : <div style={{ width: 80 }} />}

      <div style={n.brand}>
        <span style={n.dot} />
        <span style={n.brandText}>{title}</span>
        <span style={n.dot} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
        {user && (
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontFamily: "'JetBrains Mono', monospace" }}>
            {user.user_metadata?.username || user.email}
          </span>
        )}
        <button style={n.logoutBtn} onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </nav>
  );
}

const n = {
  bar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 32px',
    background: 'rgba(5,5,24,0.8)',
    borderBottom: '1px solid rgba(0,240,255,0.12)',
    backdropFilter: 'blur(12px)',
    position: 'sticky', top: 0, zIndex: 100,
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 10,
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700, fontSize: '1rem',
    letterSpacing: '0.06em', color: 'white',
  },
  dot: {
    width: 6, height: 6, borderRadius: '50%',
    background: 'var(--cyan, #00f0ff)',
    boxShadow: '0 0 6px #00f0ff',
    display: 'inline-block',
  },
  brandText: { color: 'white' },
  backBtn: {
    background: 'transparent',
    border: '1px solid rgba(0,240,255,0.25)',
    color: '#00f0ff',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '0.85rem', padding: '7px 18px', borderRadius: 8,
    cursor: 'pointer', transition: 'all 0.2s',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.15)',
    color: 'rgba(255,255,255,0.5)',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '0.82rem', padding: '7px 18px', borderRadius: 8,
    cursor: 'pointer', transition: 'all 0.2s',
  },
};
