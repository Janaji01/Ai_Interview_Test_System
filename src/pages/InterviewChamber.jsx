import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';

/* ── Time limits ─────────────────────────────────────────────────────────── */
function getTimeLimit(difficulty, question) {
  if (difficulty === 'easy')   return null;
  if (difficulty === 'medium') return 10;
  // Hard mode: 15-30 seconds based on question length / complexity
  if (difficulty === 'hard') {
    return null;
  }
  return null;
}

/* ── Theme per difficulty ─────────────────────────────────────────────────── */
const THEME = {
  easy:   { bg:'radial-gradient(ellipse at 30% 10%,#0a1f0a,#050510)', accent:'#4ade80', glow:'rgba(74,222,128,0.3)',  textAccent:'#4ade80' },
  medium: { bg:'radial-gradient(ellipse at 50% 0%,#1a1000,#050510)',  accent:'#ffe45e', glow:'rgba(255,228,94,0.25)', textAccent:'#ffe45e' },
  hard:   { bg:'radial-gradient(ellipse at 50% 0%,#15000a,#020208)',  accent:'#ff2d78', glow:'rgba(255,45,120,0.3)',  textAccent:'#ff2d78' },
};

export default function InterviewChamber() {
  const navigate = useNavigate();
  const { questions, difficulty, setAnswers: saveAnswers } = useSession();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);  // MCQ index
  const [writtenText, setWrittenText] = useState('');
  const [submitted,   setSubmitted]   = useState(false);
  const [feedback,    setFeedback]    = useState(null);  // {correct, explanation}
  const [timeLeft,    setTimeLeft]    = useState(null);
  const [maxTime,     setMaxTime]     = useState(null);
  const [confetti,    setConfetti]    = useState([]);
  const [sweatLevel,  setSweatLevel]  = useState(0);

  const answersRef = useRef([]);
  const timerRef   = useRef(null);
  const inputRef   = useRef(null);

  const theme = THEME[difficulty] || THEME.easy;
  const question = questions?.[currentIdx];

  /* In hard mode, every question is treated as typed-answer (no MCQ) */
  const isHardMode = difficulty === 'hard';

  /* ── Guard ─────────────────────────────────────────────────────────────── */
  useEffect(() => { if (!questions?.length) navigate('/dashboard'); }, []);

  /* ── Reset state on question change ─────────────────────────────────────── */
  useEffect(() => {
    if (!question) return;
    clearTimeout(timerRef.current);
    setSelectedOpt(null);
    setWrittenText('');
    setSubmitted(false);
    setFeedback(null);
    setConfetti([]);
    setSweatLevel(0);

    const limit = getTimeLimit(difficulty, question);
    setTimeLeft(limit);
    setMaxTime(limit);

    // Auto-focus the text input in hard mode
    if (isHardMode) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [currentIdx, question]);

  /* ── Timer engine ────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (timeLeft === null || submitted) return;
    if (timeLeft === 0) { submit(true); return; }

    // Stress level for medium mode
    if (difficulty === 'medium' && maxTime) {
      const ratio = timeLeft / maxTime;
      setSweatLevel(ratio < 0.2 ? 5 : ratio < 0.35 ? 4 : ratio < 0.5 ? 3 : ratio < 0.7 ? 2 : ratio < 0.85 ? 1 : 0);
    }

    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, submitted]);

  /* ── Submit ──────────────────────────────────────────────────────────────── */
  const submit = useCallback((auto = false) => {
    if (submitted || !question) return;
    clearTimeout(timerRef.current);

    // Hard mode: all answers are typed/written regardless of original question type
    const isWritten = isHardMode || question.type === 'written';
    const answer    = isWritten ? writtenText : (auto ? null : selectedOpt);
    const isCorrect = isWritten ? null : (answer !== null && answer === question.correct);

    const record = {
      questionId: question.id ?? currentIdx,
      type: isHardMode ? 'written' : question.type,
      answer,
      isCorrect,
      question,
    };
    answersRef.current = [...answersRef.current, record];

    setSubmitted(true);
    setFeedback({ correct: isCorrect, explanation: question.explanation });

    // Easy-mode confetti on correct
    if (difficulty === 'easy' && isCorrect) spawnConfetti();

    const delay = isWritten ? 900 : difficulty === 'easy' ? 2200 : 1400;
    setTimeout(advance, delay);
  }, [submitted, question, selectedOpt, writtenText, currentIdx, difficulty]);

  const advance = useCallback(() => {
    // Use ref length as source of truth (avoids stale closure)
    if (answersRef.current.length >= questions.length) {
      saveAnswers(answersRef.current);
      navigate('/results');
    } else {
      setCurrentIdx(i => i + 1);
    }
  }, [questions.length, saveAnswers, navigate]);

  /* ── Confetti for easy-correct ───────────────────────────────────────────── */
  const spawnConfetti = () => {
    const colors = ['#4ade80','#00f0ff','#ffe45e','#ff9ff3','#a855f7','#ff6b6b'];
    setConfetti(Array.from({length:20},(_,i)=>({
      id:i, x:30+Math.random()*40, color:colors[i%colors.length],
      size:6+Math.random()*6, dur:0.9+Math.random()*0.6, delay:Math.random()*0.3,
    })));
  };

  if (!question) return null;

  const progress  = ((currentIdx) / questions.length) * 100;
  const timerPct  = timeLeft !== null && maxTime ? (timeLeft / maxTime) * 100 : 100;
  const urgent    = timeLeft !== null && timeLeft <= 5;
  const timerCol  = timerPct > 55 ? '#4ade80' : timerPct > 25 ? '#ffe45e' : '#ff2d78';
  const isLastQ   = currentIdx === questions.length - 1;

  /* Determine if this question shows typed input (hard mode = always typed) */
  const showTypedInput = isHardMode || question.type === 'written';
  const showMcqOptions = !isHardMode && question.type === 'mcq';

  return (
    <div style={{minHeight:'100vh',background:theme.bg,display:'flex',flexDirection:'column',position:'relative',overflow:'hidden'}}>
      <style>{`
        @keyframes confettiRise { 0%{transform:translateY(0) scale(1);opacity:1} 100%{transform:translateY(-160px) scale(0.3) rotate(360deg);opacity:0} }
        @keyframes sweatFall    { 0%{transform:translateY(0) scale(1);opacity:0.9} 100%{transform:translateY(80px) scale(0.4);opacity:0} }
        @keyframes urgPulse     { 0%,100%{box-shadow:0 0 12px #ff2d78} 50%{box-shadow:0 0 30px #ff2d78, 0 0 60px rgba(255,45,120,0.4)} }
        @keyframes optIn        { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:none} }
        @keyframes feedIn       { from{opacity:0;transform:scale(0.8)} to{opacity:1;transform:none} }
        @keyframes correctFlash { 0%,100%{background:rgba(74,222,128,0.12)} 50%{background:rgba(74,222,128,0.25)} }
        @keyframes wrongShake   { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
        @keyframes slideUp      { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:none} }
        @keyframes spin         { to{transform:rotate(360deg)} }
        @keyframes glowPulse    { 0%,100%{opacity:0.5} 50%{opacity:1} }
        @keyframes timerPulse   { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.15);opacity:0.7} }
        @keyframes borderGlow   { 0%,100%{border-color:rgba(255,45,120,0.3)} 50%{border-color:rgba(255,45,120,0.8)} }
        @keyframes tickFlash    { 0%{color:#ff2d78;text-shadow:0 0 20px #ff2d78} 100%{color:#ff6b9d;text-shadow:0 0 8px rgba(255,45,120,0.4)} }
      `}</style>

      {/* Sweat drops for medium */}
      {difficulty === 'medium' && Array.from({length:sweatLevel}).map((_,i)=>(
        <div key={i} style={{position:'fixed',top:64,left:`${10+i*17}%`,fontSize:'1.5rem',zIndex:99,
          animation:`sweatFall 1.4s ease-in ${i*0.28}s infinite`}}>💧</div>
      ))}

      {/* HEADER ─────────────────────────────────────────────────────────── */}
      <div style={{padding:'14px 24px 0',borderBottom:'1px solid rgba(255,255,255,0.07)',background:'rgba(5,5,20,0.7)',backdropFilter:'blur(12px)'}}>
        {/* Progress bar */}
        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:10}}>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.75rem',color:'rgba(255,255,255,0.4)',flexShrink:0}}>
            Q {currentIdx+1}/{questions.length}
          </span>
          <div style={{flex:1,height:6,background:'rgba(255,255,255,0.08)',borderRadius:3,overflow:'hidden'}}>
            <div style={{height:'100%',width:`${progress}%`,background:theme.accent,borderRadius:3,transition:'width 0.4s ease',boxShadow:`0 0 8px ${theme.glow}`}}/>
          </div>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.75rem',color:theme.accent,flexShrink:0}}>
            {difficulty?.toUpperCase()} · {isHardMode ? 'TYPE' : question.type?.toUpperCase()}
          </span>
        </div>

        {/* Timer bar */}
        {timeLeft !== null && (
          <div style={{marginBottom:12,animation:urgent?'urgPulse 0.8s ease-in-out infinite':'none'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.7rem',color:'rgba(255,255,255,0.4)'}}>TIME</span>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.7rem',color:timerCol,fontWeight:700}}>{timeLeft}s {urgent && '⚠️'}</span>
            </div>
            <div style={{height:6,background:'rgba(255,255,255,0.07)',borderRadius:3,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${timerPct}%`,background:`linear-gradient(90deg,${timerCol},${timerCol}bb)`,borderRadius:3,transition:'width 1s linear, background 0.5s ease',boxShadow:urgent?`0 0 12px ${timerCol}`:'none'}}/>
            </div>
          </div>
        )}
      </div>

      {/* BODY ─────────────────────────────────────────────────────────────── */}
      <div style={{flex:1,display:'flex',alignItems:'flex-start',justifyContent:'center',padding:'32px 24px 40px',overflowY:'auto'}}>
        <div style={{width:'100%',maxWidth:740,display:'flex',flexDirection:'column',gap:24}}>

          {/* ── HARD MODE: Prominent floating timer ─────────────────────── */}
          {isHardMode && timeLeft !== null && !submitted && (
            <div style={{
              display:'flex',alignItems:'center',justifyContent:'center',gap:16,
              padding:'14px 28px',borderRadius:16,
              background: urgent ? 'rgba(255,45,120,0.12)' : 'rgba(255,45,120,0.06)',
              border: `2px solid ${urgent ? 'rgba(255,45,120,0.6)' : 'rgba(255,45,120,0.2)'}`,
              animation: urgent ? 'borderGlow 0.6s ease-in-out infinite' : 'slideUp 0.3s ease both',
              boxShadow: urgent ? '0 0 30px rgba(255,45,120,0.2)' : 'none',
            }}>
              <span style={{fontSize:'1.6rem'}}>⏱️</span>
              <span style={{
                fontFamily:"'JetBrains Mono',monospace",
                fontSize: urgent ? '2rem' : '1.5rem',
                fontWeight:900,
                color: timerCol,
                animation: urgent ? 'timerPulse 0.5s ease-in-out infinite' : 'none',
                textShadow: `0 0 12px ${timerCol}44`,
                letterSpacing: '0.08em',
              }}>
                {timeLeft}s
              </span>
              <span style={{
                fontFamily:"'JetBrains Mono',monospace",fontSize:'0.7rem',
                color:'rgba(255,255,255,0.4)',letterSpacing:'0.1em',
              }}>
                {urgent ? '⚠️ HURRY!' : 'REMAINING'}
              </span>
            </div>
          )}

          {/* Question card */}
          <div style={{
            padding:'28px 28px 24px',background:'rgba(10,10,28,0.8)',backdropFilter:'blur(16px)',
            border:`1.5px solid ${submitted&&feedback?.correct===true?'rgba(74,222,128,0.4)':submitted&&feedback?.correct===false?'rgba(255,45,120,0.4)':'rgba(255,255,255,0.08)'}`,
            borderRadius:18,animation:'slideUp 0.4s ease both',position:'relative',overflow:'hidden',
            boxShadow: submitted&&feedback?.correct===true?'0 0 30px rgba(74,222,128,0.15)':submitted&&feedback?.correct===false?'0 0 30px rgba(255,45,120,0.15)':'0 4px 30px rgba(0,0,0,0.4)',
          }}>
            {/* Confetti burst */}
            {confetti.map(c=>(
              <div key={c.id} style={{position:'absolute',left:`${c.x}%`,bottom:'30%',width:c.size,height:c.size,borderRadius:'50%',background:c.color,boxShadow:`0 0 6px ${c.color}`,
                animation:`confettiRise ${c.dur}s ease-out ${c.delay}s both`}}/>
            ))}

            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16}}>
              <span style={{padding:'3px 12px',borderRadius:50,background:`${theme.accent}18`,border:`1px solid ${theme.accent}55`,color:theme.accent,fontFamily:"'JetBrains Mono',monospace",fontSize:'0.68rem',letterSpacing:'0.12em'}}>
                {isHardMode ? '✍️ TYPE ANSWER' : question.type==='mcq'?'MCQ':'WRITTEN'}
              </span>
              {isHardMode && (
                <span style={{padding:'3px 12px',borderRadius:50,background:'rgba(255,45,120,0.1)',border:'1px solid rgba(255,45,120,0.3)',color:'#ff2d78',fontFamily:"'JetBrains Mono',monospace",fontSize:'0.68rem'}}>💀 HARD</span>
              )}
              {isHardMode && maxTime && (
                <span style={{padding:'3px 12px',borderRadius:50,background:'rgba(255,45,120,0.08)',border:'1px solid rgba(255,45,120,0.2)',color:'#ff6b9d',fontFamily:"'JetBrains Mono',monospace",fontSize:'0.65rem'}}>
                  ⏱ {maxTime}s limit
                </span>
              )}
            </div>

            <p style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:600,fontSize:'clamp(1rem,2.5vw,1.2rem)',lineHeight:1.55,color:'white',margin:0}}>
              {question.question}
            </p>
          </div>

          {/* MCQ OPTIONS — only for easy/medium */}
          {showMcqOptions && (
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {question.options?.map((opt,i)=>{
                const isSelected = selectedOpt === i;
                const wasCorrect = submitted && i === question.correct;
                const wasWrong   = submitted && isSelected && i !== question.correct;
                const col = wasCorrect?'#4ade80':wasWrong?'#ff2d78':isSelected?theme.accent:'rgba(255,255,255,0.08)';
                const borderCol = wasCorrect?'rgba(74,222,128,0.6)':wasWrong?'rgba(255,45,120,0.6)':isSelected?`${theme.accent}88`:'rgba(255,255,255,0.1)';
                return (
                  <div
                    key={i}
                    onClick={()=>{if(!submitted)setSelectedOpt(i);}}
                    style={{
                      display:'flex',alignItems:'center',gap:14,padding:'16px 20px',
                      borderRadius:12,cursor:submitted?'default':'pointer',
                      background: wasCorrect?'rgba(74,222,128,0.08)':wasWrong?'rgba(255,45,120,0.08)':isSelected?`${theme.accent}10`:'rgba(255,255,255,0.04)',
                      border:`1.5px solid ${borderCol}`,
                      transition:'all 0.2s ease',
                      animation:`optIn 0.3s ${i*0.07}s ease both, ${wasWrong?'wrongShake 0.4s ease':'none'}`,
                      boxShadow:wasCorrect?'0 0 20px rgba(74,222,128,0.15)':wasWrong?'0 0 20px rgba(255,45,120,0.15)':'none',
                    }}
                  >
                    <div style={{width:28,height:28,borderRadius:'50%',border:`2px solid ${borderCol}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,background:wasCorrect?'#4ade80':wasWrong?'#ff2d78':'transparent',color:wasCorrect||wasWrong?'#050510':col,fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'0.85rem',transition:'all 0.2s'}}>
                      {wasCorrect?'✓':wasWrong?'✗':String.fromCharCode(65+i)}
                    </div>
                    <span style={{color:wasCorrect?'#4ade80':wasWrong?'#ff2d78':isSelected?theme.accent:'rgba(255,255,255,0.8)',fontFamily:"'Space Grotesk',sans-serif",fontSize:'0.95rem',flex:1}}>
                      {/* Strip leading "A. " / "1. " / "a) " prefixes that Groq sometimes adds */}
                      {String(opt).replace(/^[A-Da-d\d][.)\s]+\s*/, '')}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* TYPED INPUT — for hard mode (always) or written questions */}
          {showTypedInput && (
            <div style={{display:'flex',flexDirection:'column',gap:8}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.72rem',color:'rgba(255,255,255,0.35)',letterSpacing:'0.1em'}}>
                  {isHardMode ? '💀 TYPE YOUR ANSWER' : 'YOUR ANSWER'}
                </span>
                <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.72rem',color:theme.accent}}>{writtenText.trim().split(/\s+/).filter(Boolean).length} words</span>
              </div>
              <textarea
                ref={inputRef}
                value={writtenText}
                onChange={e=>setWrittenText(e.target.value)}
                disabled={submitted}
                placeholder={isHardMode ? 'Type your answer quickly — the clock is ticking! ⏱️' : 'Type your detailed answer here…'}
                rows={isHardMode ? 4 : 6}
                style={{
                  width:'100%',padding:'16px',
                  background: isHardMode ? 'rgba(15,5,20,0.9)' : 'rgba(10,10,28,0.8)',
                  border:`1.5px solid ${submitted ? `${theme.accent}55` : isHardMode ? 'rgba(255,45,120,0.2)' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius:14,color:'white',fontFamily:"'Space Grotesk',sans-serif",
                  fontSize: isHardMode ? '1.05rem' : '0.95rem',
                  lineHeight:1.6,resize:'vertical',outline:'none',
                  transition:'border-color 0.2s', boxSizing:'border-box',
                  ...(isHardMode && urgent && !submitted ? { animation: 'borderGlow 0.8s ease-in-out infinite' } : {}),
                }}
                onFocus={e=>e.target.style.borderColor=theme.accent}
                onBlur={e=>e.target.style.borderColor=submitted?`${theme.accent}55`:isHardMode?'rgba(255,45,120,0.2)':'rgba(255,255,255,0.1)'}
              />
              {isHardMode && !submitted && (
                <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.65rem',color:'rgba(255,255,255,0.3)',textAlign:'center'}}>
                  ⚡ All answers are AI-evaluated · Be concise and precise
                </span>
              )}
            </div>
          )}

          {/* FEEDBACK (easy mode shows correct/wrong; others show explanation too) */}
          {submitted && feedback && (
            <div style={{
              padding:'16px 20px',borderRadius:14,animation:'feedIn 0.35s ease both',
              background: feedback.correct===true?'rgba(74,222,128,0.08)':feedback.correct===false?'rgba(255,45,120,0.08)':'rgba(255,255,255,0.05)',
              border:`1px solid ${feedback.correct===true?'rgba(74,222,128,0.3)':feedback.correct===false?'rgba(255,45,120,0.3)':'rgba(255,255,255,0.12)'}`,
            }}>
              {feedback.correct === true && <p style={{color:'#4ade80',fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'1rem',margin:'0 0 6px'}}>✅ Correct! {difficulty==='easy'?'🎉 Great job!':''}</p>}
              {feedback.correct === false && <p style={{color:'#ff2d78',fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'1rem',margin:'0 0 6px'}}>❌ Incorrect{difficulty==='easy'?' — keep going!':''}</p>}
              {feedback.correct === null && <p style={{color:theme.accent,fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'1rem',margin:'0 0 6px'}}>{isHardMode ? '💀 Answer recorded — AI will evaluate.' : '✍️ Answer saved — AI will evaluate this.'}</p>}
              {feedback.explanation && !isHardMode && (
                <p style={{color:'rgba(255,255,255,0.6)',fontFamily:"'Space Grotesk',sans-serif",fontSize:'0.88rem',lineHeight:1.5,margin:0}}>
                  {feedback.explanation}
                </p>
              )}
              {isHardMode && (
                <p style={{color:'rgba(255,255,255,0.4)',fontFamily:"'JetBrains Mono',monospace",fontSize:'0.75rem',lineHeight:1.5,margin:0}}>
                  No hints in hard mode — results will be shown at the end.
                </p>
              )}
            </div>
          )}

          {/* SUBMIT BUTTON */}
          {!submitted && (
            <button
              onClick={()=>submit(false)}
              disabled={showMcqOptions ? selectedOpt===null : writtenText.trim().length<3}
              style={{
                padding:'15px',borderRadius:14,border:'none',fontFamily:"'Space Grotesk',sans-serif",
                fontWeight:800,fontSize:'1rem',cursor:'pointer',transition:'all 0.2s',
                background: (showMcqOptions ? selectedOpt===null : writtenText.trim().length<3) ? 'rgba(255,255,255,0.07)' : `linear-gradient(135deg,${theme.accent},${difficulty==='easy'?'#22d3ee':difficulty==='medium'?'#ff9f43':'#a855f7'})`,
                color:(showMcqOptions ? selectedOpt===null : writtenText.trim().length<3)?'rgba(255,255,255,0.3)':'#050510',
                boxShadow:(showMcqOptions ? selectedOpt!==null : writtenText.trim().length>=3)?`0 0 25px ${theme.glow}`:'none',
              }}
            >
              {isLastQ ? '🏁 Submit & See Results' : isHardMode ? '💀 Submit & Next' : showTypedInput ? '✍️ Save Answer & Continue' : 'Submit Answer →'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
