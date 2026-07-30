import React, { useEffect, useRef } from 'react';

/**
 * LiveTranscript — Auto-scrolling conversation transcript panel
 *
 * Props:
 *  messages        : Array<{ id, role: 'ai'|'user', text: string }>
 *  isTranscribing  : bool — show transcribing indicator when true
 */
export default function LiveTranscript({ messages = [], isTranscribing = false }) {
  const bottomRef = useRef(null);

  /* Auto-scroll to latest message */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTranscribing]);

  return (
    <div className="transcript-panel">
      <div className="transcript-header">
        <span className="transcript-title">
          💬 Live Transcript
        </span>
        <span className="transcript-count">{messages.length} messages</span>
      </div>

      <div className="transcript-body">
        {messages.length === 0 && (
          <p className="transcript-empty">Conversation will appear here…</p>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`transcript-message ${msg.role === 'ai' ? 'transcript-ai' : 'transcript-user'}`}
          >
            {/* Role label */}
            <span className="transcript-role-label">
              {msg.role === 'ai' ? '🎙 Sarah' : '👤 You'}
            </span>
            <p className="transcript-text">{msg.text}</p>
          </div>
        ))}

        {/* Transcribing indicator */}
        {isTranscribing && (
          <div className="transcript-message transcript-user transcript-typing">
            <span className="transcript-role-label">👤 You</span>
            <div className="typing-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
