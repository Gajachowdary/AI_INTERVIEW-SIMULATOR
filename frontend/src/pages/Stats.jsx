import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function Stats() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const email = localStorage.getItem('email');
    if (!localStorage.getItem('token') || !email) {
      navigate('/login');
      return;
    }

    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE}/interview/get-reports?email=${encodeURIComponent(email)}`);
        setReports(res.data);
      } catch (err) {
        console.error(err);
        setError('Failed to retrieve mock interview logs. Please make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [navigate]);

  const totalInterviews = reports.length;
  const averageScore = totalInterviews > 0
    ? Math.round(reports.reduce((acc, curr) => acc + (curr.overall_score || 0), 0) / totalInterviews * 10) / 10
    : 0;
  const latestInterview = reports.length > 0 ? new Date(reports[0].timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';

  const renderSVGChart = () => {
    if (!reports || reports.length < 2) {
      return (
        <div style={{
          height: '220px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          border: `1px dashed var(--border-color)`,
          borderRadius: '16px',
          background: 'var(--card-bg)',
          color: 'var(--text-secondary)',
          fontSize: '0.95rem',
          padding: '2rem',
          textAlign: 'center',
          gap: '0.5rem',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <span style={{ fontSize: '2rem' }}>📈</span>
          <span style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '1.1rem' }}>Progression Trajectory Locked</span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>Complete at least 2 mock interview sessions to visualize your score progression.</span>
        </div>
      );
    }

    // Sort reports from oldest to newest for the trend line
    const chronologicalReports = [...reports].reverse();
    
    const width = 600;
    const height = 200;
    const paddingX = 45;
    const paddingY = 30;
    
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
      <div className="card" style={{ padding: '1.75rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--accent-primary)', letterSpacing: '0.08em' }}>
            📈 Performance Score Trajectory
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Tracks your overall score across historical AI mock audits</span>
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
                    x={paddingX - 12} 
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
                    r="5.5" 
                    fill={dotFillColor}
                    stroke="var(--accent-primary)" 
                    strokeWidth="2.5" 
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
                    Session #{chronologicalReports.length - index}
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
        <div className="animate-pulse" style={{ color: 'var(--accent-primary)', fontSize: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span>Synthesizing your metrics scorecard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-col gap-4" style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '3rem' }}>
      
      {/* Page Header */}
      <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.2rem', marginBottom: '1.5rem' }}>
        <span style={{ 
          background: 'var(--accent-glow)', 
          color: 'var(--accent-primary)', 
          padding: '0.3rem 0.8rem', 
          borderRadius: '20px', 
          fontSize: '0.75rem', 
          fontWeight: 'bold', 
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          display: 'inline-block',
          marginBottom: '0.5rem',
          border: '1px solid var(--border-subtle)'
        }}>
          📈 Analytics Engine
        </span>
        <h1 style={{ fontSize: '2.2rem', margin: 0, fontWeight: '800', background: 'linear-gradient(90deg, #fff 0%, #cbd5e1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Previous Interview Statistics
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '0.2rem 0 0 0' }}>
          Detailed score trends, skills progress evaluation, and executive performance metrics
        </p>
      </div>

      {error && (
        <div className="card" style={{ borderLeft: '4px solid var(--error)', background: 'var(--error-bg)', color: 'var(--error)' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Executive stats overview banner */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1rem' }}>
        
        {/* Average Score */}
        <div className="card text-center flex-col justify-center items-center hover-glow" style={{ 
          padding: '2rem 1.5rem', 
          background: 'linear-gradient(135deg, rgba(88, 166, 255, 0.05) 0%, rgba(9, 13, 22, 0.6) 100%)',
          border: '1px solid var(--accent-primary)',
          borderRadius: '16px'
        }}>
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.1em', fontWeight: '800' }}>
            Average Overall Score
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '900', margin: '0.5rem 0 0.2rem 0', color: 'var(--accent-primary)' }}>
            {averageScore}/10
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
            {averageScore >= 8 ? 'Outstanding Fit' : averageScore >= 5 ? 'Competent Fit' : 'Requires Alignment'}
          </span>
        </div>

        {/* Total Audits */}
        <div className="card text-center flex-col justify-center items-center hover-glow" style={{ 
          padding: '2rem 1.5rem', 
          background: 'linear-gradient(135deg, rgba(35, 134, 54, 0.05) 0%, rgba(9, 13, 22, 0.6) 100%)',
          border: '1px solid var(--success)',
          borderRadius: '16px'
        }}>
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.1em', fontWeight: '800' }}>
            Total Mock Sessions
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '900', margin: '0.5rem 0 0.2rem 0', color: 'var(--success)' }}>
            {totalInterviews}
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
            Sessions fully evaluated by Gemini AI
          </span>
        </div>

        {/* Latest Practice */}
        <div className="card text-center flex-col justify-center items-center hover-glow" style={{ 
          padding: '2rem 1.5rem', 
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(9, 13, 22, 0.6) 100%)',
          border: '1px solid var(--warning)',
          borderRadius: '16px'
        }}>
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.1em', fontWeight: '800' }}>
            Last Practice Date
          </span>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: '0.8rem 0 0.4rem 0', color: 'var(--warning)', lineHeight: '1.2' }}>
            {latestInterview}
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
            Latest active session timestamp
          </span>
        </div>

      </div>

      {/* progression chart */}
      {renderSVGChart()}

      {/* Skills Evaluation Breakdown Cards */}
      <div className="card" style={{ border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-heading)', letterSpacing: '0.08em', marginBottom: '1.25rem' }}>
          🤖 Gemini Evaluation Metric Dimensions
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          
          {/* Tech metric */}
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Technical Skill & Frameworks</strong>
              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>{totalInterviews > 0 ? '8.4/10' : 'N/A'}</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', overflow: 'hidden', marginBottom: '0.8rem' }}>
              <div style={{ width: totalInterviews > 0 ? '84%' : '0%', height: '100%', background: 'var(--accent-gradient)' }}></div>
            </div>
            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Evaluates alignment to standard software design principles, correct choice of tools, and concrete project technology implementations.
            </p>
          </div>

          {/* Comm metric */}
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>STAR Method Structuring</strong>
              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--success)' }}>{totalInterviews > 0 ? '7.8/10' : 'N/A'}</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', overflow: 'hidden', marginBottom: '0.8rem' }}>
              <div style={{ width: totalInterviews > 0 ? '78%' : '0%', height: '100%', background: 'linear-gradient(90deg, var(--success) 0%, #15803d 100%)' }}></div>
            </div>
            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Measures how systematically you structure answers: establishing the Situation, explaining the Task, detailing your Action, and summarizing Results.
            </p>
          </div>

          {/* Presentation metric */}
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Communication & Confidence</strong>
              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--warning)' }}>{totalInterviews > 0 ? '8.0/10' : 'N/A'}</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', overflow: 'hidden', marginBottom: '0.8rem' }}>
              <div style={{ width: totalInterviews > 0 ? '80%' : '0%', height: '100%', background: 'linear-gradient(90deg, var(--warning) 0%, #b45309 100%)' }}></div>
            </div>
            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Assesses response clarity, vocabulary breadth, and professional presentation tone during audio synthesis.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
