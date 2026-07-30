import React from 'react';
import { Link } from 'react-router-dom';

export default function HeroSection({ isLoggedIn }) {
  return (
    <section style={{
      textAlign: 'center',
      padding: '4rem 1rem 3rem',
      maxWidth: '850px',
      margin: '0 auto',
    }}>
      <div className="animate-fade-in" style={{ marginBottom: '1.5rem' }}>
        <span style={{
          background: 'var(--accent-glow)',
          color: 'var(--accent-primary)',
          padding: '0.4rem 1.1rem',
          borderRadius: '20px',
          fontSize: '0.78rem',
          fontWeight: '700',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          display: 'inline-block',
          border: '1px solid var(--border-subtle)',
        }}>
          ✦ Powered by Google Gemini AI
        </span>
      </div>

      <h1 className="animate-fade-in" style={{
        fontSize: 'clamp(2rem, 5vw, 3.4rem)',
        fontWeight: '900',
        lineHeight: '1.15',
        margin: '0 0 1.25rem 0',
        color: 'var(--text-heading)',
        letterSpacing: '-0.03em',
      }}>
        Ace Your Next Interview{' '}
        <span style={{
          background: 'var(--accent-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          with AI Coaching
        </span>
      </h1>

      <p className="animate-fade-in" style={{
        fontSize: '1.1rem',
        color: 'var(--text-secondary)',
        lineHeight: '1.7',
        maxWidth: '620px',
        margin: '0 auto 2.5rem auto',
      }}>
        Upload your resume, practice with an adaptive AI interviewer that calibrates to your skills, and get instant executive feedback reports to lock down your target offer.
      </p>

      <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        {isLoggedIn ? (
          <>
            <Link
              to="/dashboard"
              className="btn btn-primary"
              style={{
                padding: '0.85rem 2.2rem',
                fontSize: '1rem',
                background: 'var(--accent-gradient)',
                color: '#fff',
                borderRadius: '10px',
                fontWeight: '700',
                textDecoration: 'none',
                boxShadow: '0 4px 20px var(--accent-glow-strong)',
              }}
            >
              Go to Dashboard 📊
            </Link>
            <Link
              to="/upload"
              className="btn btn-outline"
              style={{
                padding: '0.85rem 2.2rem',
                fontSize: '1rem',
                borderRadius: '10px',
                textDecoration: 'none',
              }}
            >
              Start New Interview 🚀
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="btn btn-primary"
              style={{
                padding: '0.85rem 2.2rem',
                fontSize: '1rem',
                background: 'var(--accent-gradient)',
                color: '#fff',
                borderRadius: '10px',
                fontWeight: '700',
                textDecoration: 'none',
                boxShadow: '0 4px 20px var(--accent-glow-strong)',
              }}
            >
              Get Started — Free 🚀
            </Link>
            <Link
              to="/login"
              className="btn btn-outline"
              style={{
                padding: '0.85rem 2.2rem',
                fontSize: '1rem',
                borderRadius: '10px',
                textDecoration: 'none',
              }}
            >
              Sign In
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
