import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import ResumeFoundModal from '../components/ResumeFoundModal';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [profile, setProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedReportId, setExpandedReportId] = useState(null);
  const [showResumeModal, setShowResumeModal] = useState(false);

  const [numQuestions, setNumQuestions] = useState(() => {
    return localStorage.getItem('numQuestions') || '5';
  });
  const [difficulty, setDifficulty] = useState(() => {
    return localStorage.getItem('difficulty') || 'Mid';
  });
  const [tone, setTone] = useState(() => {
    return localStorage.getItem('tone') || 'Professional';
  });

  useEffect(() => {
    const email = localStorage.getItem('email');
    if (!localStorage.getItem('token') || !email) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch Profile details
        const profileRes = await axios.get(`${API_BASE}/interview/profile?email=${encodeURIComponent(email)}`);
        setProfile(profileRes.data);

        // Persist user name for navbar
        if (profileRes.data?.name) {
          localStorage.setItem('userName', profileRes.data.name);
        }
        
        // Fetch past reports
        const reportsRes = await axios.get(`${API_BASE}/interview/get-reports?email=${encodeURIComponent(email)}`);
        setReports(reportsRes.data);
      } catch (err) {
        console.error(err);
        setError('Failed to retrieve dashboard data. Make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const toggleExpandReport = (id) => {
    if (expandedReportId === id) {
      setExpandedReportId(null);
    } else {
      setExpandedReportId(id);
    }
  };

  // Executive summary statistics
  const totalInterviews = reports.length;
  const averageScore = totalInterviews > 0
    ? Math.round(reports.reduce((acc, curr) => acc + (curr.overall_score || 0), 0) / totalInterviews * 10) / 10
    : 0;
  const latestInterview = reports.length > 0 ? new Date(reports[0].timestamp).toLocaleDateString() : 'N/A';

  // Score badge color helper
  const getScoreColor = (score) => {
    if (score >= 8) return { color: 'var(--success)', bg: 'var(--success-bg)', border: 'var(--success-border)' };
    if (score >= 5) return { color: 'var(--warning)', bg: 'var(--warning-bg)', border: 'var(--warning-border)' };
    return { color: 'var(--error)', bg: 'var(--error-bg)', border: 'var(--error-border)' };
  };

  const renderSVGChart = () => {
    if (!reports || reports.length < 2) {
      return (
        <div style={{
          height: '180px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          border: `1px dashed var(--border-color)`,
          borderRadius: '14px',
          background: 'var(--card-bg)',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          padding: '1.5rem',
          textAlign: 'center',
          gap: '0.5rem',
          boxShadow: 'var(--shadow-sm)',
          transition: 'all 0.35s ease'
        }}>
          <span style={{ fontSize: '1.5rem' }}>📈</span>
          <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Performance Trend Locked</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Complete at least 2 interview sessions to visualize your score trajectory.</span>
        </div>
      );
    }

    // Sort reports from oldest to newest for the trend line
    const chronologicalReports = [...reports].reverse();
    
    const width = 600;
    const height = 180;
    const paddingX = 40;
    const paddingY = 25;
    
    const chartWidth = width - paddingX * 2;
    const chartHeight = height - paddingY * 2;
    
    const getX = (index) => {
      if (chronologicalReports.length <= 1) return paddingX + chartWidth / 2;
      return paddingX + (index / (chronologicalReports.length - 1)) * chartWidth;
    };
    
    const getY = (score) => {
      return height - paddingY - (score / 10) * chartHeight;
    };
    
    // Generate path data
    let pathD = '';
    let areaD = '';
    
    chronologicalReports.forEach((report, index) => {
      const x = getX(index);
      const y = getY(report.overall_score || 0);
      if (index === 0) {
        pathD += `M ${x} ${y} `;
        areaD += `M ${x} ${height - paddingY} L ${x} ${y} `;
      } else {
        pathD += `L ${x} ${y} `;
        areaD += `L ${x} ${y} `;
      }
    });
    
    if (chronologicalReports.length > 0) {
      areaD += `L ${getX(chronologicalReports.length - 1)} ${height - paddingY} Z`;
    }

    const dotFillColor = theme === 'dark' ? '#fff' : 'var(--card-bg)';
    const labelColor = theme === 'dark' ? '#fff' : 'var(--text-heading)';
    
    return (
      <div className="card" style={{
        padding: '1.25rem',
        marginBottom: '1.5rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h4 style={{ margin: 0, fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--accent-primary)', letterSpacing: '0.08em', fontWeight: '700' }}>
            📈 Score Progression Trend
          </h4>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Overall score progression</span>
        </div>
        
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.2"/>
                <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.0"/>
              </linearGradient>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--accent-primary)"/>
                <stop offset="100%" stopColor="var(--accent-secondary)"/>
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            
            {/* Gridlines */}
            {[0, 2, 4, 6, 8, 10].map((score) => {
              const y = getY(score);
              return (
                <g key={score}>
                  <line 
                    x1={paddingX} 
                    y1={y} 
                    x2={width - paddingX} 
                    y2={y} 
                    stroke="var(--chart-grid)" 
                    strokeWidth="1"
                    strokeDasharray={score % 10 === 0 ? "0" : "4 4"}
                  />
                  <text 
                    x={paddingX - 10} 
                    y={y + 3} 
                    fill="var(--chart-label)" 
                    fontSize="9" 
                    textAnchor="end"
                    fontFamily="'Inter', monospace"
                  >
                    {score}
                  </text>
                </g>
              );
            })}
            
            {/* Area Path */}
            {chronologicalReports.length > 0 && (
              <path d={areaD} fill="url(#chartGradient)" />
            )}
            
            {/* Trend Line Path */}
            {chronologicalReports.length > 0 && (
              <path 
                d={pathD} 
                fill="none" 
                stroke="url(#lineGradient)" 
                strokeWidth="3" 
                filter="url(#glow)" 
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            
            {/* Data Dots and Value Labels */}
            {chronologicalReports.map((report, index) => {
              const x = getX(index);
              const y = getY(report.overall_score || 0);
              return (
                <g key={report._id || index} style={{ cursor: 'pointer' }}>
                  <circle 
                    cx={x} 
                    cy={y} 
                    r="5" 
                    fill={dotFillColor}
                    stroke="var(--accent-primary)" 
                    strokeWidth="2.5" 
                    style={{ transition: 'all 0.2s ease' }}
                  />
                  <text 
                    x={x} 
                    y={y - 12} 
                    fill={labelColor}
                    fontSize="10" 
                    fontWeight="bold" 
                    textAnchor="middle"
                    fontFamily="'Inter', monospace"
                  >
                    {report.overall_score}
                  </text>
                  <text 
                    x={x} 
                    y={height - paddingY + 16} 
                    fill="var(--text-tertiary)" 
                    fontSize="8" 
                    textAnchor="middle"
                    fontFamily="'Inter', monospace"
                  >
                    #{chronologicalReports.length - index}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center" style={{ minHeight: '60vh' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '44px',
            height: '44px',
            border: '3px solid var(--accent-primary)',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite'
          }}></div>
          <span style={{ color: 'var(--accent-primary)', fontSize: '1.1rem', fontWeight: '600' }}>Loading your Dashboard…</span>
        </div>
      </div>
    );
  }

  /* ── Inline select style helper ── */
  const selectStyle = {
    width: '100%',
    padding: '0.7rem 1rem',
    background: 'var(--input-bg)',
    border: '1px solid var(--input-border)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    outline: 'none',
    transition: 'all 0.2s ease',
    fontFamily: 'var(--font-main)',
  };

  const selectFocus = (e) => { e.target.style.borderColor = 'var(--accent-primary)'; e.target.style.boxShadow = '0 0 0 3px var(--input-focus-ring)'; };
  const selectBlur = (e) => { e.target.style.borderColor = 'var(--input-border)'; e.target.style.boxShadow = 'none'; };

  return (
    <div className="flex-col gap-4" style={{ paddingBottom: '3rem' }}>
      {error && (
        <div className="card" style={{ borderLeft: '4px solid var(--error)', background: 'var(--error-bg)', color: 'var(--error)' }}>
          {error}
        </div>
      )}

      {/* Main Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* ═══════════════════════════════════════════
            Left Column: Student Details & Configurator
            ═══════════════════════════════════════════ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* ── User Profile Card ── */}
          <div className="card text-center hover-glow-accent animate-fade-in" style={{ 
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
          }}>
            {/* Avatar */}
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--accent-gradient)',
              color: '#fff',
              fontSize: '2rem',
              fontWeight: '800',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.2rem auto',
              boxShadow: '0 6px 20px var(--accent-glow-strong)',
              border: '3px solid var(--card-bg)',
              outline: '2px solid var(--accent-primary)',
            }}>
              {profile?.name ? profile.name.charAt(0).toUpperCase() : 'S'}
            </div>
            
            <h2 className="mb-1" style={{ fontSize: '1.5rem', fontWeight: '800', margin: '0 0 0.25rem 0' }}>{profile?.name}</h2>
            <p style={{ color: 'var(--accent-primary)', fontWeight: '600', fontSize: '0.9rem', margin: '0 0 0.4rem 0' }}>{profile?.target_role}</p>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.82rem', margin: '0 0 0.8rem 0', fontFamily: "'Inter', monospace" }}>{profile?.email}</p>
            
            {profile?.resume_score && (
              <div 
                onClick={() => navigate('/profile')}
                style={{
                  margin: '0 0 1.25rem 0',
                  padding: '0.45rem 0.85rem',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; e.currentTarget.style.boxShadow = '0 0 10px var(--accent-glow)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <span style={{ fontSize: '1.1rem' }}>🎯</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>AI Resume Score:</span>
                <strong style={{ 
                  color: profile.resume_score >= 80 ? 'var(--success)' : (profile.resume_score >= 60 ? 'var(--warning)' : 'var(--error)'),
                  fontWeight: '800'
                }}>
                  {profile.resume_score}/100
                </strong>
              </div>
            )}
            
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', textAlign: 'left' }}>
              <h4 style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: '700' }}>
                📄 Active Resume & Summary
              </h4>
              <p style={{
                fontSize: '0.85rem',
                lineHeight: '1.6',
                color: 'var(--text-primary)',
                background: 'var(--bg-secondary)',
                padding: '0.8rem',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
              }}>
                {profile?.skills || "No resume uploaded yet. Complete your profile by uploading a resume below."}
              </p>
            </div>
          </div>
          
          {/* ── Interview Configurator Card ── */}
          <div className="card hover-glow animate-fade-in" style={{ 
            border: '1px solid var(--border-color)',
            background: 'var(--card-bg)',
            borderRadius: '16px',
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 0.4rem 0', color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              🎯 Interview Configurator
            </h3>
            <p className="mb-4" style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Custom-tailor your AI mock session. The evaluator and questions will dynamically adjust to your selection.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
              {/* Number of Questions */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: '700', marginBottom: '0.4rem' }}>
                  Number of Questions
                </label>
                <select 
                  value={numQuestions} 
                  onChange={(e) => {
                    setNumQuestions(e.target.value);
                    localStorage.setItem('numQuestions', e.target.value);
                  }}
                  style={selectStyle}
                  onFocus={selectFocus}
                  onBlur={selectBlur}
                >
                  <option value="5" style={{ background: 'var(--select-option-bg)' }}>5 Questions</option>
                  <option value="7" style={{ background: 'var(--select-option-bg)' }}>7 Questions</option>
                  <option value="10" style={{ background: 'var(--select-option-bg)' }}>10 Questions (Recommended)</option>
                  <option value="15" style={{ background: 'var(--select-option-bg)' }}>15 Questions</option>
                </select>
              </div>
 
              {/* Difficulty Level */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: '700', marginBottom: '0.4rem' }}>
                  Difficulty Level
                </label>
                <select 
                  value={difficulty} 
                  onChange={(e) => {
                    setDifficulty(e.target.value);
                    localStorage.setItem('difficulty', e.target.value);
                  }}
                  style={selectStyle}
                  onFocus={selectFocus}
                  onBlur={selectBlur}
                >
                  <option value="Entry Level" style={{ background: 'var(--select-option-bg)' }}>Entry Level</option>
                  <option value="Mid Level" style={{ background: 'var(--select-option-bg)' }}>Mid Level</option>
                  <option value="Senior Executive" style={{ background: 'var(--select-option-bg)' }}>Senior Executive</option>
                </select>
              </div>
 
              {/* Interviewer Tone */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: '700', marginBottom: '0.4rem' }}>
                  AI Interviewer Tone
                </label>
                <select 
                  value={tone} 
                  onChange={(e) => {
                    setTone(e.target.value);
                    localStorage.setItem('tone', e.target.value);
                  }}
                  style={selectStyle}
                  onFocus={selectFocus}
                  onBlur={selectBlur}
                >
                  <option value="Supportive & Friendly" style={{ background: 'var(--select-option-bg)' }}>Supportive & Friendly 😊</option>
                  <option value="Professional" style={{ background: 'var(--select-option-bg)' }}>Professional 💼</option>
                  <option value="Stress Interview" style={{ background: 'var(--select-option-bg)' }}>Stress Interview ⚡</option>
                </select>
              </div>
            </div>
 
            <button 
              className="btn btn-primary w-full" 
              onClick={() => {
                localStorage.setItem('numQuestions', numQuestions);
                localStorage.setItem('difficulty', difficulty);
                localStorage.setItem('tone', tone);
                if (profile && (profile.skills && profile.skills !== "None parsed yet" && profile.resume_score)) {
                  setShowResumeModal(true);
                } else {
                  navigate('/upload');
                }
              }}
              style={{ 
                padding: '0.85rem', 
                background: 'var(--accent-gradient)', 
                border: 'none', 
                borderRadius: '10px', 
                fontWeight: '700',
                fontSize: '0.95rem',
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                width: '100%',
              }}
              onMouseEnter={(e) => {
                e.target.style.boxShadow = '0 6px 24px var(--accent-glow-strong)';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.boxShadow = 'none';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Start Custom Mock Interview 🚀
            </button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            Right Column: Stats, Chart & Report History
            ═══════════════════════════════════════════ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* ── Executive Stats Banner ── */}
          {reports.length > 0 && (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr 1fr', 
              gap: '1rem',
            }}>
              {/* Avg Score */}
              <div className="card animate-fade-in" style={{ 
                padding: '1.25rem', 
                textAlign: 'center', 
                borderRadius: '14px',
              }}>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.08em', fontWeight: '700' }}>Avg Score</span>
                <h2 style={{ margin: '0.4rem 0 0 0', color: 'var(--accent-primary)', fontSize: '1.9rem', fontWeight: '800' }}>{averageScore}/10</h2>
              </div>

              {/* Total Sessions */}
              <div className="card animate-fade-in" style={{ 
                padding: '1.25rem', 
                textAlign: 'center', 
                borderRadius: '14px',
              }}>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.08em', fontWeight: '700' }}>Total Audited</span>
                <h2 style={{ margin: '0.4rem 0 0 0', color: 'var(--success)', fontSize: '1.9rem', fontWeight: '800' }}>{totalInterviews} Session{totalInterviews !== 1 ? 's' : ''}</h2>
              </div>

              {/* Last Practice */}
              <div className="card animate-fade-in" style={{ 
                padding: '1.25rem', 
                textAlign: 'center', 
                borderRadius: '14px',
              }}>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.08em', fontWeight: '700' }}>Last Practice</span>
                <h2 style={{ margin: '0.4rem 0 0 0', color: 'var(--warning)', fontSize: '1.5rem', fontWeight: '800', lineHeight: '2.3rem' }}>{latestInterview}</h2>
              </div>
            </div>
          )}

          {/* ── SVG Progression Trend Chart ── */}
          {renderSVGChart()}

          {/* ── Interview History ── */}
          <div className="card" style={{ borderRadius: '14px', minHeight: '400px' }}>
            <div style={{
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '0.75rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem',
            }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800' }}>Completed AI Mock Audits</h2>
              <span style={{
                fontSize: '0.75rem',
                background: 'var(--bg-secondary)',
                padding: '0.25rem 0.7rem',
                borderRadius: '20px',
                color: 'var(--text-tertiary)',
                fontWeight: '500',
                border: '1px solid var(--border-subtle)',
              }}>
                Sorted by most recent
              </span>
            </div>
            
            {reports.length === 0 ? (
              <div className="text-center" style={{ padding: '4rem 1rem' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                  No completed interviews found. Practice makes perfect! Start your first AI mock session to receive feedback.
                </p>
                <button className="btn btn-primary" onClick={() => navigate('/upload')}>
                  Launch First Mock Interview
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {reports.map((report) => {
                  const scoreStyle = getScoreColor(report.overall_score);
                  const isExpanded = expandedReportId === report._id;

                  return (
                    <div 
                      key={report._id} 
                      className="hover-glow-accent" 
                      style={{ 
                        padding: '1.15rem 1.25rem',
                        background: isExpanded ? 'var(--accent-glow)' : 'var(--bg-secondary)',
                        borderColor: isExpanded ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        cursor: 'pointer',
                        borderRadius: '12px',
                        transition: 'all 0.25s ease',
                        boxShadow: isExpanded ? 'var(--shadow-md)' : 'none',
                      }}
                      onClick={() => toggleExpandReport(report._id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            Mock Audit: {report.target_role}
                            {report.status === 'TERMINATED' && (
                              <span style={{ 
                                fontSize: '0.65rem', color: 'var(--danger-color, #ef4444)', 
                                border: '1px solid var(--danger-color, #ef4444)', padding: '0.15rem 0.4rem', 
                                borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' 
                              }}>
                                Terminated
                              </span>
                            )}
                          </h3>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'block', marginTop: '0.15rem' }}>
                            📅 {new Date(report.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} at {new Date(report.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{
                            padding: '0.25rem 0.7rem',
                            borderRadius: '20px',
                            fontWeight: '700',
                            fontSize: '0.88rem',
                            background: scoreStyle.bg,
                            color: scoreStyle.color,
                            border: `1px solid ${scoreStyle.border}`,
                          }}>
                            {report.status === 'TERMINATED' ? 'Partial Score' : 'Score'}: {report.overall_score ?? 'N/A'}/10
                          </div>
                          <button 
                            className="btn btn-outline" 
                            style={{ fontSize: '0.72rem', padding: '0.3rem 0.65rem', borderRadius: '6px' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/report?id=${report._id}`);
                            }}
                          >
                            Feedback ↗
                          </button>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', transition: 'transform 0.2s ease', display: 'inline-block', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>
                            ▼
                          </span>
                        </div>
                      </div>

                      {/* Expandable Feedback Panel */}
                      {isExpanded && (
                        <div 
                          style={{ 
                            marginTop: '1.25rem',
                            paddingTop: '1.25rem',
                            borderTop: '1px solid var(--border-color)',
                            cursor: 'default',
                            animation: 'fadeIn 0.3s ease-out',
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Session Resume Details */}
                          <div style={{
                            padding: '0.8rem 1rem',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '8px',
                            marginBottom: '1.25rem',
                            fontSize: '0.85rem',
                          }}>
                            <strong style={{ color: 'var(--accent-primary)', display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                              📄 Evaluated Resume Skills Summary:
                            </strong>
                            <span style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>
                              {report.skills || 'No skills summary captured for this session.'}
                            </span>
                          </div>

                          {/* Questions preview list */}
                          <h4 style={{ marginBottom: '0.8rem', color: 'var(--accent-primary)', fontSize: '0.9rem', fontWeight: '700' }}>
                            Performance Overview ({report.score_data.length} Questions Asked)
                          </h4>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {report.score_data.map((questionData, idx) => {
                              const qScoreStyle = getScoreColor(questionData.score);
                              return (
                                <div key={idx} style={{ 
                                  padding: '0.65rem 0.85rem', 
                                  background: 'var(--card-bg)', 
                                  borderRadius: '8px', 
                                  border: '1px solid var(--border-subtle)',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '1rem',
                                  fontSize: '0.83rem',
                                }}>
                                  <span style={{ color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', flex: 1 }}>
                                    <strong>Q{idx + 1}:</strong> {questionData.question}
                                  </span>
                                  <span style={{ fontWeight: '700', color: qScoreStyle.color, flexShrink: 0 }}>
                                    {questionData.score}/10
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Actions */}
                          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                            <button 
                              className="btn btn-outline" 
                              onClick={() => toggleExpandReport(null)}
                              style={{ padding: '0.4rem 1rem', fontSize: '0.82rem' }}
                            >
                              Close Preview
                            </button>
                            <button 
                              className="btn btn-primary" 
                              onClick={() => navigate(`/report?id=${report._id}`)}
                              style={{ 
                                background: 'var(--accent-gradient)', 
                                padding: '0.4rem 1.2rem', 
                                fontSize: '0.82rem',
                                border: 'none',
                                fontWeight: '700',
                                borderRadius: '8px',
                                color: '#fff',
                              }}
                            >
                              Open Executive Feedback Form ↗
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {showResumeModal && (
        <ResumeFoundModal 
          profile={profile} 
          onClose={() => setShowResumeModal(false)}
          onContinue={() => navigate('/interview')}
        />
      )}
    </div>
  );
}
