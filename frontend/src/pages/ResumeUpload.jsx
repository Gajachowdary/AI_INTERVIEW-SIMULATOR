import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
    }
  }, [navigate]);

  const [targetRole, setTargetRole] = useState(() => {
    return localStorage.getItem('targetRole') || '';
  });

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }
    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('email', localStorage.getItem('email'));
    if (targetRole) {
      formData.append('target_role', targetRole);
      localStorage.setItem('targetRole', targetRole);
    }

    try {
      await axios.post(`${API_BASE}/interview/upload-resume`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/interview');
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center" style={{ minHeight: '75vh', padding: '1rem' }}>
      <div className="card text-center w-full animate-fade-in" style={{ 
        maxWidth: '550px',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-lg)',
        backdropFilter: 'blur(12px)',
        borderRadius: '16px',
        padding: '2.5rem 2rem'
      }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span style={{ 
            background: 'var(--accent-glow)', 
            color: 'var(--accent-primary)', 
            padding: '0.4rem 1rem', 
            borderRadius: '20px', 
            fontSize: '0.75rem', 
            fontWeight: 'bold', 
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            display: 'inline-block',
            border: '1px solid var(--border-subtle)',
          }}>
            Stage 1: Profile Alignment
          </span>
        </div>

        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-heading)' }}>
          Upload Your Resume
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
          Our advanced Gemini model analyzes your skills, projects, and target role to tailor extremely relevant interview questions.
        </p>
        
        <div style={{ margin: '0 0 1.5rem 0', textAlign: 'left' }}>
          <label htmlFor="target-role-input" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>
            Target Interview Role / Position
          </label>
          <input 
            id="target-role-input"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Full Stack Engineer, Product Manager, Data Scientist"
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              background: 'var(--input-bg)',
              border: '1px solid var(--input-border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontSize: '0.925rem',
              outline: 'none',
              transition: 'all 0.2s ease',
            }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--accent-primary)'; e.target.style.boxShadow = '0 0 0 3px var(--input-focus-ring)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--input-border)'; e.target.style.boxShadow = 'none'; }}
          />
        </div>
        
        {error && (
          <div style={{ 
            color: 'var(--error)', 
            background: 'var(--error-bg)', 
            border: '1px solid var(--error-border)', 
            padding: '0.75rem 1rem', 
            borderRadius: '8px', 
            fontSize: '0.875rem',
            marginBottom: '1.5rem',
            textAlign: 'left'
          }}>
            ⚠️ {error}
          </div>
        )}
        
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          style={{ 
            border: `2px dashed ${dragActive ? 'var(--accent-primary)' : 'var(--border-color)'}`, 
            padding: '2.5rem 1.5rem', 
            borderRadius: '12px',
            background: dragActive ? 'var(--accent-glow)' : 'var(--bg-secondary)',
            boxShadow: dragActive ? 'var(--shadow-glow)' : 'var(--shadow-sm)',
            transition: 'all 0.3s ease',
            position: 'relative',
            cursor: 'pointer',
            marginBottom: '2rem'
          }}
        >
          <input 
            id="resume-file-input"
            aria-label="Upload Resume File"
            type="file" 
            accept=".pdf,.docx,.txt" 
            onChange={handleFileChange}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              opacity: 0,
              cursor: 'pointer'
            }}
          />
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'var(--accent-glow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-primary)',
              fontSize: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: '0.5rem'
            }}>
              {file ? '📄' : '📤'}
            </div>

            {file ? (
              <>
                <p style={{ color: 'var(--text-heading)', fontWeight: 'bold', fontSize: '0.95rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%', whiteSpace: 'nowrap' }}>
                  {file.name}
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0 }}>
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze
                </p>
              </>
            ) : (
              <>
                <p style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '0.95rem', margin: 0 }}>
                  Drag & drop your file here, or <span style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>browse</span>
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0 }}>
                  Supports PDF, DOCX, or TXT format (Max 5MB)
                </p>
              </>
            )}
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className="btn btn-outline" 
            style={{ flex: 1, padding: '0.8rem' }}
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </button>
          
          <button 
            className="btn btn-primary" 
            style={{ 
              flex: 2, 
              padding: '0.8rem', 
              background: 'var(--accent-gradient)',
            }}
            onClick={handleUpload}
            disabled={loading || !file}
          >
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <div style={{ width: '18px', height: '18px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <span>Analyzing Profile...</span>
              </div>
            ) : (
              'Upload & Start Interview 🚀'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
