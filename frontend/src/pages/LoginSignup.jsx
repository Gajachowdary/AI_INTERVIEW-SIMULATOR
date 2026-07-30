import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function LoginSignup() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', target_role: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/');
    }
  }, [navigate]);

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Block signup if password is not strong enough
    if (!isLogin) {
      const { score } = getPasswordStrength(formData.password);
      if (score < 4) {
        setError('Please create a stronger password that meets all requirements.');
        return;
      }
    }

    try {
      if (isLogin) {
        const res = await axios.post(`${API_BASE}/auth/login`, {
          email: formData.email,
          password: formData.password
        });
        localStorage.setItem('token', res.data.access_token);
        localStorage.setItem('email', formData.email);
        // Store userName for navbar display
        if (res.data.name) {
          localStorage.setItem('userName', res.data.name);
        }
        navigate('/');
      } else {
        await axios.post(`${API_BASE}/auth/signup`, formData);
        setIsLogin(true);
        setError('Signup successful. Please login.');
      }
    } catch (err) {
      if (!err.response) {
        // Network error — backend is not reachable
        setError('Cannot connect to server. Please make sure the backend is running.');
      } else {
        setError(err.response?.data?.detail || 'An error occurred');
      }
    }
  };

  // Password strength checker
  const getPasswordStrength = (password) => {
    const checks = {
      length:    password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number:    /[0-9]/.test(password),
      symbol:    /[^A-Za-z0-9]/.test(password),
    };
    const score = Object.values(checks).filter(Boolean).length;
    const labels = ['', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
    const colors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];
    return { checks, score, label: labels[score], color: colors[score] };
  };

  const { checks, score, label, color } = getPasswordStrength(formData.password);
  const showStrength = !isLogin && formData.password.length > 0;

  const requirementItems = [
    { key: 'length',    text: 'At least 8 characters' },
    { key: 'uppercase', text: 'One uppercase letter (A-Z)' },
    { key: 'lowercase', text: 'One lowercase letter (a-z)' },
    { key: 'number',    text: 'One number (0-9)' },
    { key: 'symbol',    text: 'One special character (!@#$...)' },
  ];

  return (
    <div className="flex justify-center items-center" style={{ minHeight: '60vh' }}>
      <div className="card w-full animate-fade-in" style={{ maxWidth: '440px', borderRadius: '16px' }}>
        <h2 className="text-center" style={{ fontSize: '1.5rem', fontWeight: '800' }}>
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        {error && (
          <div style={{ 
            color: error.includes('successful') ? 'var(--success)' : 'var(--error)', 
            background: error.includes('successful') ? 'var(--success-bg)' : 'var(--error-bg)', 
            border: `1px solid ${error.includes('successful') ? 'var(--success-border)' : 'var(--error-border)'}`,
            padding: '0.6rem 0.85rem',
            borderRadius: '8px',
            marginBottom: '1rem', 
            textAlign: 'center',
            fontSize: '0.88rem',
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="flex-col gap-2">
          {!isLogin && (
            <>
              <div className="form-group">
              <label htmlFor="signup-name">Name</label>
                <input id="signup-name" type="text" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="signup-target-role">Target Role</label>
                <input id="signup-target-role" type="text" name="target_role" value={formData.target_role} onChange={handleChange} required placeholder="e.g. Software Engineer" />
              </div>
            </>
          )}
          <div className="form-group">
            <label htmlFor="email-input">Email</label>
            <input id="email-input" type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="password-input">Password</label>
            <input id="password-input" type="password" name="password" value={formData.password} onChange={handleChange} required />
          </div>

          {/* ── Password Strength Meter (signup only) ── */}
          {showStrength && (
            <div style={{ marginTop: '-0.25rem', marginBottom: '0.5rem' }}>

              {/* Strength Bar */}
              <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} style={{
                    flex: 1,
                    height: '5px',
                    borderRadius: '4px',
                    background: i <= score ? color : 'var(--border-color)',
                    transition: 'background 0.3s ease',
                  }} />
                ))}
              </div>

              {/* Strength Label */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px',
              }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Password strength:</span>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  color: color,
                  transition: 'color 0.3s ease',
                }}>{label}</span>
              </div>

              {/* Requirements Checklist */}
              <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '0.75rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
              }}>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 4px 0' }}>
                  Requirements
                </p>
                {requirementItems.map(({ key, text }) => (
                  <div key={key} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.82rem',
                    color: checks[key] ? 'var(--success)' : 'var(--text-secondary)',
                    transition: 'color 0.25s ease',
                  }}>
                    <span style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      background: checks[key] ? 'var(--success-bg)' : 'var(--bg-secondary)',
                      border: `1.5px solid ${checks[key] ? 'var(--success)' : 'var(--border-color)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      flexShrink: 0,
                      transition: 'all 0.25s ease',
                    }}>
                      {checks[key] ? '✓' : ''}
                    </span>
                    {text}
                  </div>
                ))}
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full mt-2" style={{ background: 'var(--accent-gradient)', color: '#fff' }}>
            {isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>
        
        <p className="text-center mt-2" style={{ color: 'var(--text-secondary)' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            className="btn-outline" 
            style={{ border: 'none', padding: '0.5rem', cursor: 'pointer', background: 'transparent', color: 'var(--accent-primary)', fontWeight: '600', fontFamily: 'var(--font-main)' }} 
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
