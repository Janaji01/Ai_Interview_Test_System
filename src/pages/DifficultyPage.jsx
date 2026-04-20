import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useSession } from '../hooks/useSession';
import { useEffect } from 'react';

const LEVELS = [
  {
    id: 'easy', label: 'EASY', icon: '🌱', tagline: 'Warm Up Mode',
    desc: '5 MCQ questions · No timer · Instant feedback · Party effects!',
    color: '#4ade80', glow: 'rgba(74,222,128,0.3)', border: 'rgba(74,222,128,0.4)',
    bg: 'rgba(74,222,128,0.06)', gradient: 'linear-gradient(135deg,#4ade80,#22d3ee)',
    stats: ['5 Qs', 'No Timer', 'Basic AI'],
  },
  {
    id: 'medium', label: 'MEDIUM', icon: '⚡', tagline: 'Challenge Mode',
    desc: '10 MCQ questions · 10-second timer · Stress animations · Deep scoring.',
    color: '#ffe45e', glow: 'rgba(255,228,94,0.3)', border: 'rgba(255,228,94,0.4)',
    bg: 'rgba(255,228,94,0.06)', gradient: 'linear-gradient(135deg,#ffe45e,#ff9f43)',
    stats: ['10 Qs', '10s/Q', 'Deep AI'],
  },
  {
    id: 'hard', label: 'HARD', icon: '💀', tagline: 'Brutal Mode',
    desc: '20 questions · Type your answers · No timer · Full AI evaluation. No mercy.',
    color: '#ff2d78', glow: 'rgba(255,45,120,0.35)', border: 'rgba(255,45,120,0.45)',
    bg: 'rgba(255,45,120,0.07)', gradient: 'linear-gradient(135deg,#ff2d78,#a855f7)',
    stats: ['20 Qs', 'No timer', 'Full AI'],
  },
];

export default function DifficultyPage() {
  const navigate = useNavigate();
  const { interviewType, subType, resumeText, setDifficulty } = useSession();
  const [selected, setSelected] = useState(null);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    setLaunching(false);
  }, []);

  const sel = LEVELS.find(l => l.id === selected);

  const handleLaunch = () => {
    if (!selected || launching) return;
    setLaunching(true);
    setDifficulty(selected);
    navigate('/countdown');
  };

  return (
    <div style={pg.page}>
      <style>{`
        @keyframes cardIn { from{opacity:0;transform:scale(0.92)translateY(20px)}to{opacity:1;transform:none} }
        @keyframes voltArc { 0%,100%{opacity:0.5}50%{opacity:1} }
        @keyframes levitate { 0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{transform:scale(1)}50%{transform:scale(1.04)} }
        @keyframes blobFloat { 0%,100%{transform:translate(0,0)}50%{transform:translate(15px,-15px)} }
      `}</style>

      {sel && <>
        <div style={{...pg.blob, top:-100, left:-60, background:`radial-gradient(circle,${sel.glow},transparent 70%)`}} />
        <div style={{...pg.blob, bottom:-80, right:-60, background:`radial-gradient(circle,${sel.glow},transparent 70%)`, animationDelay:'3s'}} />
      </>}

      <NavBar back={interviewType==='resume'?'/resume':interviewType==='government'?'/government':interviewType==='role'?'/roles':'/dashboard'} />

      <main style={pg.main}>
        <div style={pg.header}>
          <div style={pg.pill}>STEP 3 OF 3 · DIFFICULTY</div>
          <h1 style={pg.h1}>Choose Your Challenge Level</h1>
          <p style={pg.sub}>Number of questions, time pressure and AI scoring depth depend on this choice.</p>
        </div>

        {/* Intensity meter */}
        <div style={pg.meter}>
          <span style={pg.meterLabel}>INTENSITY</span>
          <div style={pg.meterTrack}>
            {LEVELS.map((l,i) => (
              <div key={l.id} style={{
                ...pg.meterSeg,
                background: selected && LEVELS.findIndex(x=>x.id===selected)>=i ? l.gradient : 'rgba(255,255,255,0.07)',
                transition:'all 0.4s ease',
              }}/>
            ))}
          </div>
          <span style={pg.meterLabel}>{selected ? `${LEVELS.findIndex(l=>l.id===selected)+1}/3` : '—'}</span>
        </div>

        {/* Cards */}
        <div style={pg.grid}>
          {LEVELS.map((level, i) => <DiffCard key={level.id} level={level} selected={selected===level.id} idx={i} onSelect={()=>setSelected(level.id)} />)}
        </div>



        {/* Launch button */}
        <div style={{display:'flex',justifyContent:'center'}}>
          <button
            onClick={handleLaunch}
            disabled={!selected || launching}
            style={{
              padding:'18px 60px', borderRadius:16, border:'none',
              background: launching ? 'rgba(255,255,255,0.08)' : sel ? sel.gradient : 'rgba(255,255,255,0.08)',
              color: launching||!sel ? 'rgba(255,255,255,0.3)' : '#050510',
              fontFamily:"'Space Grotesk',sans-serif", fontWeight:900, fontSize:'1.1rem',
              cursor: selected&&!launching ? 'pointer':'not-allowed',
              boxShadow: sel&&!launching ? `0 0 40px ${sel.glow}`:'none',
              animation: sel&&!launching ? 'pulse 2s ease-in-out infinite':'none',
              transition:'all 0.3s ease', minWidth:320,
              display:'flex', alignItems:'center', justifyContent:'center', gap:12,
            }}
          >
            {launching ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{animation:'spin 0.8s linear infinite'}}>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
                </svg>
                Connecting Options...
              </>
            ) : sel ? `🚀 Launch ${sel.label} Mode` : 'Select a difficulty'}
          </button>
        </div>
      </main>
    </div>
  );
}

