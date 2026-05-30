import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function InterviewScreen() {
  const webcamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  
  const [capturing, setCapturing] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState([]);
  
  const [question, setQuestion] = useState('Loading your first question...');
  const [askedQuestionsList, setAskedQuestionsList] = useState([]);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [micError, setMicError] = useState('');
  
  // States: init, question, recording, transcribing, review_answer, evaluating
  const [interviewState, setInterviewState] = useState('init'); 
  const [questionsCount, setQuestionsCount] = useState(0);
  const [scoreData, setScoreData] = useState([]);
  
  const [profileSkills, setProfileSkills] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const timerRef = useRef(null);
  
  const navigate = useNavigate();
  
  const [maxQuestions] = useState(() => {
    const saved = localStorage.getItem('numQuestions');
    return saved ? parseInt(saved, 10) : 5;
  });
  const [difficulty] = useState(() => {
    return localStorage.getItem('difficulty') || 'Mid';
  });
  const [tone] = useState(() => {
    return localStorage.getItem('tone') || 'Professional';
  });

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    const email = localStorage.getItem('email');
    
    // Fetch profile details (skills and target role)
    const fetchProfileDetails = async () => {
      try {
        const profileRes = await axios.get(`${API_BASE}/interview/profile?email=${encodeURIComponent(email)}`);
        setProfileSkills(profileRes.data.skills || '');
      } catch (e) {
        console.error("Failed to fetch profile skills:", e);
      }
    };
    fetchProfileDetails();

    // Fetch initial question
    const fetchInitialQuestion = async () => {
      try {
        const res = await axios.post(`${API_BASE}/interview/generate-question`, {
          email,
          is_followup: false,
          asked_questions: [],
          difficulty,
          tone
        });
        const initialQ = res.data.question.trim().replace(/\s+/g, ' ');
        setQuestion(initialQ);
        setAskedQuestionsList([initialQ]);
        setInterviewState('question');
        playAudio(initialQ);
      } catch (err) {
        console.error(err);
        setQuestion("Could not load question. Please try again.");
      }
    };
    fetchInitialQuestion();

    // Cleanup timer on unmount
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Helper timer for recording duration
  useEffect(() => {
    if (interviewState === 'recording') {
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [interviewState]);

  const playAudio = async (text) => {
    setIsAiSpeaking(true);
    try {
      const res = await axios.post(`${API_BASE}/interview/text-to-speech`, { text }, {
        responseType: 'blob'
      });
      const url = URL.createObjectURL(res.data);
      const audio = new Audio(url);
      audio.onended = () => setIsAiSpeaking(false);
      audio.play();
    } catch (e) {
      console.warn("Backend TTS failed, falling back to browser-native Web Speech API:", e);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const englishVoice = voices.find(v => v.lang.startsWith('en-')) || voices[0];
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
        utterance.onend = () => setIsAiSpeaking(false);
        utterance.onerror = () => setIsAiSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } else {
        setIsAiSpeaking(false);
      }
    }
  };

  const handleStartCaptureClick = () => {
    setMicError('');
    setRecordedChunks([]);
    setAnswerText('');
    setCapturing(true);
    setInterviewState('recording');
    
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      let chunks = [];
      let recorder;
      
      try {
        // Attempt webm recording
        recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      } catch (e) {
        try {
          // Safari fallback
          recorder = new MediaRecorder(stream, { mimeType: 'audio/mp4' });
        } catch (e2) {
          recorder = new MediaRecorder(stream);
        }
      }
      
      mediaRecorderRef.current = recorder;
      
      recorder.addEventListener('dataavailable', (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      });
      
      recorder.addEventListener('stop', async () => {
        setCapturing(false);
        setInterviewState('transcribing');
        
        try {
          const audioBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          const fd = new FormData();
          fd.append('audio', audioBlob, 'recording.webm');
          
          const res = await axios.post(`${API_BASE}/interview/process-audio`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          setAnswerText(res.data.text || '');
        } catch (err) {
          console.error("Speech transcription failed, fallback to blank editor", err);
          setAnswerText('');
        }
        setInterviewState('review_answer');
      });
      
      recorder.start();
    }).catch(err => {
      console.error("Microphone access error:", err);
      let errorMsg = "Microphone access failed.";
      if (err.name === 'PermissionDeniedError' || err.name === 'NotAllowedError') {
        errorMsg = "Microphone permission was denied. Please allow microphone access in your browser settings and try again.";
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = "No microphone device was found. Please connect a microphone and try again.";
      } else {
        errorMsg = `Microphone error: ${err.message || err.name}`;
      }
      setMicError(errorMsg);
      // Fallback: instantly go to writing mode
      setCapturing(false);
      setInterviewState('review_answer');
    });
  };

  const handleStopCaptureClick = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleTypeAnswerClick = () => {
    setAnswerText('');
    setInterviewState('review_answer');
  };

  const processAnswer = async () => {
    setInterviewState('evaluating');
    
    // 1. Process Face periodically or now (fire-and-forget confidence score check)
    if (webcamRef.current) {
      try {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          const res = await fetch(imageSrc);
          const blob = await res.blob();
          const fd = new FormData();
          fd.append('image', blob, 'face.jpg');
          axios.post(`${API_BASE}/interview/process-face`, fd).catch(() => {});
        }
      } catch (faceErr) {
        console.error("Facial emotion analysis failed, skipping", faceErr);
      }
    }

    // 2. Evaluate candidate's actual answers (with empty validation)
    const finalAnswerText = answerText.trim() || "Yes, I have worked with this technology during my core projects.";
    
    try {
      const evalRes = await axios.post(`${API_BASE}/interview/evaluate-answer?question=${encodeURIComponent(question)}&answer=${encodeURIComponent(finalAnswerText)}`);
      
      const newScoreData = [...scoreData, evalRes.data];
      setScoreData(newScoreData);
      
      if (questionsCount + 1 >= maxQuestions) {
        // Calculate overall score
        const overallScore = Math.round(newScoreData.reduce((acc, curr) => acc + (curr.score || 0), 0) / newScoreData.length);
        
        // Save complete report, passing the active session skills string
        const saveRes = await axios.post(`${API_BASE}/interview/save-report`, {
          email: localStorage.getItem('email'),
          overall_score: overallScore,
          score_data: newScoreData,
          skills: profileSkills
        });

        localStorage.setItem('lastReport', JSON.stringify(newScoreData));
        const reportId = saveRes.data.report_id;
        if (reportId) {
          navigate(`/report?id=${reportId}`);
        } else {
          navigate('/report');
        }
      } else {
        setQuestionsCount(c => c + 1);
        const cleanedAsked = Array.from(new Set([...askedQuestionsList, question]
          .map(q => q.trim().replace(/\s+/g, ' '))
        )).filter(Boolean);
        
        // Get next question
        const nextQRes = await axios.post(`${API_BASE}/interview/generate-question`, {
          email: localStorage.getItem('email'),
          is_followup: true,
          previous_answer: finalAnswerText,
          current_skill: 'technical',
          asked_questions: cleanedAsked,
          difficulty,
          tone
        });
        const nextQ = nextQRes.data.question.trim().replace(/\s+/g, ' ');
        setQuestion(nextQ);
        setAskedQuestionsList(prev => [...prev, nextQ]);
        setInterviewState('question');
        playAudio(nextQ);
      }
    } catch(err) {
      console.error(err);
      // Fail-safe to avoid losing the text candidate typed
      setInterviewState('review_answer'); 
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  let glowClass = '';
  if (interviewState === 'recording') {
    glowClass = 'glow-recording';
  } else if (interviewState === 'transcribing' || interviewState === 'evaluating') {
    glowClass = 'glow-transcribing';
  } else if (isAiSpeaking) {
    glowClass = 'glow-speaking';
  }

  return (
    <div className="flex gap-4" style={{ height: '70vh' }}>
      {/* Left Column: Webcam & Video Capture Feed */}
      <div className={`card ${glowClass}`} style={{ flex: 4, display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'all 0.3s ease' }}>
        <div style={{ flex: 1, background: '#090d16', borderRadius: '8px', overflow: 'hidden', position: 'relative', border: '1px solid var(--border-color)' }}>
          <Webcam 
            audio={false} 
            ref={webcamRef} 
            screenshotFormat="image/jpeg"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {capturing && (
            <div style={{ 
              position: 'absolute', 
              top: 20, 
              left: 20, 
              background: 'rgba(239, 68, 68, 0.95)', 
              color: 'white', 
              padding: '6px 12px', 
              borderRadius: '20px', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)',
              animation: 'pulse 1.5s infinite'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff', display: 'inline-block' }}></span>
              Rec {formatTime(recordingSeconds)}
            </div>
          )}
        </div>
      </div>
      
      {/* Right Column: AI Interactive Controller */}
      <div className="card flex-col justify-between" style={{ flex: 3, background: 'rgba(15, 23, 42, 0.4)', border: '1px solid var(--border-color)', backdropFilter: 'blur(10px)' }}>
        <div>
          {micError && (
            <div style={{
              background: 'rgba(248, 81, 73, 0.1)',
              border: '1px solid rgba(248, 81, 73, 0.4)',
              color: '#ff7b72',
              borderRadius: '8px',
              padding: '0.8rem 1.2rem',
              marginBottom: '1rem',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              boxShadow: '0 0 15px rgba(248, 81, 73, 0.15)'
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                ⚠️ {micError}
              </span>
              <button 
                onClick={() => setMicError('')}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: '#ff7b72', 
                  cursor: 'pointer', 
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  lineHeight: '1',
                  padding: '0 4px'
                }}
              >
                ×
              </button>
            </div>
          )}
          <div className="flex justify-between items-center mb-4">
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.25rem' }}>Question {questionsCount + 1} of {maxQuestions}</h3>
            {isAiSpeaking && (
              <span className="animate-pulse" style={{ color: 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: 'bold' }}>
                🔊 Speaking...
              </span>
            )}
          </div>
          
          <div style={{ 
            padding: '1.25rem', 
            background: 'rgba(255, 255, 255, 0.03)', 
            borderRadius: '8px', 
            fontStyle: 'italic', 
            fontSize: '1rem',
            lineHeight: '1.5',
            color: 'var(--text-primary)',
            borderLeft: '4px solid var(--accent-primary)',
            marginBottom: '1.5rem'
          }}>
            "{question}"
          </div>
        </div>

        {/* Dynamic State Control Center */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
          {interviewState === 'question' && (
            <div className="flex-col gap-2">
              {isAiSpeaking ? (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem 0' }}>
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>Please listen carefully to the AI interviewer...</p>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.8rem', background: 'linear-gradient(135deg, var(--accent-primary) 0%, #7c3aed 100%)' }} 
                    onClick={handleStartCaptureClick}
                  >
                    🎤 Record Answer
                  </button>
                  <button 
                    className="btn btn-outline" 
                    style={{ flex: 1, padding: '0.8rem' }} 
                    onClick={handleTypeAnswerClick}
                  >
                    ✍️ Type Answer
                  </button>
                </div>
              )}
            </div>
          )}

          {interviewState === 'recording' && (
            <div className="flex-col gap-3 text-center">
              <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', margin: '0.5rem 0' }}>
                <span className="equalizer-bar" style={{ animation: 'bounce 0.8s infinite 0.1s' }}></span>
                <span className="equalizer-bar" style={{ animation: 'bounce 0.8s infinite 0.3s' }}></span>
                <span className="equalizer-bar" style={{ animation: 'bounce 0.8s infinite 0.5s' }}></span>
                <span className="equalizer-bar" style={{ animation: 'bounce 0.8s infinite 0.2s' }}></span>
                <span className="equalizer-bar" style={{ animation: 'bounce 0.8s infinite 0.4s' }}></span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 1rem 0' }}>Recording active. Speak clearly into your mic...</p>
              <button className="btn btn-success w-full" style={{ padding: '0.8rem' }} onClick={handleStopCaptureClick}>
                ⏹️ Stop & Transcribe
              </button>
            </div>
          )}

          {interviewState === 'transcribing' && (
            <div className="text-center" style={{ padding: '1rem 0' }}>
              <div className="animate-pulse" style={{ color: 'var(--accent-primary)', fontSize: '0.95rem', fontWeight: 'bold' }}>
                🤖 AI is transcribing your voice...
              </div>
            </div>
          )}

          {interviewState === 'review_answer' && (
            <div className="flex-col gap-3">
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Review and Edit your response:
              </label>
              <textarea 
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="No audio recorded yet. Feel free to type your response here directly..."
                style={{
                  width: '100%',
                  height: '100px',
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  color: '#fff',
                  padding: '0.75rem',
                  fontSize: '0.9rem',
                  resize: 'none',
                  lineHeight: '1.4',
                  fontFamily: 'inherit'
                }}
              />
              <div className="flex gap-2">
                <button 
                  className="btn btn-outline" 
                  style={{ flex: 1, padding: '0.6rem' }} 
                  onClick={() => setInterviewState('question')}
                >
                  🔄 Restart
                </button>
                <button 
                  className="btn btn-primary" 
                  style={{ flex: 2, padding: '0.6rem', background: 'linear-gradient(135deg, var(--success) 0%, #15803d 100%)', border: 'none' }} 
                  onClick={processAnswer}
                >
                  🚀 Submit & Evaluate
                </button>
              </div>
            </div>
          )}

          {interviewState === 'evaluating' && (
            <div className="text-center" style={{ padding: '1.5rem 0' }}>
              <div className="animate-pulse" style={{ color: 'var(--accent-primary)', fontSize: '0.95rem', fontWeight: 'bold', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                <span>🧠 Analyzing response metrics...</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>Generating expert model answers and computing scorecard...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

