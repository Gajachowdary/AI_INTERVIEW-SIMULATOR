import React, { useState, useEffect, useRef } from 'react';

/**
 * AvatarInterviewer — Animated SVG AI Interviewer
 *
 * Props:
 *  isSpeaking  : bool — avatar lip-syncs while true
 *  isListening : bool — avatar nods and eyes shift while true
 *  isThinking  : bool — avatar holds neutral expression
 *  reaction    : 'positive' | 'neutral' | 'negative' | null
 *  interviewerName  : string
 *  interviewerTitle : string
 */
export default function AvatarInterviewer({
  isSpeaking = false,
  isListening = false,
  isThinking = false,
  reaction = null,
  interviewerName = 'Sarah',
  interviewerTitle = 'Senior Software Engineer',
}) {
  const [isBlinking, setIsBlinking] = useState(false);
  const blinkTimeoutRef = useRef(null);

  /* ── Natural random blinking ──────────────────────────────── */
  useEffect(() => {
    const scheduleBlink = () => {
      const delay = 2200 + Math.random() * 3000; // 2.2 – 5.2 s
      blinkTimeoutRef.current = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink(); // schedule next
        }, 140);
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(blinkTimeoutRef.current);
  }, []);

  /* ── Derived visual states ────────────────────────────────── */
  const isSmiling = reaction === 'positive';
  // Pupil X offset: look toward user webcam (right) while AI speaks, toward camera (center) while listening
  const pupilOffsetX = isListening ? 3 : 0;

  /* ── Status badge ─────────────────────────────────────────── */
  const statusLabel = isSpeaking
    ? 'Speaking'
    : isListening
    ? 'Listening'
    : isThinking
    ? 'Thinking…'
    : 'Ready';

  const statusColor = isSpeaking
    ? '#5b9cf6'
    : isListening
    ? '#3fb950'
    : isThinking
    ? '#d29922'
    : '#8892a4';

  return (
    <div className="avatar-wrapper">
      {/* Speaking glow ring around the whole card */}
      <div
        className={`avatar-glow-ring ${isSpeaking ? 'speaking-ring' : ''} ${
          isListening ? 'listening-ring' : ''
        }`}
      >
        {/* Head — animated when listening */}
        <div
          className="avatar-head-container"
          style={{
            animation: isListening
              ? 'headBob 2.6s ease-in-out infinite'
              : isThinking
              ? 'headBob 4s ease-in-out infinite'
              : 'none',
          }}
        >
          <svg
            viewBox="0 0 200 220"
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <defs>
              {/* Face skin gradient */}
              <radialGradient id="faceGrad_av" cx="42%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#fce4c8" />
                <stop offset="100%" stopColor="#d49067" />
              </radialGradient>
              {/* Iris gradient */}
              <radialGradient id="irisGrad_av" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#6b4423" />
                <stop offset="100%" stopColor="#2a1205" />
              </radialGradient>
              {/* Suit gradient */}
              <linearGradient id="suitGrad_av" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e3a5f" />
                <stop offset="100%" stopColor="#0d1e35" />
              </linearGradient>
              {/* Speaking halo */}
              <radialGradient id="speakHalo" cx="50%" cy="50%" r="50%">
                <stop offset="60%" stopColor="#5b9cf600" />
                <stop offset="100%" stopColor="#5b9cf630" />
              </radialGradient>
            </defs>

            {/* ── Background subtle halo when speaking ── */}
            {isSpeaking && (
              <ellipse cx="100" cy="110" rx="90" ry="95" fill="url(#speakHalo)" />
            )}

            {/* ── Professional suit jacket ── */}
            <path
              d="M 28 220 L 50 172 L 82 188 L 100 220 L 118 188 L 150 172 L 172 220 Z"
              fill="url(#suitGrad_av)"
            />
            {/* Shirt front */}
            <path
              d="M 82 188 L 100 202 L 118 188 L 118 174 L 100 184 L 82 174 Z"
              fill="#f8f8f8"
            />
            {/* Jacket lapels */}
            <path d="M 82 188 L 66 163 L 82 174 Z" fill="#162d4d" />
            <path d="M 118 188 L 134 163 L 118 174 Z" fill="#162d4d" />
            {/* Tie */}
            <path d="M 97 184 L 100 202 L 103 184 L 100 178 Z" fill="#5b9cf6" />

            {/* ── Neck ── */}
            <rect x="86" y="156" width="28" height="22" rx="8" fill="#d49067" />

            {/* ── Hair — back layer ── */}
            <ellipse cx="100" cy="65" rx="54" ry="34" fill="#2d1100" />
            {/* Side hair */}
            <ellipse cx="50" cy="98" rx="15" ry="36" fill="#2d1100" />
            <ellipse cx="150" cy="98" rx="15" ry="36" fill="#2d1100" />

            {/* ── Face oval ── */}
            <ellipse cx="100" cy="113" rx="51" ry="60" fill="url(#faceGrad_av)" />

            {/* ── Hair — front (over face top) ── */}
            <ellipse cx="100" cy="65" rx="49" ry="26" fill="#3c1a07" />
            {/* Hair highlight strands */}
            <path
              d="M 63 57 Q 80 49 100 54 Q 120 49 137 57"
              stroke="#5c2e0d"
              strokeWidth="2.5"
              fill="none"
              opacity="0.5"
              strokeLinecap="round"
            />

            {/* ── Ears ── */}
            <ellipse cx="50" cy="112" rx="8" ry="11" fill="#d49067" />
            <ellipse cx="150" cy="112" rx="8" ry="11" fill="#d49067" />
            <ellipse cx="50" cy="112" rx="4" ry="7" fill="#b8784a" opacity="0.55" />
            <ellipse cx="150" cy="112" rx="4" ry="7" fill="#b8784a" opacity="0.55" />

            {/* ── Eyebrows ── */}
            <path
              d="M 67 87 Q 79 81 91 87"
              stroke="#2d1100"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M 109 87 Q 121 81 133 87"
              stroke="#2d1100"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* ══════════════════ LEFT EYE ══════════════════ */}
            {/* White sclera */}
            <ellipse cx="79" cy="101" rx="13" ry="10.5" fill="white" />
            {/* Iris */}
            <ellipse
              cx={79 + pupilOffsetX}
              cy="102"
              rx="7"
              ry="7.5"
              fill="url(#irisGrad_av)"
              style={{ transition: 'cx 0.45s ease' }}
            />
            {/* Pupil */}
            <ellipse
              cx={79 + pupilOffsetX}
              cy="102"
              rx="4"
              ry="4.5"
              fill="#180800"
              style={{ transition: 'cx 0.45s ease' }}
            />
            {/* Specular highlight */}
            <ellipse
              cx={82 + pupilOffsetX}
              cy="98.5"
              rx="2.2"
              ry="2"
              fill="white"
              opacity="0.9"
              style={{ transition: 'cx 0.45s ease' }}
            />
            {/* Eyelid (blinking) — overlays to simulate close */}
            <ellipse
              cx="79"
              cy="95"
              rx="13"
              ry={isBlinking ? 12 : 0}
              fill="#d49067"
              style={{ transition: isBlinking ? 'ry 0.07s ease-in' : 'ry 0.1s ease-out' }}
            />
            {/* Lower eyelash line */}
            <path
              d="M 66 101 Q 79 107 92 101"
              stroke="#c07040"
              strokeWidth="1"
              fill="none"
              opacity="0.4"
            />

            {/* ══════════════════ RIGHT EYE ══════════════════ */}
            <ellipse cx="121" cy="101" rx="13" ry="10.5" fill="white" />
            <ellipse
              cx={121 + pupilOffsetX}
              cy="102"
              rx="7"
              ry="7.5"
              fill="url(#irisGrad_av)"
              style={{ transition: 'cx 0.45s ease' }}
            />
            <ellipse
              cx={121 + pupilOffsetX}
              cy="102"
              rx="4"
              ry="4.5"
              fill="#180800"
              style={{ transition: 'cx 0.45s ease' }}
            />
            <ellipse
              cx={124 + pupilOffsetX}
              cy="98.5"
              rx="2.2"
              ry="2"
              fill="white"
              opacity="0.9"
              style={{ transition: 'cx 0.45s ease' }}
            />
            <ellipse
              cx="121"
              cy="95"
              rx="13"
              ry={isBlinking ? 12 : 0}
              fill="#d49067"
              style={{ transition: isBlinking ? 'ry 0.07s ease-in' : 'ry 0.1s ease-out' }}
            />
            <path
              d="M 108 101 Q 121 107 134 101"
              stroke="#c07040"
              strokeWidth="1"
              fill="none"
              opacity="0.4"
            />

            {/* ── Nose ── */}
            <path
              d="M 100 111 L 94 127 Q 100 131 106 127 L 100 111"
              fill="#b87040"
              opacity="0.28"
            />
            <ellipse cx="95" cy="127" rx="3.5" ry="2.2" fill="#9c5a30" opacity="0.25" />
            <ellipse cx="105" cy="127" rx="3.5" ry="2.2" fill="#9c5a30" opacity="0.25" />

            {/* ══════════════════ MOUTH ══════════════════ */}
            {/* Resting / listening / thinking */}
            {!isSpeaking && (
              <>
                {/* Upper lip */}
                <path
                  d={
                    isSmiling
                      ? 'M 82 138 Q 91 134 100 136 Q 109 134 118 138'
                      : 'M 82 140 Q 91 137 100 139 Q 109 137 118 140'
                  }
                  stroke="#9c5a3c"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  style={{ transition: 'd 0.3s ease' }}
                />
                {/* Lower lip / smile */}
                <path
                  d={
                    isSmiling
                      ? 'M 82 138 Q 100 150 118 138'
                      : 'M 82 140 Q 100 146 118 140'
                  }
                  stroke="#8a4a2c"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                  style={{ transition: 'd 0.3s ease' }}
                />
                {/* Smile cheek blush */}
                {isSmiling && (
                  <>
                    <ellipse cx="70" cy="128" rx="11" ry="7" fill="#f08080" opacity="0.22" />
                    <ellipse cx="130" cy="128" rx="11" ry="7" fill="#f08080" opacity="0.22" />
                  </>
                )}
              </>
            )}

            {/* Speaking lip-sync (animated via CSS class) */}
            {isSpeaking && (
              <g className="avatar-mouth-speaking">
                {/* Dark inside of mouth */}
                <ellipse cx="100" cy="143" rx="16" ry="6" fill="#5a1a0a" className="mouth-inner" />
                {/* Upper lip */}
                <path
                  d="M 84 139 Q 92 135 100 137 Q 108 135 116 139 Q 108 144 100 142 Q 92 144 84 139 Z"
                  fill="#c06050"
                />
                {/* Lower lip */}
                <path
                  d="M 84 139 Q 92 148 100 149 Q 108 148 116 139 Q 108 146 100 147 Q 92 146 84 139 Z"
                  fill="#d07060"
                />
              </g>
            )}

            {/* Subtle cheek blush (always) */}
            <ellipse cx="68" cy="118" rx="11" ry="7" fill="#e8806a" opacity="0.12" />
            <ellipse cx="132" cy="118" rx="11" ry="7" fill="#e8806a" opacity="0.12" />
          </svg>
        </div>
      </div>

      {/* ── Name / Status Tag ────────────────────────────────── */}
      <div className="avatar-name-tag">
        <div className="avatar-name-row">
          <span className="avatar-name">{interviewerName}</span>
          <span
            className="avatar-status-badge"
            style={{ background: `${statusColor}22`, color: statusColor, borderColor: `${statusColor}44` }}
          >
            <span
              className="avatar-status-dot"
              style={{ background: statusColor, animation: isSpeaking || isListening ? 'dotPulse 1s infinite' : 'none' }}
            />
            {statusLabel}
          </span>
        </div>
        <span className="avatar-title">{interviewerTitle}</span>
      </div>
    </div>
  );
}