function DiffCard({ level, selected, idx, onSelect }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={onSelect}
      onMouseEnter={()=>setHov(true)}
      onMouseLeave={()=>setHov(false)}
      style={{
        padding:'24px 20px', borderRadius:20, cursor:'pointer',
        border:`1.5px solid ${selected?level.border:hov?`${level.border}88`:'rgba(255,255,255,0.07)'}`,
        background: selected?level.bg:hov?level.bg:'rgba(10,10,28,0.72)',
        boxShadow: selected?`0 0 50px ${level.glow},0 20px 40px rgba(0,0,0,0.5)`:hov?`0 0 25px ${level.glow}50`:'0 4px 24px rgba(0,0,0,0.4)',
        transform: selected?'scale(1.04)translateY(-6px)':hov?'scale(1.02)translateY(-3px)':'none',
        transition:'all 0.28s cubic-bezier(0.4,0,0.2,1)',
        backdropFilter:'blur(16px)', position:'relative', overflow:'hidden',
        display:'flex', flexDirection:'column', gap:14,
        animation:`cardIn 0.4s ${idx*0.1}s ease both`,
      }}
    >
      {selected && <div style={{position:'absolute',top:12,right:12,padding:'3px 12px',borderRadius:50,background:level.gradient,fontFamily:"'JetBrains Mono',monospace",fontSize:'0.65rem',color:'#050510',fontWeight:700}}>SELECTED ✓</div>}

      {/* Voltage bars */}
      <div style={{display:'flex',gap:5,alignItems:'flex-end',height:32}}>
        {[1,2,3].map(v=>(
          <div key={v} style={{
            flex:1, borderRadius:3,
            height: 8+v*6,
            background: v<=(idx+1) ? level.gradient : 'rgba(255,255,255,0.1)',
            boxShadow: v<=(idx+1) && (selected||hov) ? `0 0 8px ${level.glow}`:'none',
            animation: (selected||hov)&&v<=(idx+1) ? `voltArc ${0.5+v*0.2}s ease-in-out infinite`:'none',
          }}/>
        ))}
      </div>

      <div style={{textAlign:'center',padding:'4px 0'}}>
        <div style={{fontSize:'2.8rem',animation:selected||hov?'levitate 2s ease-in-out infinite':'none'}}>{level.icon}</div>
        <h2 style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:900,fontSize:'1.5rem',color:selected||hov?level.color:'white',letterSpacing:'0.08em',margin:'8px 0 0'}}>{level.label}</h2>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.75rem',color:level.color,letterSpacing:'0.1em'}}>{level.tagline}</div>
      </div>

      <p style={{color:'rgba(255,255,255,0.55)',fontSize:'0.85rem',lineHeight:1.5,textAlign:'center'}}>{level.desc}</p>

      <div style={{display:'flex',background:'rgba(0,0,0,0.25)',borderRadius:10,padding:'10px 0'}}>
        {level.stats.map((s,i)=>(
          <div key={i} style={{flex:1,textAlign:'center',borderRight:i<2?'1px solid rgba(255,255,255,0.08)':'none'}}>
            <div style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'0.95rem',color:level.color}}>{s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const pg = {
  page:{minHeight:'100vh',background:'radial-gradient(ellipse at 50% 0%,#0d0025 0%,#050510 70%)',position:'relative',overflow:'hidden'},
  blob:{position:'fixed',width:600,height:600,borderRadius:'50%',animation:'blobFloat 14s ease-in-out infinite',pointerEvents:'none',zIndex:0},
  main:{position:'relative',zIndex:1,maxWidth:1000,margin:'0 auto',padding:'48px 24px 100px',display:'flex',flexDirection:'column',gap:32},
  header:{textAlign:'center'},
  pill:{display:'inline-block',padding:'5px 18px',borderRadius:50,background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.12)',color:'rgba(255,255,255,0.6)',fontFamily:"'JetBrains Mono',monospace",fontSize:'0.72rem',letterSpacing:'0.15em',marginBottom:14},
  h1:{fontFamily:"'Space Grotesk',sans-serif",fontWeight:800,fontSize:'clamp(1.8rem,4vw,2.6rem)',margin:'0 0 12px'},
  sub:{color:'rgba(255,255,255,0.5)',fontSize:'1rem'},
  meter:{display:'flex',alignItems:'center',gap:16,padding:'12px 20px',background:'rgba(255,255,255,0.04)',borderRadius:12,border:'1px solid rgba(255,255,255,0.07)'},
  meterLabel:{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.75rem',color:'rgba(255,255,255,0.4)',letterSpacing:'0.1em',flexShrink:0},
  meterTrack:{flex:1,display:'flex',gap:6},
  meterSeg:{flex:1,height:8,borderRadius:4},
  grid:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:24},
};
