import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ── tiny helpers ── */
const rand = (min, max) => Math.random() * (max - min) + min;

/* ── Particle component ── */
const Particle = ({ style }) => (
  <div style={{
    position: 'absolute',
    borderRadius: '50%',
    pointerEvents: 'none',
    animation: `particle-rise ${style.dur}s linear infinite`,
    animationDelay: `${style.delay}s`,
    left: style.left,
    bottom: '-20px',
    width: style.size,
    height: style.size,
    background: style.color,
    boxShadow: `0 0 6px ${style.color}`,
    '--dx': style.dx,
    opacity: 0,
  }} />
);

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp]           = useState('');
  const [username, setUsername]  = useState('');
  const [mode, setMode]         = useState('login');   // 'login' | 'signup'
  const [step, setStep]         = useState('main');    // 'main' | 'otp'
  const { signIn, signUp, verifyCustomCode, finalizeSignup } = useAuth();
  const [loading, setLoading]   = useState(false);
  const [shake, setShake]       = useState(false);
  const [focusField, setFocus]  = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const cardRef = useRef(null);
  const [error, setError]       = useState('');
  const [message, setMessage]   = useState('');

  /* card 3D tilt on mouse move */
  useEffect(() => {
    const onMove = (e) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rx = ((e.clientY - cy) / (rect.height / 2)) * 8;
      const ry = ((e.clientX - cx) / (rect.width / 2)) * -8;
      setMousePos({ x: ry, y: rx });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const particles = Array.from({ length: 18 }, (_, i) => ({
    left:  `${rand(5, 95)}%`,
    size:  `${rand(4, 10)}px`,
    dur:   rand(4, 9),
    delay: rand(0, 8),
    dx:    `${rand(-60, 60)}px`,
    color: i % 3 === 0 ? '#00f0ff' : i % 3 === 1 ? '#a855f7' : '#ff2d78',
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email || !password || (mode === 'signup' && !username)) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
        navigate('/loading');
      } else {
        // Phase 1: Send OTP via EmailJS
        await signUp(email);
        setStep('otp');
        setError('');
        setMessage('A secure 6-digit verification code has been sent to your email. 🛰️');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!otp) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      return;
    }

    setLoading(true);
    try {
      // Phase 2: Verify code in our DB
      await verifyCustomCode(email, otp);
      
      // Phase 3: Create real user in Supabase
      await finalizeSignup(email, password, username);
      
      navigate('/loading');
    } catch (err) {
      setError(err.message || 'Verification failed. Please check your code.');
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* animated blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      <div style={styles.blob3} />

      {/* particles */}
      <div style={{ position:'fixed', inset:0, overflow:'hidden', pointerEvents:'none', zIndex:0 }}>
        {particles.map((p, i) => <Particle key={i} style={p} />)}
      </div>

      {/* CARD */}
      <div
        ref={cardRef}
        style={{
          ...styles.card,
          transform: `perspective(900px) rotateX(${mousePos.y}deg) rotateY(${mousePos.x}deg)`,
          animation: shake ? 'shake 0.5s ease' : undefined,
        }}
      >
        {/* glare overlay */}
        <div style={styles.glare} />

        {/* logo / robot face */}
        <div style={styles.logoWrap}>
          <RobotFace loading={loading} />
        </div>

        {/* title */}
        <h1 style={styles.title}>
          <span style={{ color:'var(--cyan)', animation:'glitch 6s infinite' }}>AI</span>
          {' '}Interview Prep
        </h1>
        <p style={styles.subtitle} className="font-mono">
          {mode === 'login' ? '// Access your session' : '// Create your account'}
        </p>

        {/* mode toggle pills (only show during main step) */}
        {step === 'main' && (
          <div style={styles.pillWrap}>
            {['login','signup'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); setMessage(''); }}
                style={{ ...styles.pill, ...(mode === m ? styles.pillActive : {}) }}
              >
                {m === 'login' ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>
        )}

        {/* form */}
        <form onSubmit={step === 'main' ? handleSubmit : handleVerifyOtp} style={styles.form}>
          {step === 'main' ? (
            <>
              {mode === 'signup' && (
                <FloatInput
                  label="Username"
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="your_username"
                  focused={focusField === 'name'}
                  onFocus={() => setFocus('name')}
                  onBlur={() => setFocus(null)}
                />
              )}
              <FloatInput
                label="Email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@aiprep.dev"
                focused={focusField === 'email'}
                onFocus={() => setFocus('email')}
                onBlur={() => setFocus(null)}
              />
              <FloatInput
                label="Password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                focused={focusField === 'pass'}
                onFocus={() => setFocus('pass')}
                onBlur={() => setFocus(null)}
              />
              <SubmitButton 
                loading={loading} 
                mode={mode} 
                label={mode === 'login' ? 'Launch Session' : 'Create Account'} 
              />
            </>
          ) : (
            <>
              <p style={{ color:'var(--cyan)', fontSize:'0.85rem', textAlign:'center', marginBottom:5 }}>
                Verifying: <b>{email}</b>
              </p>
              <FloatInput
                label="OTP Code"
                type="text"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                focused={focusField === 'otp'}
                onFocus={() => setFocus('otp')}
                onBlur={() => setFocus(null)}
              />
              <SubmitButton loading={loading} mode={mode} label="Verify & Activate" />
              <button
                type="button"
                onClick={() => setStep('main')}
                style={{
                  background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)',
                  fontSize: '0.8rem', cursor: 'pointer', marginTop: 8, textAlign: 'center'
                }}
              >
                ← Back to registration
              </button>
            </>
          )}

          {message && (
             <p style={{
              color:'var(--cyan)', fontSize:'0.8rem', textAlign:'center',
              marginTop:12, fontFamily:"'JetBrains Mono',monospace",
              background:'rgba(0,240,255,0.05)', padding:'10px', borderRadius:8,
              border:'1px solid rgba(0,240,255,0.15)'
            }}>
              {message}
            </p>
          )}
          
          {error && (
            <p style={{
              color:'#ff2d78', fontSize:'0.8rem', textAlign:'center',
              marginTop:12, fontFamily:"'JetBrains Mono',monospace",
              background:'rgba(255,45,120,0.05)', padding:'10px', borderRadius:8,
              border:'1px solid rgba(255,45,120,0.15)'
            }}>
              {error}
            </p>
          )}
        </form>

        <p style={styles.footer}>
          Created by <span style={{ color:'var(--cyan)' }}>Janaji P S</span>
        </p>
      </div>

      <style>{`
        @keyframes particle-rise {
          0%   { transform: translateY(0) translateX(0) scale(1); opacity:0.7; }
          100% { transform: translateY(-120vh) translateX(var(--dx,0)) scale(0.3); opacity:0; }
        }
        @keyframes shake {
          0%,100% { transform:translate(0); }
          15%  { transform:translate(-6px,-3px) rotate(-1deg); }
          30%  { transform:translate(6px,3px) rotate(1deg); }
          45%  { transform:translate(-5px,5px); }
          60%  { transform:translate(5px,-5px) rotate(-0.5deg); }
          75%  { transform:translate(-3px,3px); }
          90%  { transform:translate(3px,-3px); }
        }
        @keyframes glitch {
          0%,88%,100% { clip-path:none; transform:none; }
          89%  { clip-path:inset(0 0 80% 0); transform:translate(-4px); }
          91%  { clip-path:inset(50% 0 30% 0); transform:translate(4px); }
          93%  { clip-path:inset(20% 0 60% 0); transform:translate(-2px); }
          95%  { clip-path:inset(70% 0 10% 0); transform:translate(3px); }
        }
        @keyframes blobMove {
          0%,100% { transform:translate(0,0) scale(1); }
          33%     { transform:translate(-30px,40px) scale(1.08); }
          66%     { transform:translate(40px,-30px) scale(0.95); }
        }
        @keyframes pulse-ring {
          0%,100% { transform:scale(0.92); opacity:0.7; }
          50%      { transform:scale(1.08); opacity:0.25; }
        }
        @keyframes roboBlink {
          0%,94%,100% { transform:scaleY(1); }
          96%          { transform:scaleY(0.05); }
        }
        @keyframes roboScan {
          0%   { top:20%; }
          100% { top:80%; }
        }
      `}</style>
    </div>
  );
}

