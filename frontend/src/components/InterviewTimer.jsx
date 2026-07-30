import React from 'react';

/**
 * InterviewTimer — Elapsed time + question counter + current round label
 *
 * Props:
 *  elapsedSeconds : number
 *  questionNumber : number (1-indexed)
 *  maxQuestions   : number
 */

/* Round label based on question index (matches backend 6-stage progression) */
const getRoundLabel = (qNum, max) => {
  const pct = qNum / max;
  if (qNum === 1) return { label: 'Introduction Round', icon: '👋' };
  if (pct <= 0.4) return { label: 'Technical Round', icon: '💡' };
  if (pct <= 0.65) return { label: 'Project Discussion', icon: '🛠' };
  if (pct <= 0.8) return { label: 'Behavioral Round', icon: '🤝' };
  return { label: 'Advanced Round', icon: '🚀' };
};

const pad = (n) => String(n).padStart(2, '0');

const formatTime = (totalSecs) => {
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};

export default function InterviewTimer({ elapsedSeconds = 0, questionNumber = 1, maxQuestions = 5, onExitClick }) {
  const { label, icon } = getRoundLabel(questionNumber, maxQuestions);

  return (
    <div className="interview-timer-bar">
      {/* Round indicator */}
      <div className="timer-round-badge">
        <span className="timer-round-icon">{icon}</span>
        <span className="timer-round-label">{label}</span>
      </div>

      {/* Question counter */}
      <div className="timer-question-counter">
        <span className="timer-q-label">Question</span>
        <span className="timer-q-number">
          {questionNumber} <span style={{ opacity: 0.5 }}>/ {maxQuestions}</span>
        </span>
        {/* Progress dots */}
        <div className="timer-dots">
          {Array.from({ length: maxQuestions }, (_, i) => (
            <span
              key={i}
              className="timer-dot"
              style={{
                background: i < questionNumber ? 'var(--accent-primary)' : 'var(--border-color)',
                transform: i === questionNumber - 1 ? 'scale(1.3)' : 'scale(1)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Elapsed time */}
      <div className="timer-elapsed" style={{ marginLeft: 'auto', marginRight: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
        <span className="timer-clock-icon">⏱</span>
        <span className="timer-time" style={{ fontSize: '1.1rem' }}>{formatTime(elapsedSeconds)}</span>
      </div>

      {/* Exit Button */}
      {onExitClick && (
        <button 
          onClick={onExitClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 0.8rem',
            borderRadius: '6px',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            color: 'var(--text-secondary)',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.borderColor = 'var(--danger-color, #ef4444)';
            e.currentTarget.style.color = 'var(--danger-color, #ef4444)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-color)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          <span>⚠️</span>
          Exit Interview
        </button>
      )}
    </div>
  );
}
