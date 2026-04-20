import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { fetchQuestions } from '../services/questionService';

const EASY_COLORS  = ['#ff6b6b','#feca57','#48dbfb','#ff9ff3','#54a0ff','#00f0ff'];
const EASY_MSGS    = ['Get Ready!','Almost there!','BRACE UP!',''];
const MEDIUM_MSGS  = ['Stress incoming…','Ticking starts…','Last chance!',''];
const HARD_MSGS    = ['No second chances.','Your funeral.','LAST CHANCE!',''];

export default function CountdownPage() {
  const navigate = useNavigate();
  const { interviewType, subType, resumeText, difficulty, questions, setQuestions } = useSession();
  const [count, setCount] = useState(3);
  const [go,    setGo]    = useState(false);
  const [isFetched, setIsFetched] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // Start fetching questions in the background!
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchQuestions({ interviewType, subType, difficulty, resumeText }, controller.signal)
      .then(qs => {
        if (active) {
          setQuestions(qs);
          setIsFetched(true);
        }
      })
      .catch(e => {
        if (active && e.message !== 'Aborted by user' && e.name !== 'AbortError') {
          setFetchError(e.message);
          setIsFetched(true); // force proceed to show error or crash out
        }
      });
    return () => { 
      active = false; 
      controller.abort(); 
    };
  }, [difficulty, interviewType, resumeText, subType, setQuestions]);

  // Guard: missing difficulty
  useEffect(() => { if (!difficulty) navigate('/dashboard'); }, [difficulty, navigate]);

  // Fast Countdown ticker designed to mask API latency
  useEffect(() => {
    if (count > 0) {
      const pace = 350; // Ultra-fast countdown as requested
      const t = setTimeout(() => setCount(c => c - 1), pace);
      return () => clearTimeout(t);
    }
    
    if (count === 0 && isFetched) {
      // Forcibly show "Let's start interview" for at least 600ms even if API finished immediately
      const delayTimer = setTimeout(() => {
        setGo(true);
        setTimeout(() => navigate('/chamber', { replace: true }), 400);
      }, 600);
      return () => clearTimeout(delayTimer);
    }
  }, [count, isFetched, navigate]);

  // Stable particle list for easy mode
  const particles = useMemo(() =>
    Array.from({ length: 24 }, (_, i) => ({
      x: (i * 17 + 5) % 95, y: (i * 23 + 10) % 80,
      size: 6 + (i % 5), delay: (i * 0.3) % 3,
      dur: 2.5 + (i % 3) * 0.5,
      color: EASY_COLORS[i % EASY_COLORS.length],
    })), []);

  const theme = {
    easy:   { bg:'#0a200a', accent:'#4ade80', glowBase:'rgba(74,222,128,0.4)' },
    medium: { bg:'#1a1000', accent:'#ffe45e', glowBase:'rgba(255,228,94,0.4)' },
    hard:   { bg:'#12000a', accent:'#ff2d78', glowBase:'rgba(255,45,120,0.5)' },
  }[difficulty] || { bg:'#0d0015', accent:'#00f0ff', glowBase:'rgba(0,240,255,0.3)' };

  const numColor = go ? theme.accent
    : difficulty === 'easy' ? EASY_COLORS[3 - count] ?? '#fff'
    : theme.accent;

  // Sweat drops mapped to low numbers for Medium mode
  const sweatCount = difficulty === 'medium' && count <= 2 && count > 0 ? 3 : 0;
  // Glitch intensity active only for Hard Mode
  const hardActive  = difficulty === 'hard';

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:`radial-gradient(ellipse at 50% 40%,${theme.bg} 0%,#020208 70%)`,
      position:'relative', overflow:'hidden', flexDirection:'column', gap:0,
    }}>
      <style>{`
        @keyframes countPop  { 0%{transform:scale(0.3) rotate(-8deg);opacity:0} 65%{transform:scale(1.15) rotate(2deg)} 100%{transform:scale(1) rotate(0);opacity:1} }
        @keyframes goBlast   { 0%{transform:scale(0.6);opacity:0} 50%{transform:scale(1.25)} 100%{transform:scale(1);opacity:1} }
        @keyframes stressShk { 0%,100%{transform:translate(0)} 20%{transform:translate(-5px,-3px)} 40%{transform:translate(5px,3px)} 60%{transform:translate(-4px,4px)} 80%{transform:translate(4px,-4px)} }
        @keyframes glitchNum { 0%,88%,100%{clip-path:none;transform:none;color:inherit} 89%{clip-path:inset(10% 0 70% 0);transform:translate(-6px);color:#ff0055} 91%{clip-path:inset(60% 0 15% 0);transform:translate(6px);color:#ff0055} 93%{clip-path:inset(30% 0 40% 0);transform:translate(-4px)} 95%{clip-path:none} }
        @keyframes sweatFall { 0%{transform:translateY(0) scale(1);opacity:0.9} 100%{transform:translateY(70px) scale(0.4);opacity:0} }
        @keyframes floatP    { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-18px) scale(1.08)} }
        @keyframes ringPulse { 0%,100%{transform:scale(0.9);opacity:0.5} 50%{transform:scale(1.1);opacity:0.15} }
        @keyframes flashIn   { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
      `}</style>
      
      {fetchError && (
        <div style={{position:'absolute', zIndex:100, background:'rgba(255,45,120,0.1)', border:'1px solid #ff2d78', padding:'20px', borderRadius:'12px', textAlign:'center', backdropFilter:'blur(10px)'}}>
          <h2 style={{color:'#ff2d78', margin:'0 0 10px', fontFamily:"'Space Grotesk',sans-serif"}}>Connection Failed</h2>
          <p style={{color:'white', opacity:0.8, fontSize:'0.9rem', maxWidth:400}}>{fetchError}</p>
          <button onClick={() => navigate('/difficulty')} style={{marginTop:15, padding:'10px 24px', background:'#ff2d78', border:'none', borderRadius:'8px', color:'white', fontWeight:'bold', cursor:'pointer'}}>Go Back</button>
        </div>
      )}

      {/* Easy: floating confetti particles */}
      {difficulty === 'easy' && particles.map(p => (
        <div key={p.x} style={{
          position:'fixed', left:`${p.x}%`, top:`${p.y}%`,
          width:p.size, height:p.size, borderRadius:'50%',
          background:p.color, boxShadow:`0 0 8px ${p.color}`,
          animation:`floatP ${p.dur}s ease-in-out ${p.delay}s infinite`,
          pointerEvents:'none', zIndex:0,
        }}/>
      ))}

      {/* Ambient ring pulses */}
      {[140,200,260].map((r,i)=>(
        <div key={r} style={{
          position:'fixed', top:'50%', left:'50%',
          width:r, height:r, marginTop:-r/2, marginLeft:-r/2,
          borderRadius:'50%', border:`1px solid ${theme.accent}`,
          animation:`ringPulse ${1.5+i*0.6}s ease-in-out ${i*0.3}s infinite`,
          pointerEvents:'none', zIndex:0,
        }}/>
      ))}

      {/* Main content */}
      <div style={{position:'relative',zIndex:10,textAlign:'center',userSelect:'none'}}>

        {/* Medium sweat drops */}
        {Array.from({length:sweatCount}).map((_,i)=>(
          <div key={i} style={{
            position:'absolute', top:-30,
            left:`${15+i*16}%`, fontSize:'1.6rem', zIndex:20,
            animation:`sweatFall 1.3s ease-in ${i*0.25}s infinite`,
          }}>💧</div>
        ))}

        {/* The giant number / text */}
        <div
          key={go?'go':count}
          style={{
            fontSize: go ? '5rem' : count === 0 ? '3rem' : '11rem',
            fontFamily:"'Space Grotesk',sans-serif", fontWeight:900,
            color: numColor, lineHeight:1,
            textShadow:`0 0 60px ${numColor}, 0 0 120px ${numColor}55`,
            animation: go
              ? 'goBlast 0.6s cubic-bezier(0.36,0.07,0.19,0.97) both'
              : hardActive && count > 0
                ? `countPop 0.6s ease both, glitchNum 2.5s ${Math.random()*0.5}s infinite`
                : difficulty==='medium' && count > 0 && count <= 2
                  ? 'countPop 0.6s ease both, stressShk 0.45s ease-in-out infinite'
                  : count === 0 ? 'flashIn 0.5s ease both, ringPulse 1.5s infinite' : 'countPop 0.6s ease both',
          }}
        >
          {go
            ? (difficulty==='easy'?'🎉':difficulty==='medium'?'⚡':'💀')
            : count === 0 ? "Let's start interview" : count}
        </div>

        {/* Removed sub-messages entirely per user request */}

        {/* Mode badge */}
        <div style={{
          marginTop:36, display:'inline-block',
          padding:'6px 22px', borderRadius:50,
          border:`1px solid ${theme.accent}40`,
          color:theme.accent, opacity:0.55,
          fontFamily:"'JetBrains Mono',monospace",
          fontSize:'0.75rem', letterSpacing:'0.15em',
        }}>
          {difficulty?.toUpperCase()} MODE · {questions?.length ?? 0} QUESTIONS
        </div>

        {/* Hard mode: skull row */}
        {difficulty === 'hard' && !go && count > 0 && (
          <div style={{marginTop:24, fontSize:'1.8rem', opacity:0.4, letterSpacing:8}}>
            {'💀'.repeat(Math.max(1, 4 - count))}
          </div>
        )}
      </div>
    </div>
  );
}