/* ── Robot face SVG ── */
function RobotFace({ loading }) {
  return (
    <div style={{ position:'relative', width:90, height:90 }}>
      {/* pulse rings */}
      {[1,2,3].map(i => (
        <div key={i} style={{
          position:'absolute', inset:`${-i*10}px`, borderRadius:'50%',
          border:`1px solid ${i===1?'var(--cyan)':i===2?'var(--purple)':'var(--pink)'}`,
          opacity:0.4, animation:`pulse-ring ${1.2+i*0.5}s ease-in-out infinite`,
          animationDelay:`${i*0.25}s`,
        }} />
      ))}
      <svg viewBox="0 0 90 90" width="90" height="90">
        {/* head */}
        <rect x="12" y="22" width="66" height="52" rx="12"
          fill={loading ? '#1a0030' : '#050518'}
          stroke={loading ? '#a855f7' : '#00f0ff'}
          strokeWidth="2.5"
        />
        {/* antenna */}
        <line x1="45" y1="22" x2="45" y2="8" stroke="#00f0ff" strokeWidth="2" />
        <circle cx="45" cy="6" r="4" fill="#00f0ff">
          <animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite" />
        </circle>
        {/* ears */}
        <rect x="6" y="36" width="8" height="20" rx="3" fill="none" stroke="#a855f7" strokeWidth="2" />
        <rect x="76" y="36" width="8" height="20" rx="3" fill="none" stroke="#a855f7" strokeWidth="2" />
        {/* eyes */}
        <g style={{ animation:'roboBlink 4s ease-in-out infinite' }}>
          <ellipse cx="33" cy="44" rx="9" ry="9" fill={loading ? '#6b21ca' : '#001a1a'} stroke={loading ? '#a855f7' : '#00f0ff'} strokeWidth="1.5" />
          <ellipse cx="57" cy="44" rx="9" ry="9" fill={loading ? '#6b21ca' : '#001a1a'} stroke={loading ? '#a855f7' : '#00f0ff'} strokeWidth="1.5" />
          <circle cx="33" cy="44" r="4" fill={loading ? '#a855f7' : '#00f0ff'} />
          <circle cx="57" cy="44" r="4" fill={loading ? '#a855f7' : '#00f0ff'} />
          <circle cx="35" cy="42" r="1.5" fill="white" opacity="0.7" />
          <circle cx="59" cy="42" r="1.5" fill="white" opacity="0.7" />
        </g>
        {/* mouth */}
        <rect x="28" y="60" width="34" height="7" rx="3.5"
          fill="none" stroke={loading ? '#a855f7' : '#00f0ff'} strokeWidth="1.8" />
        {[34,40,46,52].map((x,i) => (
          <rect key={i} x={x} y="60" width="4" height="7" rx="1"
            fill={loading ? '#a855f7' : '#00f0ff'} opacity={i%2===0?0.8:0.3} />
        ))}
      </svg>
      {/* scan line during loading */}
      {loading && (
        <div style={{
          position:'absolute', left:12, right:12, height:2,
          background:'var(--purple)', boxShadow:'0 0 8px var(--purple)',
          animation:'roboScan 0.5s linear infinite alternate',
          pointerEvents:'none', top:'30%',
        }} />
      )}
    </div>
  );
}

