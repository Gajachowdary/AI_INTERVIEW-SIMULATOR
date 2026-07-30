import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

const formatStarText = (text) => {
  if (!text) return '';
  const parts = text.split(/(Situation:|Task:|Action:|Result:|\*\*Situation:\*\*|\*\*Task:\*\*|\*\*Action:\*\*|\*\*Result:\*\*)/gi);
  
  return parts.map((part, index) => {
    const cleanPart = part.replace(/\*/g, '').trim().toLowerCase();
    if (cleanPart === 'situation:') {
      return (
        <span key={index} style={{ 
          background: 'rgba(59, 130, 246, 0.15)', 
          color: '#60a5fa', 
          padding: '0.2rem 0.5rem', 
          borderRadius: '4px', 
          fontWeight: 'bold', 
          marginRight: '0.3rem', 
          display: 'inline-block',
          border: '1px solid rgba(59, 130, 246, 0.3)'
        }}>
          📌 SITUATION:
        </span>
      );
    }
    if (cleanPart === 'task:') {
      return (
        <span key={index} style={{ 
          background: 'rgba(245, 158, 11, 0.15)', 
          color: '#fbbf24', 
          padding: '0.2rem 0.5rem', 
          borderRadius: '4px', 
          fontWeight: 'bold', 
          marginRight: '0.3rem', 
          display: 'inline-block',
          border: '1px solid rgba(245, 158, 11, 0.3)'
        }}>
          🎯 TASK:
        </span>
      );
    }
    if (cleanPart === 'action:') {
      return (
        <span key={index} style={{ 
          background: 'rgba(168, 85, 247, 0.15)', 
          color: '#c084fc', 
          padding: '0.2rem 0.5rem', 
          borderRadius: '4px', 
          fontWeight: 'bold', 
          marginRight: '0.3rem', 
          display: 'inline-block',
          border: '1px solid rgba(168, 85, 247, 0.3)'
        }}>
          ⚡ ACTION:
        </span>
      );
    }
    if (cleanPart === 'result:') {
      return (
        <span key={index} style={{ 
          background: 'rgba(16, 185, 129, 0.15)', 
          color: '#34d399', 
          padding: '0.2rem 0.5rem', 
          borderRadius: '4px', 
          fontWeight: 'bold', 
          marginRight: '0.3rem', 
          display: 'inline-block',
          border: '1px solid rgba(16, 185, 129, 0.3)'
        }}>
          🏆 RESULT:
        </span>
      );
    }
    return part;
  });
};

