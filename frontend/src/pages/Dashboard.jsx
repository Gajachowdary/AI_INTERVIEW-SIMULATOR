import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedReportId, setExpandedReportId] = useState(null);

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
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch Profile details
        const profileRes = await axios.get(`${API_BASE}/interview/profile?email=${encodeURIComponent(email)}`);
        setProfile(profileRes.data);
        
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

  const renderSVGChart = () => {
    if (!reports || reports.length < 2) {
      return (
        <div style={{
          height: '180px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px dashed var(--border-color)',
          borderRadius: '12px',
          background: 'rgba(22, 27, 34, 0.3)',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          padding: '1.5rem',
          textAlign: 'center',
          gap: '0.5rem',
          boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.2)'
        }}>
          <span style={{ fontSize: '1.5rem' }}>📈</span>
          <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>Performance Trend Locked</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Complete at least 2 interview sessions to visualize your score trajectory.</span>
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
    
    return (
      <div style={{
        background: 'linear-gradient(135deg, rgba(22, 27, 34, 0.4) 0%, rgba(22, 27, 34, 0.8) 100%)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '1.25rem',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)',
        marginBottom: '1.5rem',
        transition: 'all 0.3s ease'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h4 style={{ margin: 0, fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--accent-primary)', letterSpacing: '0.08em', fontWeight: 'bold' }}>
            📈 Score Progression Trend
          </h4>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Overall score progression</span>
        </div>
        
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.25"/>
                <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.0"/>
              </linearGradient>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--accent-primary)"/>
                <stop offset="100%" stopColor="#8b5cf6"/>
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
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
                    stroke="rgba(255, 255, 255, 0.05)" 
                    strokeWidth="1"
                    strokeDasharray={score % 10 === 0 ? "0" : "4 4"}
                  />
                  <text 
                    x={paddingX - 10} 
                    y={y + 3} 
                    fill="var(--text-secondary)" 
                    fontSize="9" 
                    textAnchor="end"
                    fontFamily="monospace"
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
                strokeWidth="3.5" 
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
                    fill="#fff" 
                    stroke="var(--accent-primary)" 
                    strokeWidth="3" 
                    style={{ transition: 'all 0.2s ease' }}
                  />
                  <text 
                    x={x} 
                    y={y - 12} 
                    fill="#fff" 
                    fontSize="10" 
                    fontWeight="bold" 
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    {report.overall_score}
                  </text>
                  <text 
                    x={x} 
                    y={height - paddingY + 16} 
                    fill="var(--text-secondary)" 
                    fontSize="8" 
                    textAnchor="middle"
                    fontFamily="monospace"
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
          <div style={{ width: '45px', height: '45px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span style={{ color: 'var(--accent-primary)', fontSize: '1.2rem', fontWeight: '500' }}>Loading your Executive Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-col gap-4" style={{ paddingBottom: '3rem' }}>
      {error && (
        <div className="card" style={{ borderLeft: '4px solid var(--error)', background: 'rgba(248, 81, 73, 0.05)', color: 'var(--error)' }}>
          {error}
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-3 gap-4" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Left Column: Student Details Card */}
        <div className="flex-col gap-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* User Profile Card */}
          <div className="card text-center hover-glow-accent" style={{ 
            background: 'linear-gradient(135deg, rgba(88, 166, 255, 0.06) 0%, rgba(139, 92, 246, 0.06) 100%)', 
            border: '1px solid rgba(88, 166, 255, 0.15)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35), 0 0 15px rgba(88, 166, 255, 0.05)',
            backdropFilter: 'blur(16px)',
            borderRadius: '16px',
            transition: 'all 0.3s ease'
          }}>
            <div style={{
              width: '85px',
              height: '85px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-primary) 0%, #8b5cf6 100%)',
              color: '#fff',
              fontSize: '2.2rem',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.2rem auto',
              boxShadow: '0 8px 24px rgba(88, 166, 255, 0.25)',
              border: '2px solid rgba(255, 255, 255, 0.1)'
            }}>
              {profile?.name ? profile.name.charAt(0).toUpperCase() : 'S'}
            </div>
            
            <h2 className="mb-1" style={{ fontSize: '1.6rem', fontWeight: '800', margin: '0 0 0.25rem 0' }}>{profile?.name}</h2>
            <p className="mb-2" style={{ color: 'var(--accent-primary)', fontWeight: '600', fontSize: '0.95rem', margin: '0 0 0.5rem 0' }}>{profile?.target_role}</p>
            <p className="mb-4" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 1.5rem 0', fontFamily: 'monospace' }}>{profile?.email}</p>
            
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', textAlign: 'left' }}>
              <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 'bold' }}>
                📄 Active Resume & Summary
              </h4>
              <p style={{ fontSize: '0.875rem', lineHeight: '1.5', color: 'var(--text-primary)', background: 'rgba(0,0,0,0.15)', padding: '0.8rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.03)' }}>
                {profile?.skills || "No resume uploaded yet. Complete your profile by uploading a resume below."}
              </p>
            </div>
          </div>
          
          {/* Quick Actions & Configurator Card */}
          <div className="card hover-glow animate-fade-in" style={{ 
            border: '1px solid rgba(139, 92, 246, 0.2)',
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(13, 17, 23, 0.9) 100%)',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), 0 0 15px rgba(139, 92, 246, 0.1)',
            backdropFilter: 'blur(16px)',
            transition: 'all 0.3s ease',
            borderRadius: '16px'
          }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: '800', margin: '0 0 0.5rem 0', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ textShadow: '0 0 10px rgba(139, 92, 246, 0.5)' }}>🎯</span> Interview Configurator
            </h3>
            <p className="mb-4" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Custom-tailor your AI mock session. The evaluator and questions will dynamically adjust to your selection.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
              {/* Number of Questions */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.7)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  Number of Questions
                </label>
                <select 
                  value={numQuestions} 
                  onChange={(e) => {
                    setNumQuestions(e.target.value);
                    localStorage.setItem('numQuestions', e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '0.925rem',
                    cursor: 'pointer',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                >
                  <option value="5" style={{ background: '#161b22' }}>5 Questions</option>
                  <option value="7" style={{ background: '#161b22' }}>7 Questions</option>
                  <option value="10" style={{ background: '#161b22' }}>10 Questions (Recommended)</option>
                  <option value="15" style={{ background: '#161b22' }}>15 Questions</option>
                </select>
              </div>
 
              {/* Difficulty Level */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.7)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  Difficulty Level
                </label>
                <select 
                  value={difficulty} 
                  onChange={(e) => {
                    setDifficulty(e.target.value);
                    localStorage.setItem('difficulty', e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '0.925rem',
                    cursor: 'pointer',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                >
                  <option value="Entry Level" style={{ background: '#161b22' }}>Entry Level</option>
                  <option value="Mid Level" style={{ background: '#161b22' }}>Mid Level</option>
                  <option value="Senior Executive" style={{ background: '#161b22' }}>Senior Executive</option>
                </select>
              </div>
 
              {/* Interviewer Tone */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.7)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  AI Interviewer Tone
                </label>
                <select 
                  value={tone} 
                  onChange={(e) => {
                    setTone(e.target.value);
                    localStorage.setItem('tone', e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '0.925rem',
                    cursor: 'pointer',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                >
                  <option value="Supportive & Friendly" style={{ background: '#161b22' }}>Supportive & Friendly 😊</option>
                  <option value="Professional" style={{ background: '#161b22' }}>Professional 💼</option>
                  <option value="Stress Interview" style={{ background: '#161b22' }}>Stress Interview ⚡</option>
                </select>
              </div>
            </div>
 
            <button 
              className="btn btn-primary w-full" 
              onClick={() => {
                localStorage.setItem('numQuestions', numQuestions);
                localStorage.setItem('difficulty', difficulty);
                localStorage.setItem('tone', tone);
                navigate('/upload');
              }}
              style={{ 
                padding: '0.85rem', 
                background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)', 
                border: 'none', 
                borderRadius: '8px', 
                fontWeight: 'bold',
                fontSize: '0.95rem',
                color: '#fff',
                boxShadow: '0 4px 20px rgba(124, 58, 237, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.boxShadow = '0 6px 24px rgba(124, 58, 237, 0.5)';
                e.target.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.boxShadow = '0 4px 20px rgba(124, 58, 237, 0.3)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Start Custom Mock Interview 🚀
            </button>
          </div>
        </div>

        {/* Right Column: Feedback Reports list */}
        <div className="flex-col gap-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Executive Stats Banner */}
          {reports.length > 0 && (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr 1fr', 
              gap: '1rem',
            }}>
              <div className="card animate-fade-in" style={{ 
                padding: '1.25rem', 
                textAlign: 'center', 
                background: 'linear-gradient(135deg, rgba(88, 166, 255, 0.04) 0%, rgba(22, 27, 34, 0.6) 100%)',
                border: '1px solid rgba(88, 166, 255, 0.1)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px'
              }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.08em', fontWeight: 'bold' }}>Avg Score</span>
                <h2 style={{ margin: '0.4rem 0 0 0', color: 'var(--accent-primary)', fontSize: '2rem', fontWeight: '800', textShadow: '0 0 10px rgba(88, 166, 255, 0.2)' }}>{averageScore}/10</h2>
              </div>
              <div className="card animate-fade-in" style={{ 
                padding: '1.25rem', 
                textAlign: 'center', 
                background: 'linear-gradient(135deg, rgba(35, 134, 54, 0.04) 0%, rgba(22, 27, 34, 0.6) 100%)',
                border: '1px solid rgba(35, 134, 54, 0.1)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px'
              }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.08em', fontWeight: 'bold' }}>Total Audited</span>
                <h2 style={{ margin: '0.4rem 0 0 0', color: 'var(--success)', fontSize: '2rem', fontWeight: '800', textShadow: '0 0 10px rgba(35, 134, 54, 0.2)' }}>{totalInterviews} Session{totalInterviews !== 1 ? 's' : ''}</h2>
              </div>
              <div className="card animate-fade-in" style={{ 
                padding: '1.25rem', 
                textAlign: 'center', 
                background: 'linear-gradient(135deg, rgba(255, 183, 3, 0.04) 0%, rgba(22, 27, 34, 0.6) 100%)',
                border: '1px solid rgba(255, 183, 3, 0.1)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px'
              }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.08em', fontWeight: 'bold' }}>Last Practice</span>
                <h2 style={{ margin: '0.4rem 0 0 0', color: '#ffb703', fontSize: '1.6rem', fontWeight: '800', lineHeight: '2.4rem', textShadow: '0 0 10px rgba(255, 183, 3, 0.2)' }}>{latestInterview}</h2>
              </div>
            </div>
          )}

          {/* SVG Progression Trend Chart */}
          {renderSVGChart()}

          {/* Main Interview History Card */}
          <div className="card" style={{ border: '1px solid var(--border-color)', minHeight: '450px' }}>
            <div className="flex justify-between items-center mb-3" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800' }}>Completed AI Mock Audits</h2>
              <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.6rem', borderRadius: '10px', color: 'var(--text-secondary)' }}>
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
              <div className="flex-col gap-3" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {reports.map((report) => (
                  <div 
                    key={report._id} 
                    className="card hover-glow-accent" 
                    style={{ 
                      padding: '1.25rem',
                      background: expandedReportId === report._id ? 'rgba(88, 166, 255, 0.05)' : 'rgba(255, 255, 255, 0.01)',
                      borderColor: expandedReportId === report._id ? 'rgba(88, 166, 255, 0.4)' : 'rgba(255, 255, 255, 0.05)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      cursor: 'pointer',
                      borderRadius: '12px',
                      transition: 'all 0.25s ease',
                      boxShadow: expandedReportId === report._id ? '0 8px 32px rgba(88, 166, 255, 0.15)' : 'none'
                    }}
                    onClick={() => toggleExpandReport(report._id)}
                  >
                    <div className="flex justify-between items-center" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '700', color: '#fff' }}>
                          Mock Audit: {report.target_role}
                        </h3>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '0.2rem' }}>
                          📅 {new Date(report.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} at {new Date(report.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-3" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                          padding: '0.3rem 0.8rem',
                          borderRadius: '15px',
                          fontWeight: 'bold',
                          fontSize: '0.95rem',
                          background: report.overall_score >= 8 ? 'rgba(35, 134, 54, 0.12)' : report.overall_score >= 5 ? 'rgba(210, 153, 34, 0.12)' : 'rgba(248, 81, 73, 0.12)',
                          color: report.overall_score >= 8 ? 'var(--success)' : report.overall_score >= 5 ? 'var(--warning)' : 'var(--error)',
                          border: `1px solid ${report.overall_score >= 8 ? 'rgba(35, 134, 54, 0.2)' : report.overall_score >= 5 ? 'rgba(210, 153, 34, 0.2)' : 'rgba(248, 81, 73, 0.2)'}`
                        }}>
                          Score: {report.overall_score}/10
                        </div>
                        <button 
                          className="btn btn-outline" 
                          style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/report?id=${report._id}`);
                          }}
                        >
                          Feedback Form ↗
                        </button>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          {expandedReportId === report._id ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>

                    {/* Expandible Feedback Panel */}
                    {expandedReportId === report._id && (
                      <div 
                        style={{ 
                          marginTop: '1.25rem',
                          paddingTop: '1.25rem',
                          borderTop: '1px solid var(--border-color)',
                          cursor: 'default'
                        }}
                        onClick={(e) => e.stopPropagation()} // Prevent closing accordion when clicking inside content
                      >
                        {/* Session-Specific Active Resume Details */}
                        <div style={{
                          padding: '0.8rem 1rem',
                          background: 'rgba(88, 166, 255, 0.02)',
                          border: '1px solid rgba(88, 166, 255, 0.1)',
                          borderRadius: '6px',
                          marginBottom: '1.25rem',
                          fontSize: '0.85rem'
                        }}>
                          <strong style={{ color: 'var(--accent-primary)', display: 'block', marginBottom: '0.2rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            📄 Evaluated Resume Skills Summary:
                          </strong>
                          <span style={{ color: 'var(--text-primary)', lineHeight: '1.4' }}>
                            {report.skills || 'No skills summary captured for this session.'}
                          </span>
                        </div>

                        {/* Questions preview list */}
                        <h4 style={{ marginBottom: '0.8rem', color: 'var(--accent-primary)', fontSize: '0.95rem', fontWeight: 'bold' }}>
                          Performance Overview ({report.score_data.length} Questions Asked)
                        </h4>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                          {report.score_data.map((questionData, idx) => (
                            <div key={idx} style={{ 
                              padding: '0.75rem 1rem', 
                              background: 'rgba(255, 255, 255, 0.01)', 
                              borderRadius: '6px', 
                              border: '1px solid rgba(255, 255, 255, 0.03)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '1rem',
                              fontSize: '0.85rem'
                            }}>
                              <span style={{ color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', flex: 1 }}>
                                <strong>Q{idx + 1}:</strong> {questionData.question}
                              </span>
                              <span style={{ 
                                fontWeight: 'bold', 
                                color: questionData.score >= 8 ? 'var(--success)' : questionData.score >= 5 ? 'var(--warning)' : 'var(--error)' 
                              }}>
                                {questionData.score}/10
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Actions for full details */}
                        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                          <button 
                            className="btn btn-outline" 
                            onClick={() => toggleExpandReport(null)}
                            style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                          >
                            Close Preview
                          </button>
                          <button 
                            className="btn btn-primary" 
                            onClick={() => navigate(`/report?id=${report._id}`)}
                            style={{ 
                              background: 'linear-gradient(135deg, var(--accent-primary) 0%, #7c3aed 100%)', 
                              padding: '0.4rem 1.2rem', 
                              fontSize: '0.85rem',
                              border: 'none',
                              fontWeight: 'bold',
                              borderRadius: '6px'
                            }}
                          >
                            Open Executive Feedback Form ↗
                          </button>
                        </div>

                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .hover-glow {
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .hover-glow:hover {
          transform: translateY(-4px) scale(1.005);
          box-shadow: 0 12px 40px rgba(0,0,0,0.4), 0 0 20px rgba(139, 92, 246, 0.25) !important;
          border-color: rgba(139, 92, 246, 0.45) !important;
        }
        .hover-glow-accent {
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .hover-glow-accent:hover {
          transform: translateY(-4px) scale(1.005);
          box-shadow: 0 12px 40px rgba(0,0,0,0.4), 0 0 20px rgba(88, 166, 255, 0.25) !important;
          border-color: rgba(88, 166, 255, 0.45) !important;
        }
      `}} />
    </div>
  );
}