/* ── Floating label input ── */
function FloatInput({ label, type, value, onChange, placeholder, focused, onFocus, onBlur }) {
  return (
    <div style={{ position:'relative', width:'100%' }}>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        onFocus={onFocus}
        onBlur={onBlur}
        required
        style={{
          width:'100%', padding:'14px 16px',
          background: focused ? 'rgba(0,240,255,0.07)' : 'rgba(255,255,255,0.04)',
          border: focused ? '1.5px solid var(--cyan)' : '1.5px solid rgba(255,255,255,0.1)',
          borderRadius:12, color:'var(--white)', fontSize:'0.95rem',
          fontFamily:'var(--font-main)', outline:'none',
          boxShadow: focused ? '0 0 18px rgba(0,240,255,0.25)' : 'none',
          transition:'all 0.25s ease',
        }}
      />
    </div>
  );
}

/* ── Submit button ── */
function SubmitButton({ loading, mode, label }) {
  return (
    <button
      type="submit"
      disabled={loading}
      style={{
        width:'100%', padding:'15px', borderRadius:12,
        background: loading
          ? 'linear-gradient(135deg,#2a0050,#001a30)'
          : 'linear-gradient(135deg,var(--cyan),var(--purple))',
        border:'none', color: loading ? 'rgba(255,255,255,0.5)' : '#050510',
        fontFamily:'var(--font-main)', fontWeight:800, fontSize:'1rem',
        letterSpacing:'0.06em', cursor: loading ? 'not-allowed' : 'pointer',
        boxShadow: loading ? 'none' : '0 0 30px rgba(0,240,255,0.35)',
        transition:'all 0.3s ease', position:'relative', overflow:'hidden',
      }}
      onMouseEnter={e => { if (!loading) e.currentTarget.style.transform='scale(1.03)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform='scale(1)'; }}
    >
      {loading ? (
        <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, color:'var(--purple)' }}>
          <SpinIcon /> Processing…
        </span>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}

function SpinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
      style={{ animation:'spin 0.8s linear infinite' }}>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </svg>
  );
}

/* ── Styles object ── */
const styles = {
  page: {
    minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
    padding:'24px', position:'relative', overflow:'hidden',
    background:'radial-gradient(ellipse at 30% 20%,#0d0025 0%,#050510 60%)',
  },
  blob1: {
    position:'fixed', width:500, height:500, borderRadius:'50%',
    background:'radial-gradient(circle,rgba(0,240,255,0.12),transparent 70%)',
    top:'-100px', left:'-100px', animation:'blobMove 12s ease-in-out infinite', zIndex:0,
  },
  blob2: {
    position:'fixed', width:400, height:400, borderRadius:'50%',
    background:'radial-gradient(circle,rgba(168,85,247,0.14),transparent 70%)',
    bottom:'-80px', right:'-80px', animation:'blobMove 15s ease-in-out infinite reverse', zIndex:0,
  },
  blob3: {
    position:'fixed', width:300, height:300, borderRadius:'50%',
    background:'radial-gradient(circle,rgba(255,45,120,0.1),transparent 70%)',
    top:'50%', left:'55%', animation:'blobMove 10s ease-in-out infinite 2s', zIndex:0,
  },
  card: {
    position:'relative', zIndex:10,
    width:'100%', maxWidth:440,
    padding:'44px 36px 36px',
    background:'rgba(5,5,24,0.75)',
    backdropFilter:'blur(22px)', WebkitBackdropFilter:'blur(22px)',
    border:'1.5px solid rgba(0,240,255,0.18)',
    borderRadius:24,
    boxShadow:'0 0 60px rgba(0,240,255,0.08), 0 40px 80px rgba(0,0,0,0.6)',
    display:'flex', flexDirection:'column', alignItems:'center', gap:20,
    transformStyle:'preserve-3d',
    transition:'transform 0.1s ease',
  },
  glare: {
    position:'absolute', top:0, left:'-30%', width:'60%', height:'100%',
    background:'linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.03) 50%,transparent 60%)',
    pointerEvents:'none', borderRadius:'inherit',
  },
  logoWrap: { marginBottom:4 },
  title: {
    fontFamily:"'Space Grotesk',sans-serif", fontWeight:800,
    fontSize:'1.7rem', textAlign:'center', letterSpacing:'-0.01em',
  },
  subtitle: {
    fontFamily:"'JetBrains Mono',monospace",
    color:'rgba(0,240,255,0.6)', fontSize:'0.8rem', textAlign:'center',
  },
  pillWrap: {
    display:'flex', background:'rgba(255,255,255,0.05)',
    borderRadius:50, padding:4, gap:4,
  },
  pill: {
    padding:'7px 22px', borderRadius:50, border:'none', cursor:'pointer',
    fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.9rem',
    background:'transparent', color:'rgba(255,255,255,0.5)', transition:'all 0.25s',
  },
  pillActive: {
    background:'linear-gradient(135deg,var(--cyan),var(--purple))',
    color:'#050510', boxShadow:'0 0 16px rgba(0,240,255,0.4)',
  },
  form: { width:'100%', display:'flex', flexDirection:'column', gap:14 },
  footer: { fontSize:'0.72rem', color:'rgba(255,255,255,0.25)', textAlign:'center' },
};
