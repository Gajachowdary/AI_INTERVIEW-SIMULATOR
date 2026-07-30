import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function Profile() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const email = localStorage.getItem('email');
    if (!localStorage.getItem('token') || !email) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE}/interview/profile?email=${encodeURIComponent(email)}`);
        setProfile(res.data);
        setName(res.data.name || '');
        setTargetRole(res.data.target_role || '');
        setPhoneNumber(res.data.phone_number || '');
        setYearsOfExperience(res.data.years_of_experience || '');
        setCollege(res.data.college || '');
        setDegree(res.data.degree || '');
        setGraduationYear(res.data.graduation_year || '');
        setLocation(res.data.location || '');
      } catch (err) {
        console.error(err);
        setError('Failed to retrieve profile data. Please make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const email = localStorage.getItem('email');

    try {
      await axios.post(`${API_BASE}/interview/update-profile`, {
        email,
        name,
        target_role: targetRole,
        phone_number: phoneNumber,
        years_of_experience: yearsOfExperience,
        college,
        degree,
        graduation_year: graduationYear,
        location
      });
      setProfile({ 
        ...profile, 
        name, 
        target_role: targetRole,
        phone_number: phoneNumber,
        years_of_experience: yearsOfExperience,
        college,
        degree,
        graduation_year: graduationYear,
        location
      });
      localStorage.setItem('userName', name);
      setSuccessMsg('Profile updated successfully! ✨');
      setEditMode(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to update profile.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center" style={{ minHeight: '60vh' }}>
        <div className="animate-pulse" style={{ color: 'var(--accent-primary)', fontSize: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span>Retrieving your personal profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-col gap-4" style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '3rem' }}>
      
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
          👤 Account Settings
        </span>
        <h1 style={{ fontSize: '2.2rem', margin: 0, fontWeight: '800', background: 'linear-gradient(90deg, #fff 0%, #cbd5e1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Personal Information
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '0.2rem 0 0 0' }}>
          Manage your personal details, career target role, and active AI-parsed resume summary
        </p>
      </div>

      {error && (
        <div className="card animate-fade-in" style={{ borderLeft: '4px solid var(--error)', background: 'var(--error-bg)', color: 'var(--error)', padding: '1rem' }}>
          ⚠️ {error}
        </div>
      )}

      {successMsg && (
        <div className="card animate-fade-in" style={{ borderLeft: '4px solid var(--success)', background: 'var(--success-bg)', color: 'var(--success)', padding: '1rem', fontWeight: '500' }}>
          {successMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        
        {/* Core Profile Card */}
        <div className="card hover-glow animate-fade-in" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '2.5rem' }}>
          {!editMode ? (
            <div style={{ textAlign: 'center' }}>
              {/* Profile Avatar */}
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'var(--accent-gradient)',
                color: '#fff',
                fontSize: '2.5rem',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto',
                boxShadow: '0 8px 24px var(--accent-glow-strong)',
                border: '4px solid var(--card-bg)',
                outline: '2px solid var(--accent-primary)',
              }}>
                {profile?.name ? profile.name.charAt(0).toUpperCase() : 'S'}
              </div>

              <h2 style={{ fontSize: '1.8rem', fontWeight: '800', margin: '0 0 0.4rem 0', color: 'var(--text-heading)' }}>
                {profile?.name}
              </h2>
              <span style={{ 
                color: 'var(--accent-primary)', 
                fontWeight: '700', 
                fontSize: '1rem', 
                background: 'var(--accent-glow)',
                padding: '0.3rem 1rem',
                borderRadius: '20px',
                border: '1px solid var(--border-subtle)',
                display: 'inline-block',
                marginBottom: '1rem'
              }}>
                Target Role: {profile?.target_role || 'Not set'}
              </span>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                margin: '1.5rem 0',
                padding: '1.5rem',
                background: 'var(--bg-secondary)',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
                textAlign: 'left'
              }}>
                <div><strong>Email ID:</strong> <div style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{profile?.email}</div></div>
                <div><strong>Phone Number:</strong> <div style={{ color: 'var(--text-primary)' }}>{profile?.phone_number || 'Not Set'}</div></div>
                <div><strong>Location:</strong> <div style={{ color: 'var(--text-primary)' }}>{profile?.location || 'Not Set'}</div></div>
                <div><strong>Years of Experience:</strong> <div style={{ color: 'var(--text-primary)' }}>{profile?.years_of_experience || 'Not Set'}</div></div>
                <div><strong>College / University:</strong> <div style={{ color: 'var(--text-primary)' }}>{profile?.college || 'Not Set'}</div></div>
                <div><strong>Degree:</strong> <div style={{ color: 'var(--text-primary)' }}>{profile?.degree || 'Not Set'}</div></div>
                <div><strong>Graduation Year:</strong> <div style={{ color: 'var(--text-primary)' }}>{profile?.graduation_year || 'Not Set'}</div></div>
              </div>

              <button 
                className="btn btn-outline" 
                onClick={() => setEditMode(true)}
                style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem', fontWeight: '600' }}
              >
                ✏️ Edit Profile Details
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                Update Profile Info
              </h3>
              
              <div className="form-group">
                <label htmlFor="profile-name-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>Full Name</label>
                <input 
                  id="profile-name-input"
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.1)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    padding: '0.75rem',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-target-role-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>Target Career Role</label>
                <input 
                  id="profile-target-role-input"
                  type="text" 
                  value={targetRole} 
                  onChange={(e) => setTargetRole(e.target.value)} 
                  required 
                  placeholder="e.g. Full Stack Developer"
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.1)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    padding: '0.75rem',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="profile-phone-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>Phone Number</label>
                  <input id="profile-phone-input" type="text" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', padding: '0.75rem', fontSize: '0.95rem' }} />
                </div>
                <div className="form-group">
                  <label htmlFor="profile-location-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>Location</label>
                  <input id="profile-location-input" type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', padding: '0.75rem', fontSize: '0.95rem' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="profile-yoe-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>Years of Experience</label>
                  <input id="profile-yoe-input" type="text" value={yearsOfExperience} onChange={(e) => setYearsOfExperience(e.target.value)}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', padding: '0.75rem', fontSize: '0.95rem' }} />
                </div>
                <div className="form-group">
                  <label htmlFor="profile-college-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>College / University</label>
                  <input id="profile-college-input" type="text" value={college} onChange={(e) => setCollege(e.target.value)}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', padding: '0.75rem', fontSize: '0.95rem' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="profile-degree-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>Degree</label>
                  <input id="profile-degree-input" type="text" value={degree} onChange={(e) => setDegree(e.target.value)}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', padding: '0.75rem', fontSize: '0.95rem' }} />
                </div>
                <div className="form-group">
                  <label htmlFor="profile-grad-input" style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'block' }}>Graduation Year</label>
                  <input id="profile-grad-input" type="text" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', padding: '0.75rem', fontSize: '0.95rem' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => {
                    setEditMode(false);
                    setName(profile?.name || '');
                    setTargetRole(profile?.target_role || '');
                    setPhoneNumber(profile?.phone_number || '');
                    setYearsOfExperience(profile?.years_of_experience || '');
                    setCollege(profile?.college || '');
                    setDegree(profile?.degree || '');
                    setGraduationYear(profile?.graduation_year || '');
                    setLocation(profile?.location || '');
                  }}
                  style={{ flex: 1, padding: '0.7rem' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 2, padding: '0.7rem', background: 'var(--accent-gradient)', color: '#fff', border: 'none', fontWeight: '700' }}
                >
                  Save Changes ✨
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Resume Skills Overview Section */}
        <div className="card hover-glow animate-fade-in" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 0.8rem 0', color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            📄 Active Resume Summary
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6', margin: '0 0 1.5rem 0' }}>
            This summary is extracted dynamically from your resume using Google Gemini AI, and is used to synthesize hyper-relevant questions tailored to your core technical background.
          </p>

          <div style={{
            fontSize: '0.92rem',
            lineHeight: '1.6',
            color: 'var(--text-primary)',
            background: 'var(--bg-secondary)',
            padding: '1.25rem',
            borderRadius: '12px',
            border: '1px solid var(--border-subtle)',
            fontFamily: 'var(--font-main)',
            marginBottom: '1.5rem',
            whiteSpace: 'pre-wrap'
          }}>
            {profile?.skills || "No skills found. Complete your profile by uploading a resume."}
          </div>

          <div className="text-center">
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/upload')}
              style={{ padding: '0.7rem 1.8rem', background: 'linear-gradient(135deg, var(--accent-primary) 0%, #7c3aed 100%)', border: 'none', fontWeight: '700' }}
            >
              📤 Upload / Update Resume PDF
            </button>
          </div>
        </div>

        {/* New Resume Audit & Scorecard Section */}
        <div className="card hover-glow animate-fade-in" style={{ 
          background: 'var(--card-bg)', 
          border: '1px solid var(--border-color)', 
          borderRadius: '16px', 
          padding: '2.25rem' 
        }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '800', margin: '0 0 0.8rem 0', color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            🎯 AI Resume Audit & Scorecard
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6', margin: '0 0 2rem 0' }}>
            Our career evaluator has assessed your resume against technical expectations for your target role of <strong>{profile?.target_role || 'Software Engineer'}</strong>.
          </p>

          {profile?.resume_score ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Score Display Row */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '2.5rem', 
                background: 'var(--bg-secondary)', 
                padding: '1.5rem', 
                borderRadius: '14px', 
                border: '1px solid var(--border-subtle)',
                flexWrap: 'wrap'
              }}>
                {/* Radial / Circle score gauge */}
                <div style={{ position: 'relative', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg viewBox="0 0 36 36" style={{ width: '100px', height: '100px', transform: 'rotate(-90deg)' }}>
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="var(--border-color)"
                      strokeWidth="2.8"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke={profile.resume_score >= 80 ? 'var(--success)' : (profile.resume_score >= 60 ? 'var(--warning)' : 'var(--error)')}
                      strokeDasharray={`${profile.resume_score}, 100`}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dasharray 1s ease' }}
                    />
                  </svg>
                  <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.6rem', fontWeight: '900', color: 'var(--text-heading)', lineHeight: '1.1' }}>{profile.resume_score}</span>
                    <span style={{ fontSize: '0.62rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>/ 100</span>
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: '240px' }}>
                  <h4 style={{ 
                    fontSize: '1.15rem', 
                    fontWeight: '800', 
                    margin: '0 0 0.4rem 0',
                    color: profile.resume_score >= 80 ? 'var(--success)' : (profile.resume_score >= 60 ? 'var(--warning)' : 'var(--error)')
                  }}>
                    {profile.resume_score >= 80 ? '🌟 Excellent Competitiveness' : (profile.resume_score >= 60 ? '📈 Good Competency Level' : '⚠️ Action Advised')}
                  </h4>
                  <p style={{ fontSize: '0.88rem', lineHeight: '1.55', color: 'var(--text-secondary)', margin: 0 }}>
                    {profile.resume_score >= 80 && "Your resume demonstrates excellent alignment with key role parameters. Focus on polishing delivery during mock sessions."}
                    {profile.resume_score >= 60 && profile.resume_score < 80 && "You have a solid foundation! Addressing the technical gaps listed below will significantly elevate your callbacks rate."}
                    {profile.resume_score < 60 && "Your resume is missing key industry indicators or quantifiable project outcomes. Follow the action items below to optimize."}
                  </p>
                </div>
              </div>

              {/* Three-Column Feedback Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                
                {/* Strengths */}
                <div style={{ 
                  background: 'var(--success-bg)', 
                  border: '1px solid var(--success-border)', 
                  borderRadius: '12px', 
                  padding: '1.25rem' 
                }}>
                  <h4 style={{ fontSize: '0.84rem', color: 'var(--success)', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🟢 Key Strengths
                  </h4>
                  <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {profile.resume_feedback?.strengths?.map((str, idx) => (
                      <li key={idx} style={{ fontSize: '0.83rem', lineHeight: '1.45', color: 'var(--text-primary)', display: 'flex', gap: '8px' }}>
                        <span>✓</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Gaps */}
                <div style={{ 
                  background: 'var(--warning-bg)', 
                  border: '1px solid var(--warning-border)', 
                  borderRadius: '12px', 
                  padding: '1.25rem' 
                }}>
                  <h4 style={{ fontSize: '0.84rem', color: 'var(--warning)', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🟡 Identified Gaps
                  </h4>
                  <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {profile.resume_feedback?.gaps?.map((gap, idx) => (
                      <li key={idx} style={{ fontSize: '0.83rem', lineHeight: '1.45', color: 'var(--text-primary)', display: 'flex', gap: '8px' }}>
                        <span>!</span>
                        <span>{gap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div style={{ 
                  background: 'var(--accent-glow)', 
                  border: '1px solid var(--border-subtle)', 
                  borderRadius: '12px', 
                  padding: '1.25rem' 
                }}>
                  <h4 style={{ fontSize: '0.84rem', color: 'var(--accent-primary)', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🔵 Actionable Steps
                  </h4>
                  <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {profile.resume_feedback?.improvements?.map((imp, idx) => (
                      <li key={idx} style={{ fontSize: '0.83rem', lineHeight: '1.45', color: 'var(--text-primary)', display: 'flex', gap: '8px' }}>
                        <span>★</span>
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

            </div>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '2.5rem 1.5rem', 
              background: 'var(--bg-secondary)', 
              borderRadius: '12px', 
              border: '1px dashed var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.8rem'
            }}>
              <span style={{ fontSize: '2rem' }}>📈</span>
              <h4 style={{ margin: 0, fontWeight: '700', fontSize: '1rem', color: 'var(--text-heading)' }}>Resume Audit Locked</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto', lineHeight: '1.5' }}>
                Upload your resume PDF to automatically generate your detailed career readiness scorecard and access key improvement reviews.
              </p>
              <button 
                className="btn btn-outline" 
                onClick={() => navigate('/upload')}
                style={{ padding: '0.5rem 1.25rem', fontSize: '0.84rem', fontWeight: '600', marginTop: '0.5rem' }}
              >
                Upload Resume Now 📤
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

