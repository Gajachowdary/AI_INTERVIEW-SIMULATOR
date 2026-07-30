import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ResumeFoundModal({ profile, onClose, onContinue }) {
  const navigate = useNavigate();

  const handleUploadNew = () => {
    navigate('/upload');
  };

  const uploadDate = profile?.resume_uploaded_at 
    ? new Date(profile.resume_uploaded_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Unknown Date';

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div className="card" style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '16px',
        padding: '2.5rem',
        maxWidth: '500px',
        width: '90%',
        boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
        animation: 'slideUp 0.3s ease-out'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📄</div>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-heading)' }}>Resume Found</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', lineHeight: '1.5' }}>
            We found a previously uploaded resume associated with your account. Choose how you would like to continue.
          </p>
        </div>

        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '1.25rem',
          marginBottom: '2rem',
          fontSize: '0.85rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-tertiary)', fontWeight: 'bold' }}>Filename:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{profile?.resume_filename || 'Stored Resume.pdf'}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-tertiary)', fontWeight: 'bold' }}>Uploaded on:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{uploadDate}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-tertiary)', fontWeight: 'bold' }}>Resume Score:</span>
            <strong style={{ color: profile?.resume_score >= 80 ? 'var(--success)' : (profile?.resume_score >= 60 ? 'var(--warning)' : 'var(--error)') }}>
              {profile?.resume_score || 'N/A'}/100
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ color: 'var(--text-tertiary)', fontWeight: 'bold' }}>Target Role:</span>
            <strong style={{ color: 'var(--accent-primary)' }}>{profile?.target_role || 'Not Set'}</strong>
          </div>
          
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
            <span style={{ color: 'var(--text-tertiary)', fontWeight: 'bold', display: 'block', marginBottom: '0.3rem' }}>Extracted Skills Summary:</span>
            <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: '1.4', maxHeight: '60px', overflowY: 'auto' }}>
              {profile?.skills || 'No skills extracted.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <button 
            className="btn btn-primary"
            onClick={onContinue}
            style={{ 
              padding: '0.8rem', 
              background: 'var(--accent-gradient)', 
              border: 'none', 
              fontWeight: '700',
              borderRadius: '8px'
            }}
          >
            Continue with Previous Resume
          </button>
          
          <button 
            className="btn btn-outline"
            onClick={handleUploadNew}
            style={{ 
              padding: '0.8rem', 
              fontWeight: '600',
              borderRadius: '8px'
            }}
          >
            Upload New Resume
          </button>
          
          <button 
            onClick={onClose}
            style={{ 
              background: 'none',
              border: 'none',
              color: 'var(--text-tertiary)',
              cursor: 'pointer',
              padding: '0.5rem',
              fontSize: '0.85rem',
              fontWeight: '600',
              marginTop: '0.2rem'
            }}
            onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'}
            onMouseOut={(e) => e.target.style.color = 'var(--text-tertiary)'}
          >
            Cancel
          </button>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}} />
    </div>
  );
}
