import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { evaluateWrittenAnswer } from '../services/groqService';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';

const GRADE_MAP = s => s>=90?'A+':s>=80?'A':s>=70?'B':s>=55?'C':s>=40?'D':'F';
const GRADE_COLOR = { 'A+':'#4ade80','A':'#4ade80','B':'#22d3ee','C':'#ffe45e','D':'#ff9f43','F':'#ff2d78' };

export default function ResultsPage() {
  const navigate  = useNavigate();
  const { answers, questions, difficulty, interviewType, setSessionResults, reset } = useSession();

  const [writtenEvals, setWrittenEvals] = useState({});  // questionId → {score,grade,feedback}
  const [evalLoading,  setEvalLoading]  = useState(false);
  const [expanded,     setExpanded]     = useState(null);

  // Guard
  useEffect(() => { if (!answers?.length) navigate('/dashboard'); }, []);

  // Evaluate all written answers with Groq
  useEffect(() => {
    const written = answers.filter(a => a.type === 'written');
    if (!written.length) return;
    setEvalLoading(true);
    Promise.all(
      written.map(a => evaluateWrittenAnswer(a.question, a.answer || '').then(ev => ({ id: a.questionId, ev })))
    ).then(results => {
      const map = {};
      results.forEach(({ id, ev }) => { map[id] = ev; });
      setWrittenEvals(map);
      setEvalLoading(false);
    }).catch(() => setEvalLoading(false));
  }, []);

  // Compute scores
  const mcqAnswers     = answers.filter(a => a.type === 'mcq');
  const writtenAnswers = answers.filter(a => a.type === 'written');
  const mcqCorrect     = mcqAnswers.filter(a => a.isCorrect).length;
  const mcqScore       = mcqAnswers.length ? Math.round((mcqCorrect / mcqAnswers.length) * 100) : null;

  const writtenScores  = writtenAnswers.map(a => writtenEvals[a.questionId]?.score ?? null).filter(s => s !== null);
  const writtenAvg     = writtenScores.length ? Math.round(writtenScores.reduce((a,b)=>a+b,0) / writtenScores.length) : null;

  const totalScore = mcqScore !== null && writtenAvg !== null
    ? Math.round((mcqScore + writtenAvg) / 2)
    : mcqScore ?? writtenAvg ?? 0;

  const grade      = GRADE_MAP(totalScore);
  const gradeColor = GRADE_COLOR[grade];
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (totalScore / 100) * circumference;

  const { user } = useAuth();
  const [saved, setSaved] = useState(false);

  // Save results to Supabase when evaluation is complete
  useEffect(() => {
    if (!user || saved || evalLoading || answers.length === 0) return;
    
    const saveToDB = async () => {
      try {
        await supabase.from('interview_results').insert({
          user_id: user.id,
          user_email: user.email,
          username: user.user_metadata?.username || '',
          interview_type: interviewType || 'unknown',
          difficulty: difficulty || 'unknown',
          score: totalScore,
          grade: grade,
        });
        setSaved(true);
        console.log('Results saved to Supabase');
      } catch (err) {
        console.error('Failed to save results:', err);
      }
    };
    
    saveToDB();
  }, [user, totalScore, evalLoading, saved]);

  const handleRetry  = () => { reset(); navigate('/dashboard'); };
  const handleNew    = () => { reset(); navigate('/dashboard'); };

  return (
    <div style={pg.page}>
      <style>{`
        @keyframes slideUp   { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:none} }
        @keyframes gaugeAnim { from{stroke-dashoffset:${circumference}} to{stroke-dashoffset:${dashOffset}} }
        @keyframes blobF     { 0%,100%{transform:translate(0,0)}50%{transform:translate(15px,-15px)} }
        @keyframes spin      { to{transform:rotate(360deg)} }
        @keyframes popIn     { from{transform:scale(0.7);opacity:0} to{transform:scale(1);opacity:1} }
      `}</style>

      <div style={{...pg.blob,top:-100,right:-80,background:`radial-gradient(circle,${gradeColor}18,transparent 70%)`}}/>

      {/* Header */}
      <div style={pg.header}>
        <div style={{...pg.chip,color:gradeColor,borderColor:`${gradeColor}40`,background:`${gradeColor}10`}}>
          INTERVIEW COMPLETE
        </div>
        <h1 style={pg.h1}>Session Results</h1>
        <p style={pg.sub}>{difficulty?.toUpperCase()} · {interviewType?.toUpperCase()} · {answers.length} questions</p>
      </div>

      <main style={pg.main}>
        {/* Score card */}
        <div style={{...pg.card,textAlign:'center',animation:'popIn 0.5s ease both'}}>
          {/* Circular gauge */}
          <div style={{position:'relative',width:140,height:140,margin:'0 auto 16px'}}>
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="54" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10"/>
              <circle cx="70" cy="70" r="54" fill="none"
                stroke={gradeColor} strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 70 70)"
                style={{animation:'gaugeAnim 1.2s cubic-bezier(0.4,0,0.2,1) 0.3s both',filter:`drop-shadow(0 0 8px ${gradeColor})`}}
              />
            </svg>
            <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
              <span style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:900,fontSize:'2rem',color:gradeColor}}>{totalScore}%</span>
              <span style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:800,fontSize:'1.1rem',color:'rgba(255,255,255,0.5)'}}>{grade}</span>
            </div>
          </div>

          {/* Stats row */}
          <div style={{display:'flex',gap:0,background:'rgba(0,0,0,0.3)',borderRadius:12,overflow:'hidden',marginTop:8}}>
            {[
              ['MCQ Score',   mcqScore  !== null ? `${mcqScore}%`  : '—', '#00f0ff'],
              ['MCQ Correct', mcqAnswers.length  ? `${mcqCorrect}/${mcqAnswers.length}` : '—', '#4ade80'],
              ['Written Avg', writtenAvg!== null ? `${writtenAvg}%`: evalLoading?'…':'—', '#a855f7'],
            ].map(([label,val,col],i)=>(
              <div key={label} style={{flex:1,padding:'14px 8px',borderRight:i<2?'1px solid rgba(255,255,255,0.06)':'none',textAlign:'center'}}>
                <div style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'1.1rem',color:col}}>{val}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.65rem',color:'rgba(255,255,255,0.35)',letterSpacing:'0.08em',marginTop:3}}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Written eval loading notice */}
        {evalLoading && (
          <div style={{display:'flex',alignItems:'center',gap:12,padding:'14px 20px',background:'rgba(168,85,247,0.08)',border:'1px solid rgba(168,85,247,0.2)',borderRadius:12}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2.5" style={{animation:'spin 0.8s linear infinite',flexShrink:0}}>
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
            </svg>
            <span style={{color:'#a855f7',fontFamily:"'JetBrains Mono',monospace",fontSize:'0.8rem'}}>
              AI evaluating written answers…
            </span>
          </div>
        )}

        {/* Question breakdown */}
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          <h2 style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'1.1rem',color:'rgba(255,255,255,0.7)',margin:0,letterSpacing:'0.05em'}}>
            QUESTION BREAKDOWN
          </h2>
          {answers.map((ans, i)=>{
            const written = writtenEvals[ans.questionId];
            const isOpen  = expanded === i;
            const col = ans.type==='mcq'
              ? (ans.isCorrect ? '#4ade80' : '#ff2d78')
              : written ? GRADE_COLOR[GRADE_MAP(written.score)] : '#a855f7';
            return (
              <div
                key={i}
                style={{background:'rgba(10,10,28,0.7)',border:`1px solid ${isOpen?col:col+'44'}`,borderRadius:14,overflow:'hidden',transition:'border-color 0.2s'}}
              >
                <div
                  style={{display:'flex',alignItems:'center',gap:12,padding:'14px 18px',cursor:'pointer'}}
                  onClick={()=>setExpanded(isOpen?null:i)}
                >
                  <div style={{width:30,height:30,borderRadius:'50%',background:col+'22',border:`2px solid ${col}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:'0.8rem',fontWeight:700,color:col}}>
                    {ans.type==='mcq' ? (ans.isCorrect?'✓':'✗') : (written?GRADE_MAP(written.score):'?')}
                  </div>
                  <p style={{flex:1,fontFamily:"'Space Grotesk',sans-serif",fontSize:'0.9rem',color:'rgba(255,255,255,0.8)',margin:0,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
                    Q{i+1}: {ans.question?.question}
                  </p>
                  <span style={{color:'rgba(255,255,255,0.3)',fontSize:'0.8rem'}}>{isOpen?'▲':'▼'}</span>
                </div>
                {isOpen && (
                  <div style={{padding:'0 18px 16px',borderTop:`1px solid ${col}22`,display:'flex',flexDirection:'column',gap:10}}>
                    {ans.type==='mcq' && <>
                      <p style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.78rem',color:'rgba(255,255,255,0.4)',margin:0}}>
                        Your answer: <span style={{color:ans.isCorrect?'#4ade80':'#ff2d78'}}>{ans.question?.options?.[ans.answer] ?? '(skipped)'}</span>
                        {!ans.isCorrect && ans.question?.correct !== undefined && (
                          <span> · Correct: <span style={{color:'#4ade80'}}>{ans.question.options?.[ans.question.correct]}</span></span>
                        )}
                      </p>
                      {ans.question?.explanation && <p style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:'0.85rem',color:'rgba(255,255,255,0.55)',margin:0,lineHeight:1.5}}>{ans.question.explanation}</p>}
                    </>}
                    {ans.type==='written' && <>
                      <p style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:'0.85rem',color:'rgba(255,255,255,0.55)',margin:0,lineHeight:1.5,borderLeft:`2px solid ${col}`,paddingLeft:12}}>
                        {ans.answer || <em style={{opacity:0.4}}>No answer provided</em>}
                      </p>
                      {written && <p style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:'0.85rem',color:col,margin:0,lineHeight:1.5}}>
                        🤖 AI: {written.feedback} ({written.score}/100)
                      </p>}
                      {!written && evalLoading && <p style={{color:'rgba(255,255,255,0.3)',fontSize:'0.8rem',margin:0}}>Evaluating…</p>}
                    </>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
          <button onClick={handleRetry} style={{...pg.btn,background:`linear-gradient(135deg,${gradeColor},#a855f7)`,flex:2}}>
            🔄 Try Again (Same Type)
          </button>
          <button onClick={handleNew} style={{...pg.btnSec,flex:1}}>
            🏠 Dashboard
          </button>
        </div>
      </main>
    </div>
  );
}

const pg = {
  page:{minHeight:'100vh',background:'radial-gradient(ellipse at 50% 0%,#0d0025,#050510)',position:'relative',overflow:'hidden'},
  blob:{position:'fixed',width:500,height:500,borderRadius:'50%',animation:'blobF 12s ease-in-out infinite',pointerEvents:'none',zIndex:0},
  header:{textAlign:'center',padding:'40px 24px 0',position:'relative',zIndex:1},
  chip:{display:'inline-block',padding:'5px 18px',borderRadius:50,border:'1px solid',fontFamily:"'JetBrains Mono',monospace",fontSize:'0.72rem',letterSpacing:'0.15em',marginBottom:14},
  h1:{fontFamily:"'Space Grotesk',sans-serif",fontWeight:800,fontSize:'clamp(1.8rem,4vw,2.6rem)',margin:'0 0 8px'},
  sub:{color:'rgba(255,255,255,0.45)',fontFamily:"'JetBrains Mono',monospace",fontSize:'0.82rem',letterSpacing:'0.1em'},
  main:{position:'relative',zIndex:1,maxWidth:680,margin:'0 auto',padding:'32px 24px 80px',display:'flex',flexDirection:'column',gap:20,animation:'slideUp 0.4s ease both'},
  card:{padding:'28px',background:'rgba(10,10,28,0.8)',backdropFilter:'blur(16px)',border:'1px solid rgba(255,255,255,0.09)',borderRadius:20},
  btn:{padding:'15px',borderRadius:14,border:'none',fontFamily:"'Space Grotesk',sans-serif",fontWeight:800,fontSize:'1rem',color:'#050510',cursor:'pointer'},
  btnSec:{padding:'15px',borderRadius:14,border:'1px solid rgba(255,255,255,0.15)',background:'rgba(255,255,255,0.05)',fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:'0.95rem',color:'rgba(255,255,255,0.7)',cursor:'pointer'},
};
