/**
 * InterviewScreen.jsx — Real Human Interview Experience
 *
 * Automatic conversation loop:
 *   greeting → speaking → listening (auto) → transcribing
 *   → thinking → reacting → speaking → … → closing → /report
 *
 * All existing API endpoints are preserved unchanged.
 * New: automatic mic start/stop, silence detection, live reactions,
 *      avatar lip-sync, voice waveform, transcript, timer.
 */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import AvatarInterviewer from '../components/AvatarInterviewer';
import VoiceWaveform from '../components/VoiceWaveform';
import LiveTranscript from '../components/LiveTranscript';
import InterviewTimer from '../components/InterviewTimer';
import ThinkingOverlay from '../components/ThinkingOverlay';
import ExitInterviewModal from '../components/ExitInterviewModal';
import { useLock } from '../context/LockContext';
import useInterviewMonitor from '../hooks/useInterviewMonitor';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

/* ── Reaction phrase pools (no repeat within session) ─────────── */
const REACTION_POOLS = {
  positive: [
    'Excellent response! That shows strong technical depth.',
    "That's a very solid answer. I appreciate your clarity.",
    'Great perspective — you have clearly worked through this before.',
    'Very well articulated. I like how you structured that.',
    'Impressive. That is exactly the kind of thinking we look for.',
    'Wonderful. You demonstrated both breadth and precision there.',
  ],
  neutral: [
    "Interesting. Let me build on that with our next question.",
    "I see — good attempt. You have covered some key points.",
    "Noted. There are a few more areas we can explore together.",
    "I can see your reasoning there. Let's dig a little deeper.",
    "Okay, I appreciate your answer. Let's continue.",
  ],
  negative: [
    "I understand. Let's approach this from a different angle.",
    "Thank you for sharing that. Let's explore further.",
    "Okay, let's keep going and look at another area of your skills.",
    "Appreciate the effort. Moving on to our next topic.",
    "That's a starting point — let's see how you handle the next one.",
  ],
};

/* Tracks which indices have been used per sentiment, resets when exhausted */
const usedReactionIdx = { positive: new Set(), neutral: new Set(), negative: new Set() };

const pickReaction = (score) => {
  const sentiment = score >= 7 ? 'positive' : score >= 4 ? 'neutral' : 'negative';
  const pool = REACTION_POOLS[sentiment];
  const used = usedReactionIdx[sentiment];

  if (used.size >= pool.length) used.clear(); // reset if exhausted

  let idx;
  do { idx = Math.floor(Math.random() * pool.length); } while (used.has(idx));
  used.add(idx);

  return { text: pool[idx], sentiment };
};