export default function Report() {
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('id');
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    const fetchReport = async () => {
      try {
        setLoading(true);
        if (reportId) {
          // Fetch specific report by ID
          const res = await axios.get(`${API_BASE}/interview/get-report/${reportId}`);
          setReport(res.data);
        } else {
          // Fallback to local storage (for backward compatibility / instant flow)
          const data = localStorage.getItem('lastReport');
          if (data) {
            const parsedData = JSON.parse(data);
            // Reconstruct a mock report object
            const email = localStorage.getItem('email') || 'student@example.com';
            const profileRes = await axios.get(`${API_BASE}/interview/profile?email=${encodeURIComponent(email)}`).catch(() => null);
            
            const overallScore = parsedData.length > 0 
              ? Math.round(parsedData.reduce((acc, curr) => acc + (curr.score || 0), 0) / parsedData.length)
              : 0;

            setReport({
              name: profileRes?.data?.name || 'Candidate',
              email: email,
              target_role: profileRes?.data?.target_role || 'Developer',
              timestamp: new Date().toISOString(),
              overall_score: overallScore,
              score_data: parsedData,
              skills: profileRes?.data?.skills || 'No resume summary captured.'
            });
          } else {
            setError('No interview report details found.');
          }
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load this interview report. It might not exist or the server is offline.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center" style={{ minHeight: '60vh' }}>
        <div className="animate-pulse" style={{ color: 'var(--accent-primary)', fontSize: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span>Retrieving your interview scorecard...</span>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="card text-center" style={{ padding: '3rem 2rem', maxWidth: '600px', margin: '2rem auto' }}>
        <h2 style={{ color: 'var(--error)' }}>⚠️ Data Retrieval Error</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem 0' }}>{error || 'No interview details available.'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
      </div>
    );
  }

  const { name, email, target_role, timestamp, overall_score, score_data, skills, status } = report;

  if (status === 'TERMINATED' && (!score_data || score_data.length === 0)) {
    return (
      <div className="card text-center" style={{ padding: '3rem 2rem', maxWidth: '600px', margin: '2rem auto' }}>
        <h2 style={{ color: 'var(--warning)' }}>⚠️ Interview Terminated</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem 0' }}>Interview terminated before completion.</p>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
      </div>
    );
  }

  // Format date and time beautifully
  const formattedDate = new Date(timestamp).toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const formattedTime = new Date(timestamp).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="flex-col gap-4" style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '4rem' }}>
      
      {/* Top Professional Header Bar */}
      <div className="flex justify-between items-center" style={{ 
        borderBottom: '1px solid var(--border-color)', 
        paddingBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <span style={{ 
            background: 'linear-gradient(135deg, rgba(88, 166, 255, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)', 
            color: 'var(--accent-primary)', 
            padding: '0.3rem 0.8rem', 
            borderRadius: '20px', 
            fontSize: '0.75rem', 
            fontWeight: 'bold', 
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '0.5rem',
            marginRight: '0.5rem'
          }}>
            🎯 Corporate Evaluation Form
          </span>
          {status === 'TERMINATED' && (
            <span style={{ 
              background: 'rgba(239, 68, 68, 0.15)', 
              color: 'var(--danger-color, #ef4444)', 
              padding: '0.3rem 0.8rem', 
              borderRadius: '20px', 
              fontSize: '0.75rem', 
              fontWeight: 'bold', 
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              display: 'inline-block',
              marginBottom: '0.5rem',
              border: '1px solid currentColor'
            }}>
              Terminated Early
            </span>
          )}
          <h1 style={{ fontSize: '2.2rem', margin: 0, fontWeight: '800', background: 'linear-gradient(90deg, #fff 0%, #cbd5e1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Mock Interview Feedback
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: '0.2rem 0 0 0' }}>
            Role Evaluated: <strong style={{ color: '#fff' }}>{target_role}</strong>
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            className="btn btn-outline" 
            onClick={() => window.print()}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
          >
            🖨️ Print / Download PDF
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/dashboard')}
            style={{ padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg, var(--accent-primary) 0%, #7c3aed 100%)' }}
          >
            📂 Go to Dashboard
          </button>
        </div>
      </div>
      {/* Corporate Insights Row */}
      <div className="grid grid-cols-3 gap-4 mt-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
        
        {/* Score Card Widget */}
        <div className="card text-center flex-col justify-center items-center" style={{ 
          background: 'linear-gradient(135deg, rgba(35, 134, 54, 0.05) 0%, rgba(22, 27, 34, 0.8) 100%)', 
          border: '1px solid var(--success)',
          padding: '2rem 1.5rem',
          boxShadow: '0 8px 32px rgba(35, 134, 54, 0.15), inset 0 0 12px rgba(35, 134, 54, 0.05)',
          transition: 'all 0.3s ease'
        }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--success) 0%, #1b6329 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            fontWeight: '900',
            color: '#fff',
            boxShadow: '0 0 25px rgba(35, 134, 54, 0.4)',
            marginBottom: '1rem'
          }}>
            {overall_score}
          </div>
          <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>
            {status === 'TERMINATED' ? 'Partial Score' : 'Overall Performance'}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.3rem' }}>
            {overall_score >= 8 ? 'Outstanding Fit' : overall_score >= 5 ? 'Competent Candidate' : 'Requires Guidance'}
          </p>
        </div>

        {/* Candidate & Session Details Widget */}
        <div className="card" style={{ 
          padding: '1.5rem', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'space-between',
          border: '1px solid var(--accent-primary)',
          boxShadow: '0 8px 32px rgba(88, 166, 255, 0.1), inset 0 0 12px rgba(88, 166, 255, 0.02)',
          transition: 'all 0.3s ease'
        }}>
          <div>
            <h4 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', marginBottom: '0.8rem' }}>
              👤 Session Information
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Candidate: </span>
                <strong style={{ color: 'var(--text-primary)' }}>{name}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Email ID: </span>
                <span style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{email}</span>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.8rem', marginTop: '0.8rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>⏱️ Interview Session Time:</span>
            <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--accent-primary)', marginTop: '0.2rem' }}>
              {formattedDate} <br />
              <span style={{ color: 'var(--text-secondary)', fontWeight: 'normal' }}>at</span> {formattedTime}
            </div>
          </div>
        </div>

        {/* Parsed Resume Widget */}
        <div className="card" style={{ 
          padding: '1.5rem', 
          display: 'flex', 
          flexDirection: 'column',
          border: '1px solid #8b5cf6',
          boxShadow: '0 8px 32px rgba(139, 92, 246, 0.1), inset 0 0 12px rgba(139, 92, 246, 0.02)',
          transition: 'all 0.3s ease'
        }}>
          <h4 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', marginBottom: '0.8rem' }}>
            📄 Resume Skills Context Evaluated
          </h4>
          <div style={{ 
            fontSize: '0.875rem', 
            color: 'var(--text-primary)', 
            lineHeight: '1.45', 
            overflowY: 'auto', 
            maxHeight: '120px',
            paddingRight: '0.5rem'
          }}>
            {skills || 'No resume context summary was parsed/captured for this mock interview.'}
          </div>
          <div style={{ marginTop: 'auto', paddingTop: '0.8rem', fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic', borderTop: '1px solid var(--border-color)' }}>
            * This context was dynamically injected into the AI Interview engine to generate tailored questions.
          </div>
        </div>
      </div>

      {/* Main Feedback scorecard section */}
      <div className="flex-col gap-4 mt-4">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '1.5rem' }}>📋</span>
          <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 'bold' }}>Detailed Question-by-Question Form</h2>
        </div>

        {score_data.map((item, idx) => {
          const scoreColor = item.score >= 8 ? 'rgba(35, 134, 54, 0.3)' : item.score >= 5 ? 'rgba(210, 153, 34, 0.3)' : 'rgba(248, 81, 73, 0.3)';
          const glowShadow = item.score >= 8 ? '0 8px 32px rgba(35, 134, 54, 0.08)' : item.score >= 5 ? '0 8px 32px rgba(210, 153, 34, 0.08)' : '0 8px 32px rgba(248, 81, 73, 0.08)';

          return (
            <div key={idx} className="card" style={{ 
              padding: '2rem', 
              background: 'rgba(22, 27, 34, 0.65)', 
              borderRadius: '12px', 
              border: `1px solid ${scoreColor}`,
              boxShadow: glowShadow,
              marginBottom: '2rem',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease'
            }}>
              
              {/* Question Header Card */}
              <div className="flex justify-between items-center" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <span style={{ 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    background: 'rgba(88, 166, 255, 0.1)', 
                    color: 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '0.9rem'
                  }}>
                    {idx + 1}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Question {idx + 1} Assessment
                  </span>
                </div>
                <div style={{ 
                  padding: '0.35rem 0.9rem', 
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 'bold',
                  background: item.score >= 8 ? 'rgba(35, 134, 54, 0.15)' : item.score >= 5 ? 'rgba(210, 153, 34, 0.15)' : 'rgba(248, 81, 73, 0.15)',
                  color: item.score >= 8 ? 'var(--success)' : item.score >= 5 ? 'var(--warning)' : 'var(--error)',
                  border: `1px solid ${item.score >= 8 ? 'rgba(35, 134, 54, 0.3)' : item.score >= 5 ? 'rgba(210, 153, 34, 0.3)' : 'rgba(248, 81, 73, 0.3)'}`
                }}>
                  Question Score: {item.score}/10
                </div>
              </div>

              {/* Prompt Question Content */}
              <div style={{ 
                padding: '1.2rem 1.5rem', 
                background: 'rgba(88, 166, 255, 0.02)', 
                borderRadius: '8px', 
                borderLeft: '4px solid var(--accent-primary)', 
                marginBottom: '2rem',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <p style={{ margin: 0, fontWeight: '500', fontSize: '1.05rem', color: '#fff', lineHeight: '1.5' }}>
                  "{item.question || 'Core Introductory Question'}"
                </p>
              </div>

              {/* Answer Comparison Split Grid */}
              <div className="grid" style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '1.5rem', 
                marginBottom: '2rem',
                alignItems: 'stretch'
              }}>
                
                {/* Candidate Responded Answer */}
                <div style={{
                  padding: '1.5rem',
                  background: 'rgba(9, 13, 22, 0.85)',
                  border: '1px solid #d29924',
                  borderRadius: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 0 15px rgba(210, 153, 34, 0.08)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.8rem' }}>
                    <span style={{ fontSize: '1rem' }}>✍️</span>
                    <strong style={{ color: '#d29924', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Your Responded Answer
                    </strong>
                  </div>
                  <p style={{ 
                    margin: 0, 
                    color: '#f0f6fc', 
                    fontFamily: 'Consolas, Monaco, monospace', 
                    whiteSpace: 'pre-wrap', 
                    lineHeight: '1.6',
                    fontSize: '0.875rem',
                    flex: 1
                  }}>
                    {item.answer || 'No response recorded.'}
                  </p>
                </div>

                {/* AI Expert Better Model Answer */}
                <div style={{
                  padding: '1.5rem',
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(99, 102, 241, 0.05) 100%)',
                  border: '1px solid #a855f7',
                  borderRadius: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 0 15px rgba(168, 85, 247, 0.12)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.8rem' }}>
                    <span style={{ fontSize: '1rem' }}>💡</span>
                    <strong style={{ color: '#c084fc', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      AI Expert Recommended Answer (Better Answer)
                    </strong>
                  </div>
                  <div style={{ 
                    margin: 0, 
                    fontSize: '0.875rem', 
                    color: '#cbd5e1', 
                    lineHeight: '1.6',
                    flex: 1
                  }}>
                    {formatStarText(item.better_answer) || 'An ideal professional response would combine relevant technologies with structured STAR methodology explanations.'}
                  </div>
                </div>

              </div>

            {/* Analysis Breakdown: Strengths & Weaknesses */}
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              
              <div style={{ 
                padding: '1.2rem', 
                background: 'rgba(35, 134, 54, 0.03)', 
                border: '1px solid rgba(35, 134, 54, 0.15)', 
                borderRadius: '10px', 
                fontSize: '0.875rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
              }}>
                <span style={{ color: 'var(--success)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  🟢 Core Strengths:
                </span>
                <span style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>{item.strengths || 'Answer was aligned to standard concepts.'}</span>
              </div>

              <div style={{ 
                padding: '1.2rem', 
                background: 'rgba(248, 81, 73, 0.03)', 
                border: '1px solid rgba(248, 81, 73, 0.15)', 
                borderRadius: '10px', 
                fontSize: '0.875rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
              }}>
                <span style={{ color: 'var(--error)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  ⚠️ Areas of Improvement:
                </span>
                <span style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>{item.weaknesses || 'Answer lacks technical depth or specific framework details.'}</span>
              </div>

            </div>

            {/* Checklist of tips */}
            <div style={{ 
              padding: '1rem 1.5rem', 
              background: 'rgba(56, 139, 253, 0.04)', 
              border: '1px solid rgba(56, 139, 253, 0.15)', 
              borderRadius: '10px', 
              fontSize: '0.9rem',
              boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--accent-primary)', fontSize: '1rem' }}>💡</span>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>Direct Actionable Checklist for Improvement:</span>
              </div>
              <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: '1.5' }}>
                {item.improvements || 'Focus on describing technical trade-offs and project implementation challenges.'}
              </p>
            </div>

          </div>
        );
      })}
      </div>

      {/* Navigation Footer */}
      <div className="text-center mt-2 flex justify-center gap-4">
        <button 
          className="btn btn-outline" 
          onClick={() => navigate('/dashboard')}
          style={{ padding: '0.75rem 2rem' }}
        >
          📂 Return to Dashboard
        </button>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/upload')}
          style={{ padding: '0.75rem 2rem', background: 'linear-gradient(135deg, var(--accent-primary) 0%, #7c3aed 100%)' }}
        >
          🚀 Start Another Mock Session
        </button>
      </div>

      {/* Custom Styles for Spin animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @media print {
          .navbar, button, .btn {
            display: none !important;
          }
          body {
            background-color: white !important;
            color: black !important;
          }
          .card {
            border: 1px solid #ccc !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }
        }
      `}} />

    </div>
  );
}
