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
      setError(err.response?.data?.detail || 'An error occurred');
    }
  };

  return (
    <div className="flex justify-center items-center" style={{ minHeight: '60vh' }}>
      <div className="card w-full animate-fade-in" style={{ maxWidth: '420px', borderRadius: '16px' }}>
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
                <label>Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Target Role</label>
                <input type="text" name="target_role" value={formData.target_role} onChange={handleChange} required placeholder="e.g. Software Engineer" />
              </div>
            </>
          )}
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required />
          </div>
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
