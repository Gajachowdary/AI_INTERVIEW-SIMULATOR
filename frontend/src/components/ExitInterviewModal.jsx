import React from 'react';

export default function ExitInterviewModal({ isOpen, onCancel, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999
    }}>
      <div className="modal-content" style={{
        backgroundColor: 'var(--bg-secondary)',
        padding: '2rem',
        borderRadius: '12px',
        maxWidth: '450px',
        width: '90%',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
        border: '1px solid var(--border-color)',
        textAlign: 'left'
      }}>
        <h2 style={{ margin: '0 0 1rem 0', color: 'var(--text-primary)', fontSize: '1.5rem' }}>
          Exit Interview?
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
          You currently have an interview in progress.
          <br /><br />
          If you exit now, your interview session will be permanently terminated. 
          This action cannot be undone.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button 
            className="btn btn-primary" 
            onClick={onCancel}
            autoFocus
            style={{ minWidth: '150px' }}
          >
            Continue Interview
          </button>
          <button 
            className="btn btn-outline" 
            onClick={onConfirm}
            style={{ minWidth: '150px', color: 'var(--danger-color, #ef4444)', borderColor: 'var(--danger-color, #ef4444)' }}
          >
            Terminate Interview
          </button>
        </div>
      </div>
    </div>
  );
}
