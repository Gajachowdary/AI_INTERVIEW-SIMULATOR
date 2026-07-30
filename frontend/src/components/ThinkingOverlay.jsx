import React from 'react';

/**
 * ThinkingOverlay — Shown while the AI is analyzing the answer
 * and preparing the next question (2–4 second random delay).
 *
 * Props:
 *  visible  : bool
 *  message  : string (optional custom message)
 */
export default function ThinkingOverlay({
  visible = false,
  message = 'Analyzing your answer…',
}) {
  if (!visible) return null;

  return (
    <div className="thinking-overlay">
      <div className="thinking-content">
        {/* Spinner ring */}
        <div className="thinking-spinner" />

        {/* Main message */}
        <p className="thinking-message">{message}</p>

        {/* Animated ellipsis dots */}
        <div className="thinking-dots">
          <span className="thinking-dot" style={{ animationDelay: '0ms' }} />
          <span className="thinking-dot" style={{ animationDelay: '200ms' }} />
          <span className="thinking-dot" style={{ animationDelay: '400ms' }} />
        </div>

        <p className="thinking-sub">Preparing your next question…</p>
      </div>
    </div>
  );
}
