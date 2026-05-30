import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function FeedbackHistory() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedReportId, setExpandedReportId] = useState(null);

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
        setError('Failed to retrieve mock audits. Make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [navigate]);

  const toggleExpandReport = (id) => {
    if (expandedReportId === id) {
      setExpandedReportId(null);
    } else {
      setExpandedReportId(id);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 8) return { color: 'var(--success)', bg: 'var(--success-bg)', border: 'var(--success-border)' };
    if (score >= 5) return { color: 'var(--warning)', bg: 'var(--warning-bg)', border: 'var(--warning-border)' };
    return { color: 'var(--error)', bg: 'var(--error-bg)', border: 'var(--error-border)' };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center" style={{ minHeight: '60vh' }}>
        <div className="animate-pulse" style={{ color: 'var(--accent-primary)', fontSize: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span>Retrieving mock interview audits...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-col gap-4" style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '3rem' }}>
      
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
          📋 Feedback Center
        </span>
        <h1 style={{ fontSize: '2.2rem', margin: 0, fontWeight: '800', background: 'linear-gradient(90deg, #fff 0%, #cbd5e1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Mock Interview Feedback History
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '0.2rem 0 0 0' }}>
          Review executive feedback scorecards, key strengths, weaknesses, and improvement lists
        </p>
      </div>

      {error && (
        <div className="card" style={{ borderLeft: '4px solid var(--error)', background: 'var(--error-bg)', color: 'var(--error)' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Main completed audits card list */}
      <div className="card" style={{ borderRadius: '16px', border: '1px solid var(--border-color)', minHeight: '400px', padding: '2rem' }}>
        <div style={{
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
        }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-heading)' }}>
            Completed AI Audits
          </h2>
          <span style={{
            fontSize: '0.75rem',
            background: 'var(--bg-secondary)',
            padding: '0.3rem 0.8rem',
            borderRadius: '20px',
            color: 'var(--text-tertiary)',
            fontWeight: '600',
            border: '1px solid var(--border-subtle)',
          }}>
            {reports.length} Audit{reports.length !== 1 ? 's' : ''} Completed
          </span>
        </div>

        {reports.length === 0 ? (
          <div className="text-center" style={{ padding: '5rem 1rem' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem', lineHeight: '1.6' }}>
              You haven't completed any AI mock interviews yet. Mock sessions evaluate your answers using STAR methodology to highlight improvements.
            </p>
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/upload')}
              style={{ background: 'var(--accent-gradient)', color: '#fff', border: 'none', padding: '0.8rem 2rem', fontWeight: '700', borderRadius: '10px' }}
            >
              Launch First Mock Session 🚀
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reports.map((report) => {
              const scoreStyle = getScoreColor(report.overall_score);
              const isExpanded = expandedReportId === report._id;

              return (
                <div 
                  key={report._id} 
                  className="hover-glow-accent animate-fade-in" 
                  style={{ 
                    padding: '1.25rem 1.5rem',
                    background: isExpanded ? 'var(--accent-glow)' : 'var(--bg-secondary)',
                    borderColor: isExpanded ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    cursor: 'pointer',
                    borderRadius: '14px',
                    transition: 'all 0.25s ease',
                    boxShadow: isExpanded ? 'var(--shadow-md)' : 'none',
                  }}
                  onClick={() => toggleExpandReport(report._id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                        Mock Audit: {report.target_role}
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', display: 'block', marginTop: '0.25rem' }}>
                        📅 {new Date(report.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(report.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        padding: '0.3rem 0.8rem',
                        borderRadius: '20px',
                        fontWeight: '800',
                        fontSize: '0.85rem',
                        background: scoreStyle.bg,
                        color: scoreStyle.color,
                        border: `1px solid ${scoreStyle.border}`,
                      }}>
                        Score: {report.overall_score}/10
                      </div>
                      <button 
                        className="btn btn-outline" 
                        style={{ fontSize: '0.75rem', padding: '0.35rem 0.8rem', borderRadius: '8px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/report?id=${report._id}`);
                        }}
                      >
                        Detailed Scorecard ↗
                      </button>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', transition: 'transform 0.2s ease', display: 'inline-block', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>
                        ▼
                      </span>
                    </div>
                  </div>

                  {/* Expandable Feedback Details */}
                  {isExpanded && (
                    <div 
                      style={{ 
                        marginTop: '1.5rem',
                        paddingTop: '1.5rem',
                        borderTop: '1px solid var(--border-color)',
                        cursor: 'default',
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Resume Details */}
                      <div style={{
                        padding: '0.9rem 1.1rem',
                        background: 'var(--card-bg)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '10px',
                        marginBottom: '1.25rem',
                        fontSize: '0.85rem',
                      }}>
                        <strong style={{ color: 'var(--accent-primary)', display: 'block', marginBottom: '0.3rem', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          📄 Resume Context Evaluated:
                        </strong>
                        <span style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>
                          {report.skills || 'No parsed summary captured for this session.'}
                        </span>
                      </div>

                      {/* Performance preview list of questions */}
                      <h4 style={{ marginBottom: '0.8rem', color: 'var(--accent-primary)', fontSize: '0.9rem', fontWeight: '800' }}>
                        Session Performance Matrix ({report.score_data.length} Questions Asked)
                      </h4>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {report.score_data.map((qData, idx) => {
                          const qScore = getScoreColor(qData.score);
                          return (
                            <div key={idx} style={{ 
                              padding: '0.75rem 1rem', 
                              background: 'var(--card-bg)', 
                              borderRadius: '10px', 
                              border: '1px solid var(--border-subtle)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '1rem',
                              fontSize: '0.85rem',
                            }}>
                              <span style={{ color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', flex: 1 }}>
                                <strong>Question {idx + 1}:</strong> "{qData.question}"
                              </span>
                              <span style={{ fontWeight: '800', color: qScore.color, flexShrink: 0 }}>
                                {qData.score}/10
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
                          style={{ padding: '0.45rem 1.2rem', fontSize: '0.85rem' }}
                        >
                          Close Preview
                        </button>
                        <button 
                          className="btn btn-primary" 
                          onClick={() => navigate(`/report?id=${report._id}`)}
                          style={{ 
                            background: 'var(--accent-gradient)', 
                            padding: '0.45rem 1.5rem', 
                            fontSize: '0.85rem',
                            border: 'none',
                            fontWeight: '700',
                            borderRadius: '8px',
                            color: '#fff',
                          }}
                        >
                          Open Detailed Scorecard ↗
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
  );
}