/* ════════════════════════════════════════════════════════════════ */
export default function InterviewScreen() {
  const navigate = useNavigate();
  const { lockInterview, unlockInterview } = useLock();
  const [showExitModal, setShowExitModal] = useState(false);

  /* ── Refs (accessible in async callbacks without stale closure) ── */
  const webcamRef        = useRef(null);
  const mediaRecorderRef = useRef(null);
  const analyserRef      = useRef(null);   // Web Audio AnalyserNode for user voice
  const audioCtxRef      = useRef(null);
  const silenceCheckRef  = useRef(null);
  const elapsedTimerRef  = useRef(null);
  const stopRecordRef    = useRef(null);   // function to stop current recording
  const isPausedRef      = useRef(false);
  const fallbackAudioRef = useRef(null);

  /* Conversation state refs (immune to stale closure) */
  const phaseRef            = useRef('init');
  const currentQRef         = useRef('');
  const askedQsRef          = useRef([]);
  const scoreDataRef        = useRef([]);
  const qCountRef           = useRef(0);
  const profileRef          = useRef({ name: 'there', skills: '', targetRole: 'Software Engineer' });
  const isSpeakingRef       = useRef(false);
  const sessionIdRef        = useRef(null);
  const abortControllerRef  = useRef(null);

  /* ── STRICT STATE LOCKS ──────────────────────────────────────── */
  const isGeneratingQRef    = useRef(false);
  const isProcessingRef     = useRef(false);
  const lastSpokenTextRef   = useRef('');
  const hasInitializedRef   = useRef(false);
  const speakCompleteLockedRef = useRef(false);

  /* Settings (loaded once from localStorage) */
  const emailRef       = useRef(localStorage.getItem('email') || '');
  const maxQuestions   = parseInt(localStorage.getItem('numQuestions') || '5', 10);
  const difficulty     = localStorage.getItem('difficulty') || 'Mid';
  const tone           = localStorage.getItem('tone') || 'Professional';
  const candidateName  = localStorage.getItem('userName') || 'You';

  /* ── React state (drives re-renders) ─────────────────────────── */
  const [phase, setPhaseUI]       = useState('init');
  const [currentQuestion, setCQ]  = useState('');
  const [isSpeaking, setIsSpeaking]   = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking]   = useState(false);
  const [reaction, setReaction]       = useState(null); // 'positive'|'neutral'|'negative'|null
  const [transcript, setTranscript]   = useState([]);
  const [statusMsg, setStatusMsg]     = useState('Awaiting Full Screen…');
  const [hasStarted, setHasStarted]   = useState(false);
  const [micError, setMicError]       = useState('');
  const [elapsedSeconds, setElapsedSec] = useState(0);
  const [questionsCount, setQCount]   = useState(0);
  const [answerText, setAnswerText]   = useState('');
  const [showTypeInput, setShowType]  = useState(false);
  const [thinkMsg, setThinkMsg]       = useState('Analyzing your answer…');
  const [connectionState, setConnectionState] = useState('connected'); // 'connected', 'reconnecting', 'failed'
  const [displayedAIString, setDisplayedAIString] = useState('');
  const [fullscreenError, setFullscreenError] = useState('');

  const { monitorStatus, alerts } = useInterviewMonitor(webcamRef);

  /* ── Network Resiliency Helper ───────────────────────────── */
  const executeWithRetry = useCallback(async (apiCallFunc) => {
    const intervals = [1000, 2000, 5000, 10000];
    for (let i = 0; i <= intervals.length; i++) {
      try {
        const res = await apiCallFunc();
        if (i > 0) setConnectionState('connected');
        return res;
      } catch (err) {
        if (axios.isCancel(err) || (err.response && err.response.status >= 400 && err.response.status < 500)) {
          throw err;
        }
        if (i === intervals.length) {
          setConnectionState('failed');
          throw err;
        }
        setConnectionState('reconnecting');
        if (!isPausedRef.current) await new Promise(r => setTimeout(r, intervals[i]));
      }
    }
  }, []);

  /* Pause and Resume Logic */
  const isPaused = hasStarted && !monitorStatus.fullScreen;

  useEffect(() => {
    isPausedRef.current = isPaused;

    if (isPaused) {
      if ('speechSynthesis' in window) window.speechSynthesis.pause();
      if (fallbackAudioRef.current) fallbackAudioRef.current.pause();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.pause();
      }
    } else if (hasStarted) {
      if ('speechSynthesis' in window) window.speechSynthesis.resume();
      if (fallbackAudioRef.current && fallbackAudioRef.current.paused) {
        fallbackAudioRef.current.play().catch(()=>{});
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
        mediaRecorderRef.current.resume();
      }
    }
  }, [isPaused, hasStarted]);

  /* ── Helper: sync phase ref + state ─────────────────────────── */
  const setPhase = useCallback((p) => {
    phaseRef.current = p;
    setPhaseUI(p);
  }, []);

  /* ── Helper: add a message to transcript ────────────────────── */
  const addMessage = useCallback((role, text) => {
    setTranscript((prev) => [...prev, { id: Date.now() + Math.random(), role, text }]);
  }, []);

  /* ═══════════════════════════════════════════════════════════════
     SPEAK — Browser Web Speech API (zero latency), backend TTS
     as opt-in fallback when speechSynthesis is unavailable.
  ════════════════════════════════════════════════════════════════ */
  const speakText = useCallback((text, onComplete) => {
    if (!text) { onComplete?.(); return; }

    /* Prevent duplicate identical TTS in immediate succession */
    if (lastSpokenTextRef.current === text) {
      console.warn('[InterviewScreen] Caught duplicate TTS attempt:', text);
      return;
    }
    lastSpokenTextRef.current = text;

    /* Stop any in-progress speech */
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();

    isSpeakingRef.current = true;
    setIsSpeaking(true);
    setDisplayedAIString('');

    let finishCalled = false;
    const finish = () => {
      if (finishCalled) return;
      finishCalled = true;
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      onComplete?.();
    };

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);

      /* Pick best available English voice */
      const voices = window.speechSynthesis.getVoices();
      const voice =
        voices.find((v) => v.name === 'Samantha') ||                       // macOS
        voices.find((v) => v.name.includes('Google US English')) ||         // Chrome
        voices.find((v) => v.lang === 'en-US' && /female/i.test(v.name)) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang.startsWith('en-')) ||
        voices[0];

      if (voice) utterance.voice = voice;
      utterance.rate   = 0.9;
      utterance.pitch  = 1.05;
      utterance.volume = 1;

      utterance.onend   = finish;
      utterance.onerror = finish;
      
      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          setDisplayedAIString(text.substring(0, event.charIndex + event.charLength));
        }
      };

      /* Slight delay ensures voices are loaded in all browsers */
      setTimeout(() => window.speechSynthesis.speak(utterance), 60);
    } else {
      /* Fallback: backend TTS */
      axios
        .post(`${API_BASE}/interview/text-to-speech`, { text }, { 
          responseType: 'blob',
          signal: abortControllerRef.current?.signal 
        })
        .then((res) => {
          const url  = URL.createObjectURL(res.data);
          const audio = new Audio(url);
          fallbackAudioRef.current = audio;
          
          audio.addEventListener('loadedmetadata', () => {
            const duration = audio.duration * 1000;
            const words = text.split(' ');
            let i = 0;
            const intervalTime = duration / Math.max(words.length, 1);
            const timer = setInterval(() => {
              if (isPausedRef.current) return;
              if (i >= words.length) {
                clearInterval(timer);
                setDisplayedAIString(text);
              } else {
                setDisplayedAIString(words.slice(0, i + 1).join(' '));
                i++;
              }
            }, intervalTime);
            
            audio.onended = () => {
              clearInterval(timer);
              setDisplayedAIString(text);
              finish();
            };
            audio.onerror = () => {
              clearInterval(timer);
              finish();
            };
          });
          
          if (!isPausedRef.current) audio.play().catch(()=>{});
        })
        .catch(err => {
          if (!axios.isCancel(err)) finish();
        });
    }
  }, []);

  /* ═══════════════════════════════════════════════════════════════
     SAVE REPORT & NAVIGATE — identical logic to original screen
  ════════════════════════════════════════════════════════════════ */
  const saveAndNavigate = useCallback(async (finalScoreData) => {
    const overallScore = Math.round(
      finalScoreData.reduce((s, d) => s + (d.score || 0), 0) / finalScoreData.length
    );
    try {
      const saveRes = await axios.post(`${API_BASE}/interview/save-report`, {
        email:         emailRef.current,
        overall_score: overallScore,
        score_data:    finalScoreData,
        skills:        profileRef.current.skills,
        session_id:    sessionIdRef.current,
      }, { signal: abortControllerRef.current?.signal });
      localStorage.setItem('lastReport', JSON.stringify(finalScoreData));
      const id = saveRes.data.report_id;
      navigate(id ? `/report?id=${id}` : '/report');
    } catch {
      navigate('/report');
    }
  }, [navigate]);

  /* ═══════════════════════════════════════════════════════════════
     CLOSING — AI farewell, then navigate to /report
  ════════════════════════════════════════════════════════════════ */
  const speakClosing = useCallback((name, scoreData) => {
    setPhase('closing');
    setIsThinking(false);
    const txt = `Thank you, ${name}. You have completed today's interview. Your responses have been carefully evaluated, and I'm now preparing your personalized performance report. You did great — best of luck with your future interviews!`;
    addMessage('ai', txt);
    setStatusMsg('Interview complete! Preparing your report…');
    speakText(txt, () => setTimeout(() => saveAndNavigate(scoreData), 1500));
  }, [setPhase, addMessage, speakText, saveAndNavigate]);

  /* ═══════════════════════════════════════════════════════════════
     PROCESS ANSWER — evaluate + generate next question
  ════════════════════════════════════════════════════════════════ */
  const processAnswer = useCallback(async (rawAnswer) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    /* Snapshot mutable refs */
    const question    = currentQRef.current;
    const email       = emailRef.current;
    const asked       = [...askedQsRef.current];
    const scoreData   = [...scoreDataRef.current];
    const qCount      = qCountRef.current;

    const finalAnswer = rawAnswer?.trim() || 'I need more time to think about this.';

    addMessage('user', finalAnswer);

    /* ── Face emotion capture (fire-and-forget) ── */
    if (webcamRef.current) {
      try {
        const img = webcamRef.current.getScreenshot();
        if (img) {
          const blob = await (await fetch(img)).blob();
          const fd = new FormData();
          fd.append('image', blob, 'face.jpg');
          axios.post(`${API_BASE}/interview/process-face`, fd, { signal: abortControllerRef.current?.signal }).catch(() => {});
        }
      } catch (_) {}
    }

    setPhase('thinking');
    setIsThinking(true);
    setThinkMsg('Analyzing your answer…');

    try {
      /* Min display time for ThinkingOverlay (2 – 4 s) */
      const thinkDelay = 2000 + Math.random() * 2000;

      /* Run evaluate + next-question concurrently with the delay */
      const [evalRes, nextQRes] = await Promise.all([
        executeWithRetry(() => axios.post(
          `${API_BASE}/interview/evaluate-answer?question=${encodeURIComponent(question)}&answer=${encodeURIComponent(finalAnswer)}`,
          {},
          { signal: abortControllerRef.current?.signal }
        )),
        new Promise((resolve) =>
          setTimeout(async () => {
            const res = await executeWithRetry(() => axios.post(`${API_BASE}/interview/generate-question`, {
              email,
              is_followup: true,
              previous_answer: finalAnswer,
              current_skill: 'technical',
              asked_questions: asked,
              difficulty,
              tone,
            }, { signal: abortControllerRef.current?.signal }));
            resolve(res);
          }, thinkDelay / 2) // start next-Q generation halfway through think time
        ),
        new Promise((resolve) => setTimeout(resolve, thinkDelay)),
      ]);

      /* Accumulate score data */
      const newScoreData = [...scoreData, evalRes.data];
      scoreDataRef.current = newScoreData;

      const newQCount = qCount + 1;
      qCountRef.current = newQCount;
      setQCount(newQCount);

      setIsThinking(false);

      /* ── Finished? ── */
      if (newQCount >= maxQuestions) {
        speakClosing(profileRef.current.name, newScoreData);
        return;
      }

      /* ── React with a short phrase ── */
      const { text: reactionTxt, sentiment } = pickReaction(evalRes.data.score || 5);
      setReaction(sentiment);
      setPhase('reacting');
      setStatusMsg('● AI Speaking');

      speakText(reactionTxt, () => {
        setReaction(null);

      /* ── Ask next question ── */
        const nextQ = (nextQRes.data?.question || '').trim().replace(/\s+/g, ' ');
        currentQRef.current = nextQ;
        setCQ(nextQ);
        askedQsRef.current.push(nextQ);

        setPhase('speaking');
        addMessage('ai', nextQ);

        speakText(nextQ, () => {
          /* Auto-start listening after AI finishes speaking */
          setPhase('listening');
          startListeningRef.current?.();
        });
      });
    } catch (err) {
      if (axios.isCancel(err)) return; // Ignored if aborted
      console.error('[InterviewScreen] processAnswer error:', err);
      setIsThinking(false);
      setStatusMsg('Error — please type your answer below.');
      setShowType(true);
    } finally {
      isProcessingRef.current = false;
    }
  }, [addMessage, difficulty, tone, maxQuestions, setPhase, speakText, speakClosing]);

  /* ═══════════════════════════════════════════════════════════════
     START LISTENING — auto-records with Web Audio silence detection
  ════════════════════════════════════════════════════════════════ */
  const startListening = useCallback(() => {
    if (phaseRef.current === 'done' || phaseRef.current === 'closing') return;

    setIsListening(true);
    setMicError('');
    setAnswerText('');
    setShowType(false);
    setStatusMsg('● Listening');

    navigator.mediaDevices
      .getUserMedia({ audio: true, video: false })
      .then((stream) => {
        let chunks = [];
        let recorder;

        /* Pick best supported MIME */
        try { recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' }); }
        catch { try { recorder = new MediaRecorder(stream, { mimeType: 'audio/mp4' }); }
                catch { recorder = new MediaRecorder(stream); } }

        mediaRecorderRef.current = recorder;

        /* ── Web Audio API for silence detection ── */
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        const source   = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyserRef.current = audioCtx.state !== 'closed' ? analyser : null;
        audioCtxRef.current = audioCtx;

        const bufLen    = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufLen);

        const CHECK_MS    = 200;   // polling interval
        const VOL_THRESH  = 8;     // RMS below = silence
        const AUTO_STOP   = 2500;  // ms silence after speech → auto-stop
        const PROMPT_8S   = 8000;  // ms of no speech → gentle nudge
        const PROMPT_20S  = 20000; // ms of no speech → offer repeat

        let silenceMs    = 0;
        let totalMs      = 0;
        let hasSpoken    = false;
        let nudged8      = false;
        let nudged20     = false;

        /* Expose stop function so manual button also works */
        const doStop = () => {
          clearInterval(silenceCheckRef.current);
          if (recorder.state !== 'inactive') {
            recorder.stop();
            stream.getTracks().forEach((t) => t.stop());
          }
          if (audioCtx.state !== 'closed') audioCtx.close().catch(() => {});
          analyserRef.current = null;
        };
        stopRecordRef.current = doStop;

        silenceCheckRef.current = setInterval(() => {
          if (phaseRef.current !== 'listening' || isPausedRef.current) {
            if (phaseRef.current !== 'listening') clearInterval(silenceCheckRef.current);
            return;
          }

          analyser.getByteFrequencyData(dataArray);
          const rms = Math.sqrt(
            dataArray.reduce((s, v) => s + v * v, 0) / bufLen
          );

          totalMs += CHECK_MS;

          if (rms > VOL_THRESH) {
            hasSpoken = true;
            silenceMs = 0;
          } else {
            silenceMs += CHECK_MS;
          }

          /* Auto-stop 2.5s after candidate finishes speaking */
          if (hasSpoken && silenceMs >= AUTO_STOP) {
            doStop();
            return;
          }

          /* 8s of silence → gentle prompt */
          if (!hasSpoken && totalMs >= PROMPT_8S && !nudged8) {
            nudged8 = true;
            setStatusMsg("Take your time — whenever you're ready…");
          }

          /* 20s of silence → offer to repeat question */
          if (!hasSpoken && totalMs >= PROMPT_20S && !nudged20) {
            nudged20 = true;
            setStatusMsg('Repeating the question for you…');
            setTimeout(() => {
              if (phaseRef.current === 'listening') {
                speakText('Let me repeat the question. ' + currentQRef.current);
              }
            }, 800);
          }
        }, CHECK_MS);

        /* ── MediaRecorder data handling ── */
        recorder.addEventListener('dataavailable', (e) => {
          if (e.data?.size > 0) chunks.push(e.data);
        });

        recorder.addEventListener('stop', async () => {
          clearInterval(silenceCheckRef.current);
          setIsListening(false);
          setPhase('transcribing');
          setStatusMsg('● Processing');

          let transcribedText = '';

          if (chunks.length > 0) {
            try {
              const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
              const fd   = new FormData();
              fd.append('audio', blob, 'recording.webm');
              const res  = await executeWithRetry(() => axios.post(`${API_BASE}/interview/process-audio`, fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
                signal: abortControllerRef.current?.signal
              }));
              transcribedText = res.data.text || '';
            } catch (err) {
              if (!axios.isCancel(err)) {
                console.error('[InterviewScreen] Transcription failed:', err);
              }
            }
          }

          await processAnswer(transcribedText);
        });

        recorder.start();
      })
      .catch((err) => {
        console.error('[InterviewScreen] Microphone error:', err);
        setIsListening(false);

        const msg =
          err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
            ? 'Microphone permission denied. Please allow access and refresh.'
            : err.name === 'NotFoundError'
            ? 'No microphone found. Please type your answer below.'
            : `Microphone error: ${err.message || err.name}`;

        setMicError(msg);
        setShowType(true);
        setStatusMsg('Type your answer below');
      });
  }, [processAnswer, speakText, setPhase]);

  /* Keep a stable ref to startListening for use inside async callbacks */
  const startListeningRef = useRef(startListening);
  useEffect(() => { startListeningRef.current = startListening; }, [startListening]);

  /* ═══════════════════════════════════════════════════════════════
     INITIALIZATION — fetch profile, generate first Q, speak greeting
  ════════════════════════════════════════════════════════════════ */
  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }

    lockInterview(); // Lock the interview environment
    abortControllerRef.current = new AbortController();

    // Prevent accidental refresh / close and terminate session via beacon
    const handleBeforeUnload = (e) => {
      if (sessionIdRef.current && phaseRef.current !== 'done') {
        const payload = JSON.stringify({
          session_id: sessionIdRef.current,
          score_data: scoreDataRef.current
        });
        navigator.sendBeacon(`${API_BASE}/interview/terminate-session`, payload);
      }
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Prevent back navigation by pushing a dummy state
    window.history.pushState(null, '', window.location.pathname);
    const handlePopState = (e) => {
      window.history.pushState(null, '', window.location.pathname);
      setShowExitModal(true);
    };
    window.addEventListener('popstate', handlePopState);

    /* Elapsed time counter */
    elapsedTimerRef.current = setInterval(
      () => {
        if (!isPausedRef.current) setElapsedSec((s) => s + 1);
      }, 1000
    );

    /* Pre-load speechSynthesis voices (async in Chrome) */
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        window.speechSynthesis.getVoices();
      });
    }

    const init = async () => {
      if (!hasStarted) return; // Wait for user to enter full screen
      if (hasInitializedRef.current) return;
      hasInitializedRef.current = true;

      try {
        // 0. Route Guard & Session Start
        const existingSession = sessionStorage.getItem('activeSessionId');
        if (existingSession) {
          try {
            const statusRes = await executeWithRetry(() => axios.get(`${API_BASE}/interview/session/${existingSession}/status`, { signal: abortControllerRef.current.signal }));
            if (statusRes.data.status === 'TERMINATED') {
              unlockInterview();
              navigate('/dashboard');
              return;
            }
          } catch (e) {}
        }
        
        const sessionRes = await executeWithRetry(() => axios.post(`${API_BASE}/interview/start-session`, { email: emailRef.current }, { signal: abortControllerRef.current.signal }));
        sessionIdRef.current = sessionRes.data.session_id;
        sessionStorage.setItem('activeSessionId', sessionRes.data.session_id);

        setStatusMsg('● Processing');

        /* 1. Fetch profile */
        const profileRes = await executeWithRetry(() => axios.get(
          `${API_BASE}/interview/profile?email=${encodeURIComponent(emailRef.current)}`,
          { signal: abortControllerRef.current.signal }
        ));
        profileRef.current = {
          name:       profileRes.data.name       || 'there',
          skills:     profileRes.data.skills     || '',
          targetRole: profileRes.data.target_role || 'Software Engineer',
        };

        setStatusMsg('● Processing');

        /* 2. Generate first question (existing endpoint, unchanged) */
        const qRes = await executeWithRetry(() => axios.post(`${API_BASE}/interview/generate-question`, {
          email:           emailRef.current,
          is_followup:     false,
          asked_questions: [],
          difficulty,
          tone,
        }, { signal: abortControllerRef.current.signal }));

        const firstQ = (qRes.data.question || '').trim().replace(/\s+/g, ' ');
        currentQRef.current = firstQ;
        setCQ(firstQ);
        askedQsRef.current = [firstQ];

        /* 3. Build greeting script */
        const { name, targetRole } = profileRef.current;
        const greeting = `Hello ${name}! Welcome to your mock interview. I'm Sarah, a Senior Software Engineer, and I'll be your interviewer today. We'll go through ${maxQuestions} questions covering your technical skills, projects, and professional experience for the ${targetRole} role. Take a breath, speak naturally, and don't hesitate to think out loud. Let's begin!`;

        setPhase('greeting');
        addMessage('ai', greeting);
        setStatusMsg('● AI Speaking');

        /* 4. Speak greeting → brief pause → speak first question → auto-listen */
        speakText(greeting, () => {
          setTimeout(() => {
            setPhase('speaking');
            addMessage('ai', firstQ);
            setStatusMsg('● AI Speaking');

            speakText(firstQ, () => {
              setPhase('listening');
              startListeningRef.current?.();
            });
          }, 900);
        });
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('[InterviewScreen] Init error:', err);
      }
    };

    /* Start init if we have passed the full screen gate */
    let initTimer;
    if (hasStarted) {
      initTimer = setTimeout(init, 600);
    }

    return () => {
      clearTimeout(initTimer);
      clearInterval(elapsedTimerRef.current);
      clearInterval(silenceCheckRef.current);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (audioCtxRef.current?.state !== 'closed') audioCtxRef.current?.close().catch(() => {});
      
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
      abortControllerRef.current?.abort();
      unlockInterview();
    };
  }, [hasStarted]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Manual controls ──────────────────────────────────────── */
  const handleManualStop = () => {
    if (isListening && stopRecordRef.current) {
      // Prevent silence detector from triggering concurrently
      clearInterval(silenceCheckRef.current);
      stopRecordRef.current();
    }
  };

  const handleTypeSubmit = () => {
    if (!answerText.trim()) return;
    setShowType(false);
    processAnswer(answerText);
  };

  const handleExitConfirm = async () => {
    // 1-13: Force stop all resources and API calls
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (stopRecordRef.current) stopRecordRef.current();
    if (webcamRef.current && webcamRef.current.stream) {
      webcamRef.current.stream.getTracks().forEach(t => t.stop());
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    clearInterval(elapsedTimerRef.current);
    clearInterval(silenceCheckRef.current);
    
    // 15-20: Terminate session in backend
    if (sessionIdRef.current) {
      try {
        await axios.post(`${API_BASE}/interview/terminate-session`, {
          session_id: sessionIdRef.current,
          score_data: scoreDataRef.current
        });
      } catch (err) {
        console.error('Failed to terminate session', err);
      }
    }
    
    // 14: Unlock navigation and redirect
    unlockInterview();
    setShowExitModal(false);
    navigate('/dashboard');
  };

  /* ── Glow class for webcam border ── */
  const webcamGlow =
    phase === 'listening'    ? 'glow-recording'    :
    phase === 'transcribing' ? 'glow-transcribing' :
    isSpeaking               ? 'glow-speaking'     : '';

  const avatarIsSpeaking =
    phase === 'speaking' || phase === 'greeting' ||
    phase === 'reacting' || phase === 'closing';

  return (
    <div className="interview-page" style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
      
      {/* Network Failure Overlay */}
      {connectionState === 'failed' && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)',
          zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="card" style={{ background: 'var(--bg-secondary)', padding: '2rem', borderRadius: '12px', textAlign: 'center', maxWidth: '400px' }}>
            <h3 style={{ color: 'var(--danger-color, #ef4444)', marginBottom: '1rem' }}>Connection Lost</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Unable to reconnect to the interview server. Please check your internet connection.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => setConnectionState('reconnecting')}>Retry Connection</button>
              <button className="btn btn-outline" onClick={() => setShowExitModal(true)} style={{ color: 'var(--danger-color, #ef4444)', borderColor: 'var(--danger-color, #ef4444)' }}>Exit Interview</button>
            </div>
          </div>
        </div>
      )}

      {/* Monitor Alerts Overlay */}
      <div style={{ position: 'fixed', top: '1rem', left: '50%', transform: 'translateX(-50%)', zIndex: 99998, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {alerts.map(alert => (
          <div key={alert.id} style={{
            background: alert.type === 'error' ? 'var(--danger-color, #ef4444)' : 'var(--warning)',
            color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)', fontWeight: 'bold', textAlign: 'center'
          }}>
            ⚠️ {alert.message}
          </div>
        ))}
      </div>
      {/* Pre-Interview Full Screen Enforcer */}
      {!hasStarted && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'var(--bg-primary)',
          zIndex: 100000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="card text-center" style={{ padding: '4rem 3rem', maxWidth: '600px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🖥️</div>
            <h2 style={{ color: 'var(--text-heading)' }}>Immersive Mode Required</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem', lineHeight: '1.6' }}>
              To ensure a distraction-free environment, this interview is conducted entirely in full screen. Please click below to begin.
            </p>
            {fullscreenError && (
              <p style={{ color: 'var(--danger-color, #ef4444)', margin: '1rem 0', fontWeight: 'bold' }}>
                {fullscreenError}
              </p>
            )}
            <button 
              className="btn btn-primary" 
              style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}
              onClick={async () => {
                try {
                  setFullscreenError('');
                  await document.documentElement.requestFullscreen();
                  setHasStarted(true);
                } catch (e) {
                  setFullscreenError("Full Screen Mode is required to continue the interview.");
                }
              }}
            >
              Enter Full Screen & Start Interview
            </button>
          </div>
        </div>
      )}

      {/* Full Screen Warning Overlay (During Interview) */}
      {hasStarted && !monitorStatus.fullScreen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)',
          zIndex: 100000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="card text-center" style={{ padding: '4rem 3rem', border: '1px solid var(--warning)' }}>
            <h2 style={{ color: 'var(--warning)', fontSize: '2rem' }}>Interview Paused</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '1.5rem 0 2.5rem', fontSize: '1.1rem' }}>
              You have exited Full Screen Mode.<br/>For the best interview experience, please return to Full Screen to resume.
            </p>
            {fullscreenError && (
              <p style={{ color: 'var(--danger-color, #ef4444)', margin: '0 0 1.5rem 0', fontWeight: 'bold' }}>
                {fullscreenError}
              </p>
            )}
            <button 
              className="btn btn-primary" 
              style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}
              onClick={async () => {
                try {
                  setFullscreenError('');
                  await document.documentElement.requestFullscreen();
                } catch (e) {
                  setFullscreenError("Full Screen Mode is required to continue the interview.");
                }
              }}
            >
              Return to Full Screen
            </button>
          </div>
        </div>
      )}

      {/* ── Top timer bar ─────────────────────────────────────── */}
      <InterviewTimer
        elapsedSeconds={elapsedSeconds}
        questionNumber={questionsCount + 1}
        maxQuestions={maxQuestions}
        onExitClick={() => setShowExitModal(true)}
        connectionState={connectionState}
      />

      {/* ── Main Interview Area ──────────────────────────────── */}
      <div style={{ display: 'flex', gap: '2rem', padding: '2rem', height: 'calc(100vh - 80px)', background: 'var(--bg-primary)' }}>
        
        {/* ════════ MAIN — AI Interviewer ════════ */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden' }}>
          
          <AvatarInterviewer
            isSpeaking={avatarIsSpeaking && isSpeaking}
            isListening={phase === 'listening'}
            isThinking={phase === 'thinking'}
            reaction={reaction}
            interviewerName="Sarah"
            interviewerTitle="Senior Software Engineer"
          />

          <VoiceWaveform
            active={avatarIsSpeaking && isSpeaking}
            color="var(--accent-primary)"
            label="Sarah Speaking"
          />

          {/* Large Focused Question Display */}
          {(currentQuestion || displayedAIString) && phase !== 'init' && phase !== 'greeting' && (
            <div style={{
              marginTop: '2rem',
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '16px',
              padding: '2rem',
              maxWidth: '800px',
              width: '100%',
              textAlign: 'left',
              animation: 'fadeIn 0.5s ease-out',
            }}>
              <p style={{
                fontSize: '28px',
                lineHeight: '1.5',
                color: 'var(--text-primary)',
                margin: 0,
                fontWeight: '500',
              }}>
                {avatarIsSpeaking ? displayedAIString : currentQuestion}
                {avatarIsSpeaking && <span style={{ animation: 'blink 1s infinite' }}>|</span>}
              </p>
            </div>
          )}
        </div>

        {/* ════════ SIDEBAR — Candidate ════════ */}
        <div style={{ width: '300px', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', paddingRight: '0.5rem' }}>
          
          {/* Webcam Card */}
          <div className={`webcam-card ${webcamGlow}`} style={{ position: 'relative', minHeight: '225px', borderRadius: '16px', overflow: 'hidden', border: '2px solid var(--border-color)', background: '#000' }}>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {phase === 'listening' && (
              <div className="rec-badge" style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.6)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--danger-color)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span className="rec-dot" style={{ width: '8px', height: '8px', background: 'var(--danger-color)', borderRadius: '50%', animation: 'blink 1s infinite' }} /> REC
              </div>
            )}
            {!monitorStatus.faceDetected && (
              <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', background: 'rgba(239,68,68,0.9)', color: '#fff', fontSize: '0.85rem', padding: '0.5rem', borderRadius: '8px', textAlign: 'center', fontWeight: 'bold' }}>
                Please remain visible to the camera.
              </div>
            )}
            <div className="candidate-label-chip" style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.6)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem', color: '#fff' }}>
              {candidateName}
            </div>
          </div>

          <VoiceWaveform
            active={phase === 'listening'}
            color="var(--success)"
            label="Your Voice"
            analyser={analyserRef.current}
          />

          {/* System Status Indicators */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
             <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>System Status</h4>
             <StatusIndicator active={true} label="Camera Connected" />
             <StatusIndicator active={monitorStatus.micActive} label="Microphone Active" />
             <StatusIndicator active={monitorStatus.faceDetected} label="Face Detected" />
             <StatusIndicator active={monitorStatus.networkStable} label="Network Stable" />
          </div>

          {/* Interview State */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
             <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Interview State</h4>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', fontWeight: '600' }}>
                <span style={{
                  display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%',
                  background: phase === 'listening' ? 'var(--success)' :
                              phase === 'transcribing' ? '#8b5cf6' :
                              phase === 'thinking' ? 'var(--warning)' :
                              'var(--accent-primary)'
                }} />
                {phase === 'speaking' || phase === 'greeting' || phase === 'reacting' ? 'AI SPEAKING' :
                 phase === 'listening' ? 'LISTENING' :
                 phase === 'thinking' || phase === 'transcribing' ? 'ANALYZING' : 'PREPARING'}
             </div>
             <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {statusMsg}
             </p>
          </div>

          {/* Mic error banner */}
          {micError && (
            <div className="mic-error-bar">
              <span>⚠️ {micError}</span>
              <button onClick={() => setMicError('')}>×</button>
            </div>
          )}

          {/* Thinking overlay (on candidate side) */}
          {phase === 'thinking' && (
            <ThinkingOverlay visible message={thinkMsg} />
          )}

          {/* Manual control buttons */}
          {phase === 'listening' && (
            <div className="interview-controls-row">
              <button className="btn btn-outline stop-mic-btn" onClick={handleManualStop}>
                ⏹ Done Speaking
              </button>
              <button
                className="btn btn-outline type-toggle-btn"
                onClick={() => setShowType((v) => !v)}
              >
                ✍️ Type Instead
              </button>
            </div>
          )}

          {/* Type-answer fallback */}
          {(showTypeInput || micError) &&
            (phase === 'listening' || phase === 'transcribing') && (
            <div className="type-answer-panel">
              <textarea
                className="type-answer-textarea"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your answer here… (Ctrl+Enter to submit)"
                rows={4}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) handleTypeSubmit();
                }}
              />
              <button
                className="btn btn-primary"
                style={{ marginTop: '0.5rem', width: '100%' }}
                onClick={handleTypeSubmit}
                disabled={!answerText.trim()}
              >
                Submit Answer →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Exit Confirmation Modal ────────────────────────────── */}
      <ExitInterviewModal
        isOpen={showExitModal}
        onCancel={() => setShowExitModal(false)}
        onConfirm={handleExitConfirm}
      />
    </div>
  );
}

function StatusIndicator({ active, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
      <span style={{
        display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
        background: active ? 'var(--success)' : 'var(--danger-color, #ef4444)',
        boxShadow: active ? '0 0 8px var(--success)' : 'none'
      }} />
      <span style={{ color: active ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{label}</span>
    </div>
  );
}
