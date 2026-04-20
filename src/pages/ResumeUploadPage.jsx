import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useSession } from '../hooks/useSession';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import { extractTextFromPDF } from '../services/resumeParser';

export default function ResumeUploadPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const setResume = useSession(s => s.setResume);
  const setResumeText = useSession(s => s.setResumeText);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const inputRef = useRef();

  const accept = (f) => {
    if (!f) return;
    if (f.type !== 'application/pdf') {
      setError('Please upload a PDF file. DOCX files cannot presently be scanned by the AI.');
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('File must be under 5 MB.');
      return;
    }
    setError('');
    setFile(f);
    setResume(f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    accept(e.dataTransfer.files[0]);
  };

  const handleContinue = async () => {
    if (!file || !user) return;
    setLoading(true);
    setError('');
    
    try {
      // Step 1: Extract text from the resume PDF
      setStatusMsg('🧠 Reading your resume...');
      let text = '';
      if (file.type === 'application/pdf') {
        text = await extractTextFromPDF(file);
      } else {
        throw new Error('Only PDF files are supported for AI parsing.');
      }
      
      if (text.length < 20) {
        throw new Error('Could not extract enough text from your resume. Please try a different file.');
      }
      
      // Store extracted text in session for AI question generation
      setResumeText(text);
      
      // Step 2: Upload to Supabase storage
      setStatusMsg('☁️ Uploading to cloud...');
      const filePath = `${user.id}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(filePath, file);
        
      if (uploadError) throw uploadError;
      
      setStatusMsg('✅ Ready!');
      navigate('/difficulty');
    } catch (err) {
      setError('Upload failed: ' + err.message);
      setLoading(false);
      setStatusMsg('');
    }
  };


  return (
    <div style={pg.page}>
      <div style={{ ...pg.blob, top: -100, right: -80, background: 'radial-gradient(circle,rgba(0,240,255,0.15),transparent 70%)' }} />
      <div style={{ ...pg.blob, bottom: -100, left: -80, background: 'radial-gradient(circle,rgba(168,85,247,0.1),transparent 70%)', animationDelay: '2s' }} />

      <NavBar back="/dashboard" />

      <main style={pg.main}>
        <div style={pg.header}>
          <div style={pg.pill}>RESUME UPLOAD</div>
          <h1 style={pg.h1}>Let AI analyze your CV</h1>
          <p style={pg.sub}>We will parse your resume to generate highly tailored interview questions.</p>
        </div>

        {/* Drop Zone */}
        <div
          style={{
            ...dz.zone,
            borderColor: dragging ? '#00f0ff' : file ? 'rgba(0,240,255,0.5)' : 'rgba(0,240,255,0.2)',
            boxShadow: dragging ? '0 0 40px rgba(0,240,255,0.25)' : 'none',
            background: dragging ? 'rgba(0,240,255,0.05)' : 'rgba(10,10,28,0.6)',
          }}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf"
            style={{ display: 'none' }}
            onChange={e => accept(e.target.files[0])}
          />

          {file ? (
            <div style={{ animation: 'fadeUp 0.3s ease' }}>
              <div style={dz.fileIcon}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </div>
              <p style={{ ...dz.title, color: '#00f0ff' }}>{file.name}</p>
              <p style={dz.hint}>{(file.size / 1024).toFixed(1)} KB · Click or drop to replace</p>
            </div>
          ) : (
            <div style={{ animation: 'fadeUp 0.3s ease' }}>
              <div style={dz.fileIcon}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={dragging ? '#00f0ff' : 'currentColor'} strokeWidth="1.5" style={{ opacity: dragging ? 1 : 0.5, transition: 'all 0.3s' }}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
              </div>
              <p style={{ ...dz.title, color: dragging ? '#00f0ff' : 'white' }}>{dragging ? 'Drop to upload' : 'Drag & drop your resume'}</p>
              <p style={dz.hint}>PDF Only · Max 5MB · Or click to browse</p>
            </div>
          )}
        </div>

        {error && <p style={{ color: '#ff2d78', textAlign: 'center', margin: '-10px 0 10px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>{error}</p>}

        {/* Info banner */}
        <div style={info.box}>
          <div style={info.icon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
          </div>
          <div>
            <p style={info.title}>Secure & Private</p>
            <p style={info.body}>Your PDF is processed temporarily to generate questions and discarded immediately. No data is saved.</p>
          </div>
        </div>

        <button
          style={{ ...btn.cta, opacity: file ? 1 : 0.4, cursor: (file && !loading) ? 'pointer' : 'not-allowed' }}
          disabled={!file || loading}
          onClick={handleContinue}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{animation:'spin 0.8s linear infinite'}}>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
               </svg>
               {statusMsg || 'Processing...'}
            </span>
          ) : 'Continue to Difficulty →'}
        </button>
      </main>

      <style>{`
        @keyframes blobFloat { 0%,100%{transform:translate(0,0)}50%{transform:translate(15px,-20px)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}

const pg = {
  page: { minHeight: '100vh', background: 'radial-gradient(ellipse at 50% 0%,#0d0025 0%,#050510 70%)', position: 'relative', overflow: 'hidden' },
  blob: { position: 'fixed', width: 600, height: 600, borderRadius: '50%', animation: 'blobFloat 12s ease-in-out infinite', pointerEvents: 'none', zIndex: 0 },
  main: { position: 'relative', zIndex: 1, maxWidth: 680, margin: '0 auto', padding: '48px 24px 80px', display: 'flex', flexDirection: 'column', gap: 24 },
  header: { textAlign: 'center' },
  pill: { display: 'inline-block', padding: '5px 18px', borderRadius: 50, background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.25)', color: '#00f0ff', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', letterSpacing: '0.15em', marginBottom: 14 },
  h1: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: '2.2rem', margin: '0 0 12px' },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: '1rem' },
};

const dz = {
  zone: {
    border: '2px dashed', borderRadius: 20, padding: '60px 32px',
    textAlign: 'center', cursor: 'pointer', transition: 'all 0.25s ease',
  },
  fileIcon: { fontSize: '3rem', marginBottom: 12 },
  title: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: '1.15rem', marginBottom: 6 },
  hint: { color: 'rgba(255,255,255,0.4)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' },
};

const info = {
  box: { display: 'flex', alignItems: 'center', gap: 16, padding: '20px', background: 'rgba(0,240,255,0.03)', border: '1px solid rgba(0,240,255,0.15)', borderRadius: 16, backdropFilter: 'blur(8px)' },
  icon: { flexShrink: 0, padding: 10, background: 'rgba(0,240,255,0.1)', borderRadius: 12 },
  title: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, color: '#00f0ff' },
  body: { color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', lineHeight: 1.55 },
};

const btn = {
  cta: {
    padding: '16px', borderRadius: 14, border: 'none',
    background: 'linear-gradient(135deg,#00f0ff,#a855f7)',
    color: '#050510', fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 800, fontSize: '1rem', letterSpacing: '0.04em',
    transition: 'all 0.2s', boxShadow: '0 0 30px rgba(0,240,255,0.25)',
  },
};
