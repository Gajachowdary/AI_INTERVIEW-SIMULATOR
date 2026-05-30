import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function Home() {
  const { theme } = useTheme();
  const isLoggedIn = !!localStorage.getItem('token');
  const [activeStep, setActiveStep] = useState(0);

  // --- Step 1 (Resume Parser) Mock State ---
  const [isParsing, setIsParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [parseDone, setParseDone] = useState(false);

  // --- Step 2 (Session Configurator) Mock State ---
  const [mockDifficulty, setMockDifficulty] = useState('Mid Level');
  const [mockTone, setMockTone] = useState('Professional');

  // --- Step 3 (Live Interview) Mock State ---
  const [isRecording, setIsRecording] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [isAnsweringDone, setIsAnsweringDone] = useState(false);
  const typingTimerRef = useRef(null);

  // --- Step 4 (Review & Improve) Mock State ---
  const [qExpanded, setQExpanded] = useState(true);

  // Feature Cards for Home Hero Area
  const featureCards = [
    {
      icon: '🎯',
      title: 'AI-Powered Questions',
      desc: 'Our Gemini AI reads your resume and generates hyper-relevant questions tailored to your target role, skills, and experience level.',
    },
    {
      icon: '🎙️',
      title: 'Voice & Video Interview',
      desc: 'Practice with real-time voice interaction and webcam monitoring — just like a real interview, with AI-driven follow-ups.',
    },
    {
      icon: '📊',
      title: 'Instant Feedback Reports',
      desc: 'Receive detailed scoring on each answer, body language insights, and personalized improvement suggestions after every session.',
    },
  ];

  // Steps Configuration
  const steps = [
    {
      num: '01',
      title: 'Upload Resume',
      desc: 'Upload your PDF/DOCX resume. Our AI extracts your skills, projects and experience.',
      icon: '📤',
      badge: 'Resume Parsing',
    },
    {
      num: '02',
      title: 'Configure Session',
      desc: 'Choose difficulty, number of questions, and interviewer tone to match your target company.',
      icon: '⚙️',
      badge: 'AI Tailoring',
    },
    {
      num: '03',
      title: 'Practice Interview',
      desc: 'Speak your answers in real-time. AI asks follow-ups and evaluates your responses live.',
      icon: '🎙️',
      badge: 'Live Simulation',
    },
    {
      num: '04',
      title: 'Review & Improve',
      desc: 'Get a detailed scorecard with per-question feedback and an overall performance grade.',
      icon: '📈',
      badge: 'STAR Metrics',
    },
  ];

  // Handle Step 1 Parser Simulation
  const startParserDemo = () => {
    setIsParsing(true);
    setParseProgress(0);
    setParseDone(false);
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setParseProgress(currentProgress);
      if (currentProgress >= 100) {
        clearInterval(interval);
        setIsParsing(false);
        setParseDone(true);
      }
    }, 150);
  };

  // Handle Step 3 Speech Simulation
  const startSpeechDemo = () => {
    setIsRecording(true);
    setIsAnsweringDone(false);
    setTypedAnswer('');
    
    const fullText = "For performance, I always virtualize high-frequency tables using react-window. I then isolate states so typing inputs don't trigger heavy list re-renders. Lastly, I implement custom useMemo hooks to cache filtered calculations, resulting in rendering speeds going down to less than 15 milliseconds.";
    let currentIndex = 0;
    
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    
    typingTimerRef.current = setInterval(() => {
      setTypedAnswer((prev) => prev + fullText.charAt(currentIndex));
      currentIndex++;
      if (currentIndex >= fullText.length) {
        clearInterval(typingTimerRef.current);
        setIsRecording(false);
        setIsAnsweringDone(true);
      }
    }, 25);
  };

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, []);

  // System instructions dynamically changes based on tone & difficulty selected in Step 2 preview
  const getSimulatedSystemPrompt = () => {
    let instructions = `AI_ROLE: Technical Evaluator\n`;
    instructions += `DIFFICULTY: ${mockDifficulty}\n`;
    
    if (mockTone === 'Supportive & Friendly') {
      instructions += `TONE: Collaborative, encouraging, provides scaffolding mid-interview if developer struggles.\n`;
    } else if (mockTone === 'Professional') {
      instructions += `TONE: Objective, corporate standard, focuses on STAR structure and crisp engineering nomenclature.\n`;
    } else {
      instructions += `TONE: High-pressure stress interview, rapid-fire edge cases, focuses on architectural limits under load. ⚡\n`;
    }
    
    instructions += `TARGET_LEVEL: Focus on solid ${mockDifficulty.toLowerCase()} design tradeoffs and production-ready clean code.`;
    return instructions;
  };

  return (
    <div style={{ paddingBottom: '4rem' }}>

      {/* ═══ Hero Section ═══ */}
      <section style={{
        textAlign: 'center',
        padding: '4rem 1rem 3rem',
        maxWidth: '850px',
        margin: '0 auto',
      }}>
        <div className="animate-fade-in" style={{ marginBottom: '1.5rem' }}>
          <span style={{
            background: 'var(--accent-glow)',
            color: 'var(--accent-primary)',
            padding: '0.4rem 1.1rem',
            borderRadius: '20px',
            fontSize: '0.78rem',
            fontWeight: '700',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            display: 'inline-block',
            border: '1px solid var(--border-subtle)',
          }}>
            ✦ Powered by Google Gemini AI
          </span>
        </div>

        <h1 className="animate-fade-in" style={{
          fontSize: 'clamp(2rem, 5vw, 3.4rem)',
          fontWeight: '900',
          lineHeight: '1.15',
          margin: '0 0 1.25rem 0',
          color: 'var(--text-heading)',
          letterSpacing: '-0.03em',
        }}>
          Ace Your Next Interview{' '}
          <span style={{
            background: 'var(--accent-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            with AI Coaching
          </span>
        </h1>

        <p className="animate-fade-in" style={{
          fontSize: '1.1rem',
          color: 'var(--text-secondary)',
          lineHeight: '1.7',
          maxWidth: '620px',
          margin: '0 auto 2.5rem auto',
        }}>
          Upload your resume, practice with an adaptive AI interviewer that calibrates to your skills, and get instant executive feedback reports to lock down your target offer.
        </p>

        <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {isLoggedIn ? (
            <>
              <Link
                to="/dashboard"
                className="btn btn-primary"
                style={{
                  padding: '0.85rem 2.2rem',
                  fontSize: '1rem',
                  background: 'var(--accent-gradient)',
                  color: '#fff',
                  borderRadius: '10px',
                  fontWeight: '700',
                  textDecoration: 'none',
                  boxShadow: '0 4px 20px var(--accent-glow-strong)',
                }}
              >
                Go to Dashboard 📊
              </Link>
              <Link
                to="/upload"
                className="btn btn-outline"
                style={{
                  padding: '0.85rem 2.2rem',
                  fontSize: '1rem',
                  borderRadius: '10px',
                  textDecoration: 'none',
                }}
              >
                Start New Interview 🚀
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-primary"
                style={{
                  padding: '0.85rem 2.2rem',
                  fontSize: '1rem',
                  background: 'var(--accent-gradient)',
                  color: '#fff',
                  borderRadius: '10px',
                  fontWeight: '700',
                  textDecoration: 'none',
                  boxShadow: '0 4px 20px var(--accent-glow-strong)',
                }}
              >
                Get Started — Free 🚀
              </Link>
              <Link
                to="/login"
                className="btn btn-outline"
                style={{
                  padding: '0.85rem 2.2rem',
                  fontSize: '1rem',
                  borderRadius: '10px',
                  textDecoration: 'none',
                }}
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </section>

      {/* ═══ Features Section ═══ */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem',
        padding: '1.5rem 0 3rem 0',
      }}>
        {featureCards.map((f, i) => (
          <div
            key={i}
            className="card hover-glow animate-fade-in"
            style={{
              borderRadius: '16px',
              padding: '2rem 1.75rem',
              animationDelay: `${i * 0.1}s`,
              animationFillMode: 'backwards',
            }}
          >
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              background: 'var(--accent-glow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              marginBottom: '1.25rem',
              border: '1px solid var(--border-subtle)',
            }}>
              {f.icon}
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', margin: '0 0 0.5rem 0' }}>{f.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>{f.desc}</p>
          </div>
        ))}
      </section>

      {/* ═══ Interactive "How It Works" Section ═══ */}
      <section style={{ 
        padding: '3rem 0 2rem',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: '3rem'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{
            color: 'var(--accent-primary)',
            fontSize: '0.75rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            display: 'block',
            marginBottom: '0.5rem'
          }}>
            SYSTEM WORKFLOW
          </span>
          <h2 style={{
            fontSize: '2.1rem',
            fontWeight: '800',
            margin: '0 0 0.6rem 0',
            color: 'var(--text-heading)',
            letterSpacing: '-0.02em'
          }}>
            Interactive Walkthrough
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', maxWidth: '550px', margin: '0 auto' }}>
            Click on any step below to explore what happens under the hood and simulate the interface in real-time.
          </p>
        </div>

        {/* Step Navigation Headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.5rem',
        }}>
          {steps.map((s, i) => {
            const isActive = activeStep === i;
            return (
              <div
                key={i}
                onClick={() => setActiveStep(i)}
                className="animate-fade-in"
                style={{
                  padding: '1.5rem',
                  borderRadius: '16px',
                  background: isActive ? 'var(--card-bg-elevated)' : 'var(--card-bg)',
                  border: '1px solid',
                  borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-color)',
                  boxShadow: isActive ? '0 8px 30px var(--accent-glow)' : 'var(--shadow-sm)',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  animationDelay: `${i * 0.08}s`,
                  animationFillMode: 'backwards',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: isActive ? 'translateY(-3px)' : 'none'
                }}
              >
                {/* Visual glow indicator */}
                {isActive && (
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '4px',
                    background: 'var(--accent-gradient)'
                  }} />
                )}

                {/* Big background number */}
                <span style={{
                  position: 'absolute',
                  top: '-12px',
                  right: '10px',
                  fontSize: '5rem',
                  fontWeight: '900',
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  opacity: isActive ? 0.09 : 0.04,
                  lineHeight: 1,
                  pointerEvents: 'none',
                  userSelect: 'none',
                  transition: 'all 0.3s ease'
                }}>
                  {s.num}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                  <span style={{
                    fontSize: '1.25rem',
                    background: isActive ? 'var(--accent-glow)' : 'var(--bg-secondary)',
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid var(--border-subtle)',
                    transition: 'all 0.3s ease'
                  }}>
                    {s.icon}
                  </span>
                  <span style={{
                    fontSize: '0.68rem',
                    fontWeight: '800',
                    color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    background: isActive ? 'var(--accent-glow)' : 'var(--bg-secondary)',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '5px',
                    letterSpacing: '0.05em',
                    border: '1px solid var(--border-subtle)',
                  }}>
                    {s.badge}
                  </span>
                </div>

                <h4 style={{ 
                  fontSize: '1.05rem', 
                  fontWeight: '800', 
                  margin: '0 0 0.4rem 0', 
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-heading)',
                  transition: 'color 0.3s ease'
                }}>
                  {s.title}
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', lineHeight: '1.5', margin: 0 }}>
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* --- Step Deep-Dive Showcase Screen --- */}
        <div className="card animate-fade-in-scale" style={{
          background: 'var(--card-bg-elevated)',
          border: '1px solid var(--border-hover)',
          borderRadius: '20px',
          boxShadow: 'var(--shadow-xl)',
          padding: '2.25rem',
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          gap: '2.5rem',
          alignItems: 'start',
          transition: 'all 0.3s ease',
          minHeight: '440px'
        }}>
          
          {/* Left Column: Deep Dive Specs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <span style={{
                color: 'var(--accent-primary)',
                fontSize: '0.72rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                background: 'var(--accent-glow)',
                padding: '0.25rem 0.75rem',
                borderRadius: '20px',
                border: '1px solid var(--border-subtle)',
                display: 'inline-block',
                marginBottom: '0.75rem'
              }}>
                ✦ Step {steps[activeStep].num}: Detail & Capabilities
              </span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>
                {steps[activeStep].title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6', margin: 0 }}>
                {activeStep === 0 && "An advanced semantic extraction layer powered by Google Gemini parses your resume's layout and content with exceptional logical understanding. It matches experience context to target skills instead of running raw pattern matching."}
                {activeStep === 1 && "Tailor the mock interviewer's personality, experience bar, and intensity level. Choose a configuration that perfectly mimics your target role and the unique interview culture of your target firm."}
                {activeStep === 2 && "A high-fidelity sandbox session with live voice transcribing. The Gemini AI actively constructs context-aware engineering questions and initiates dynamic follow-ups based on the depth of your arguments."}
                {activeStep === 3 && "Receive structured executive scorecards scoring your solutions against production standards and the STAR reporting format. Review line-by-line alternative phrasings and detailed diagnostics."}
              </p>
            </div>

            {/* Tech Under the Hood */}
            <div style={{ 
              background: 'var(--bg-primary)', 
              borderRadius: '12px', 
              padding: '1.1rem 1.25rem',
              border: '1px solid var(--border-subtle)'
            }}>
              <h4 style={{ 
                fontSize: '0.78rem', 
                textTransform: 'uppercase', 
                color: 'var(--accent-primary)', 
                letterSpacing: '0.08em', 
                fontWeight: '800', 
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                ⚙️ Under The Hood Specs
              </h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', listStyle: 'none', margin: 0, padding: 0 }}>
                {activeStep === 0 && [
                  { t: 'Gemini NLP Parsing', d: 'Tokenizes skills, structures achievements, and extracts core technology matrices.' },
                  { t: 'Tag Normalization', d: 'Standardizes resume text and categorizes competencies against tech definitions.' },
                  { t: 'Context-Aware Weighting', d: 'Calibrates subsequent question weights based on listed project complexness.' }
                ].map((item, idx) => (
                  <li key={idx} style={{ fontSize: '0.84rem', lineHeight: '1.4' }}>
                    <strong style={{ color: 'var(--text-heading)' }}>{item.t}:</strong> <span style={{ color: 'var(--text-secondary)' }}>{item.d}</span>
                  </li>
                ))}
                {activeStep === 1 && [
                  { t: 'Adaptive System Prompts', d: 'Dynamically structures evaluator instructions based on requested tone parameters.' },
                  { t: 'Complexity Tuning', d: 'Scales difficulty index from basic operational trivia to distributed systems architecture.' },
                  { t: 'Token Balancing', d: 'Balances maximum conversation tokens according to requested mock length.' }
                ].map((item, idx) => (
                  <li key={idx} style={{ fontSize: '0.84rem', lineHeight: '1.4' }}>
                    <strong style={{ color: 'var(--text-heading)' }}>{item.t}:</strong> <span style={{ color: 'var(--text-secondary)' }}>{item.d}</span>
                  </li>
                ))}
                {activeStep === 2 && [
                  { t: 'High-Fidelity STT', d: 'Enables responsive, clear local audio processing and voice conversion algorithms.' },
                  { t: 'Adaptive Follow-ups', d: 'AI flags shallow descriptions and inserts spontaneous follow-up questions to drill down.' },
                  { t: 'Streaming Synchronization', d: 'Leverages optimized backend structures for low-latency live conversational pacing.' }
                ].map((item, idx) => (
                  <li key={idx} style={{ fontSize: '0.84rem', lineHeight: '1.4' }}>
                    <strong style={{ color: 'var(--text-heading)' }}>{item.t}:</strong> <span style={{ color: 'var(--text-secondary)' }}>{item.d}</span>
                  </li>
                ))}
                {activeStep === 3 && [
                  { t: 'STAR Assessment', d: 'Critically grades if answers cover Situation, Task, Action, and quantifiably measured Result.' },
                  { t: 'Syntactic Refactoring', d: 'Provides concrete alternate sentences and code samples directly in the scorecard.' },
                  { t: 'Progressive Metrics', d: 'Syncs interview results to feed the SVG progression visualizer on your dashboard.' }
                ].map((item, idx) => (
                  <li key={idx} style={{ fontSize: '0.84rem', lineHeight: '1.4' }}>
                    <strong style={{ color: 'var(--text-heading)' }}>{item.t}:</strong> <span style={{ color: 'var(--text-secondary)' }}>{item.d}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Checklist items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <h4 style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.08em', fontWeight: '700' }}>
                User Action Flow
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {activeStep === 0 && ['1. Select Target Position', '2. Drop PDF Resume', '3. AI Calibrates System'].map((text, idx) => (
                  <span key={idx} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-primary)', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>{text}</span>
                ))}
                {activeStep === 1 && ['1. Select Difficulty', '2. Adjust Question Limit', '3. Calibrate Tone Persona'].map((text, idx) => (
                  <span key={idx} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-primary)', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>{text}</span>
                ))}
                {activeStep === 2 && ['1. Enable Microphone', '2. Review Live Transcript', '3. Answer Adaptive Prompts'].map((text, idx) => (
                  <span key={idx} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-primary)', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>{text}</span>
                ))}
                {activeStep === 3 && ['1. Inspect Scorecard', '2. Study Alternative Phrasings', '3. Review Score Trend'].map((text, idx) => (
                  <span key={idx} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-primary)', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>{text}</span>
                ))}
              </div>
            </div>

            {/* Direct CTA Link */}
            <div style={{ marginTop: '0.5rem' }}>
              <Link
                to={isLoggedIn ? (activeStep === 0 ? '/upload' : '/dashboard') : '/login'}
                className="btn btn-primary"
                style={{
                  background: 'var(--accent-gradient)',
                  color: '#fff',
                  padding: '0.7rem 1.75rem',
                  fontSize: '0.88rem',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: '700',
                  boxShadow: '0 4px 15px var(--accent-glow)'
                }}
              >
                {activeStep === 0 && "Go to Resume Upload 🚀"}
                {activeStep === 1 && "Configure Session in Dashboard ⚙️"}
                {activeStep === 2 && "Start Practice Interview 🎙️"}
                {activeStep === 3 && "Access Feedback Reports 📊"}
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Sandbox Previews */}
          <div style={{
            background: 'var(--bg-primary)',
            borderRadius: '16px',
            border: '1px solid var(--border-color)',
            padding: '1.5rem',
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.1)',
            minHeight: '390px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            
            {/* ────────────────── Step 1 Sandbox Widget ────────────────── */}
            {activeStep === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
                <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                    📎 Sandbox: Resume Extraction
                  </span>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: parseDone ? 'var(--success)' : (isParsing ? 'var(--warning)' : 'var(--text-tertiary)') }} />
                </div>

                <div style={{
                  padding: '1rem',
                  background: 'var(--card-bg)',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem'
                }}>
                  <span style={{ fontSize: '2rem' }}>📄</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h5 style={{ margin: 0, fontSize: '0.88rem', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Resume_Principal_Engineer.pdf
                    </h5>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>1.24 MB • Ready to analyze</span>
                  </div>
                </div>

                {/* Parser progress bar */}
                {(isParsing || parseProgress > 0) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 'bold' }}>
                      <span style={{ color: 'var(--accent-primary)' }}>
                        {parseProgress < 40 && "Initializing token parser..."}
                        {parseProgress >= 40 && parseProgress < 85 && "Analyzing projects & skill layout..."}
                        {parseProgress >= 85 && parseProgress < 100 && "Normalizing experience tags..."}
                        {parseProgress === 100 && "Calibrating custom question bank!"}
                      </span>
                      <span>{parseProgress}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${parseProgress}%`, height: '100%', background: 'var(--accent-gradient)', borderRadius: '4px', transition: 'width 0.15s ease' }} />
                    </div>
                  </div>
                )}

                {/* Parsed skills tags results */}
                {parseDone && (
                  <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>✓ Extraction Successful</span>
                      <span style={{ color: 'var(--text-tertiary)', fontSize: '0.72rem', fontWeight: 'normal' }}>— Aligned to "Frontend Architect"</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {[
                        { s: 'React 19', l: 'Expert' },
                        { s: 'System Design', l: 'Advanced' },
                        { s: 'TypeScript', l: 'Expert' },
                        { s: 'CI/CD Pipelines', l: 'Mid' },
                        { s: 'REST & GraphQL', l: 'Advanced' }
                      ].map((item, idx) => (
                        <div key={idx} style={{
                          background: 'var(--success-bg)',
                          border: '1px solid var(--success-border)',
                          borderRadius: '8px',
                          padding: '0.35rem 0.65rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.78rem'
                        }}>
                          <strong style={{ color: 'var(--success)' }}>{item.s}</strong>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.68rem', background: 'var(--card-bg)', padding: '0.05rem 0.25rem', borderRadius: '4px' }}>{item.l}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ 
                      fontSize: '0.78rem', 
                      background: 'var(--accent-glow)', 
                      border: '1px solid var(--border-subtle)', 
                      padding: '0.6rem 0.8rem', 
                      borderRadius: '8px',
                      color: 'var(--text-primary)',
                      lineHeight: '1.4'
                    }}>
                      ✨ <strong>System Ready:</strong> Custom bank calibrated. High-tier architecture and optimization questions mapped.
                    </div>
                  </div>
                )}

                {!isParsing && (
                  <button
                    className="btn btn-outline"
                    onClick={startParserDemo}
                    style={{ padding: '0.65rem 1rem', fontSize: '0.84rem', marginTop: '0.5rem' }}
                  >
                    {parseDone ? "🔄 Parse File Again" : "📤 Simulate Resume Parse"}
                  </button>
                )}
              </div>
            )}

            {/* ────────────────── Step 2 Sandbox Widget ────────────────── */}
            {activeStep === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', width: '100%' }}>
                <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                    📎 Sandbox: Session Configurator
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 'bold' }}>Live Sandbox Preview</span>
                </div>

                {/* Difficulty Selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0, fontWeight: '700' }}>
                    Difficulty Level
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['Entry Level', 'Mid Level', 'Senior Executive'].map((level) => {
                      const sel = mockDifficulty === level;
                      return (
                        <button
                          key={level}
                          onClick={() => setMockDifficulty(level)}
                          style={{
                            flex: 1,
                            padding: '0.45rem',
                            borderRadius: '8px',
                            background: sel ? 'var(--accent-gradient)' : 'var(--card-bg)',
                            color: sel ? '#fff' : 'var(--text-primary)',
                            border: '1px solid',
                            borderColor: sel ? 'var(--accent-primary)' : 'var(--border-color)',
                            fontSize: '0.78rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tone Selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0, fontWeight: '700' }}>
                    Interviewer Persona
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['Supportive & Friendly', 'Professional', 'Stress Interview'].map((tone) => {
                      const sel = mockTone === tone;
                      return (
                        <button
                          key={tone}
                          onClick={() => setMockTone(tone)}
                          style={{
                            flex: 1,
                            padding: '0.45rem',
                            borderRadius: '8px',
                            background: sel ? 'var(--accent-gradient)' : 'var(--card-bg)',
                            color: sel ? '#fff' : 'var(--text-primary)',
                            border: '1px solid',
                            borderColor: sel ? 'var(--accent-primary)' : 'var(--border-color)',
                            fontSize: '0.78rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {tone.split(' ')[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Prompt System Prompt Preview */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0, color: 'var(--text-tertiary)' }}>
                    Generated AI Evaluator Directive
                  </label>
                  <pre style={{
                    margin: 0,
                    padding: '0.75rem',
                    background: 'var(--card-bg)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontFamily: "'Inter', monospace",
                    fontSize: '0.72rem',
                    whiteSpace: 'pre-wrap',
                    lineHeight: '1.45',
                    textAlign: 'left'
                  }}>
                    {getSimulatedSystemPrompt()}
                  </pre>
                </div>
              </div>
            )}

            {/* ────────────────── Step 3 Sandbox Widget ────────────────── */}
            {activeStep === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', width: '100%' }}>
                <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                    📎 Sandbox: Live Audio Simulator
                  </span>
                  <span style={{ fontSize: '0.75rem', color: isRecording ? 'var(--error)' : 'var(--accent-primary)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {isRecording && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--error)', display: 'inline-block', animation: 'spin 1.5s linear infinite' }} />}
                    {isRecording ? "Transcribing Voice..." : (isAnsweringDone ? "Demo Successful" : "Mic Idle")}
                  </span>
                </div>

                {/* Simulated Interview Question */}
                <div style={{
                  padding: '0.75rem 1rem',
                  background: 'var(--card-bg)',
                  borderLeft: '4px solid var(--accent-primary)',
                  borderRadius: '4px 10px 10px 4px',
                  fontSize: '0.84rem',
                  lineHeight: '1.5'
                }}>
                  <strong style={{ color: 'var(--accent-primary)', fontSize: '0.72rem', textTransform: 'uppercase', display: 'block', marginBottom: '0.15rem' }}>AI Interviewer Question:</strong>
                  "Explain how you manage state and optimize large, high-frequency updating grids in React."
                </div>

                {/* Voice waveform simulator */}
                {isRecording && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    height: '24px',
                    margin: '0.2rem 0'
                  }}>
                    {[12, 28, 16, 32, 20, 8, 24, 18, 30, 14, 22, 10].map((h, i) => (
                      <span
                        key={i}
                        style={{
                          width: '4px',
                          height: `${h}px`,
                          background: 'var(--success)',
                          borderRadius: '2px',
                          animation: 'bounce 0.8s ease-in-out infinite',
                          animationDelay: `${i * 0.06}s`
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Speech transcript typing output */}
                {(typedAnswer || isAnsweringDone) && (
                  <div style={{
                    padding: '0.75rem 1rem',
                    background: 'var(--bg-secondary)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.82rem',
                    lineHeight: '1.55',
                    textAlign: 'left',
                    maxHeight: '110px',
                    overflowY: 'auto'
                  }}>
                    <strong style={{ color: 'var(--text-tertiary)', fontSize: '0.68rem', display: 'block', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                      {isRecording ? "🔴 Streaming Transcription:" : "✓ Captured Transcript:"}
                    </strong>
                    <span style={{ color: 'var(--text-primary)', fontFamily: "'Inter', sans-serif" }}>
                      {typedAnswer}
                      {isRecording && <span style={{ width: '2px', height: '14px', background: 'var(--accent-primary)', display: 'inline-block', marginLeft: '2px', animation: 'spin 1s infinite' }} />}
                    </span>
                  </div>
                )}

                {!isRecording && (
                  <button
                    className="btn btn-outline"
                    onClick={startSpeechDemo}
                    style={{
                      padding: '0.65rem 1rem',
                      fontSize: '0.84rem',
                      borderColor: 'var(--error-border)',
                      color: isAnsweringDone ? 'var(--text-primary)' : 'var(--error)',
                      background: 'transparent',
                      marginTop: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    🎙️ {isAnsweringDone ? "Restart Speech Simulation" : "Start Live Voice Simulation"}
                  </button>
                )}
              </div>
            )}

            {/* ────────────────── Step 4 Sandbox Widget ────────────────── */}
            {activeStep === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', width: '100%' }}>
                <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                    📎 Sandbox: Scorecard Feedback
                  </span>
                  <span style={{
                    padding: '0.15rem 0.5rem',
                    background: 'var(--success-bg)',
                    color: 'var(--success)',
                    border: '1px solid var(--success-border)',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold'
                  }}>
                    Overall: 8.5/10
                  </span>
                </div>

                {/* Score meters grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                  {[
                    { label: 'Technical Depth', val: '9.0/10', color: 'var(--success)' },
                    { label: 'STAR Structure', val: '7.5/10', color: 'var(--warning)' },
                    { label: 'Delivery & Pace', val: '8.8/10', color: 'var(--success)' }
                  ].map((metric, idx) => (
                    <div key={idx} style={{ background: 'var(--card-bg)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', display: 'block' }}>{metric.label}</span>
                      <strong style={{ fontSize: '0.88rem', color: metric.color, display: 'block', marginTop: '0.15rem' }}>{metric.val}</strong>
                    </div>
                  ))}
                </div>

                {/* Collapsible sample question feedback */}
                <div style={{
                  background: 'var(--card-bg)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  overflow: 'hidden'
                }}>
                  <div
                    onClick={() => setQExpanded(!qExpanded)}
                    style={{
                      padding: '0.65rem 0.85rem',
                      background: 'var(--bg-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.78rem'
                    }}
                  >
                    <strong>Q1: Optimizing React Table Grids</strong>
                    <span>{qExpanded ? '▲' : '▼'}</span>
                  </div>

                  {qExpanded && (
                    <div className="animate-fade-in" style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.78rem', lineHeight: '1.45', textAlign: 'left', borderTop: '1px solid var(--border-subtle)' }}>
                      <div>
                        <strong style={{ color: 'var(--accent-primary)', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', marginBottom: '0.1rem' }}>Your Answer Preview:</strong>
                        <span style={{ color: 'var(--text-secondary)' }}>"I virtualize the grid rows using react-window, memoize item rendering, and isolate state..."</span>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--success)', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', marginBottom: '0.1rem' }}>Gemini Diagnostics:</strong>
                        <span>Excellent technical insight! You explained state isolation and window rendering perfectly. To achieve a 10/10, wrap your explanation in the STAR format by adding a measurable metric representing the result.</span>
                      </div>
                      <div style={{ background: 'var(--success-bg)', border: '1px solid var(--success-border)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.72rem' }}>
                        💡 <strong>Suggested phrasing:</strong> "...which reduced table rendering overhead from 180ms down to a fluid 12ms under frequent socket updates."
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══ How It Works Text Section (Fallback for SEO/Scannability) ═══ */}
      <section style={{ padding: '1rem 0 2rem', display: 'none' }}>
        <h2>How It Works</h2>
        <p>Four simple steps from resume upload to detailed feedback</p>
        <ul>
          {steps.map((s, i) => (
            <li key={i}>
              <h3>Step {s.num}: {s.title}</h3>
              <p>{s.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ═══ CTA Section ═══ */}
      <section style={{
        textAlign: 'center',
        padding: '3rem 2rem',
        borderRadius: '18px',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-lg)',
        marginTop: '1rem',
      }}>
        <h2 style={{
          fontSize: '1.6rem',
          fontWeight: '800',
          margin: '0 0 0.6rem 0',
          color: 'var(--text-heading)',
        }}>
          Ready to transform your interview skills?
        </h2>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.95rem',
          maxWidth: '480px',
          margin: '0 auto 1.75rem auto',
          lineHeight: '1.6',
        }}>
          Join thousands of candidates who improved their performance with AI-powered mock interviews.
        </p>
        <Link
          to={isLoggedIn ? '/upload' : '/login'}
          className="btn btn-primary"
          style={{
            padding: '0.9rem 2.5rem',
            fontSize: '1.05rem',
            background: 'var(--accent-gradient)',
            color: '#fff',
            borderRadius: '10px',
            fontWeight: '700',
            textDecoration: 'none',
            boxShadow: '0 4px 24px var(--accent-glow-strong)',
          }}
        >
          {isLoggedIn ? 'Start New Interview →' : 'Start Practicing Now →'}
        </Link>
      </section>
    </div>
  );
}
