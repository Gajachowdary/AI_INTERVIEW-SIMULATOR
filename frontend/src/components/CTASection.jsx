import React from 'react';
import { Link } from 'react-router-dom';

export default function CTASection({ isLoggedIn }) {
  return (
    <section style={{
      textAlign: 'center',
      padding: '3rem 2rem',
      borderRadius: '18px',
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      boxShadow: 'var(--shadow-lg)',
      marginTop: '1rem',
    }}>
      <h2 style={{
        fontSize: '1.6rem',
        fontWeight: '800',
        margin: '0 0 0.6rem 0',
        color: 'var(--text-heading)',
      }}>
        Ready to transform your interview skills?
      </h2>
      <p style={{
        color: 'var(--text-secondary)',
        fontSize: '0.95rem',
        maxWidth: '480px',
        margin: '0 auto 1.75rem auto',
        lineHeight: '1.6',
      }}>
        Join thousands of candidates who improved their performance with AI-powered mock interviews.
      </p>
      <Link
        to={isLoggedIn ? '/upload' : '/login'}
        className="btn btn-primary"
        style={{
          padding: '0.9rem 2.5rem',
          fontSize: '1.05rem',
          background: 'var(--accent-gradient)',
          color: '#fff',
          borderRadius: '10px',
          fontWeight: '700',
          textDecoration: 'none',
          boxShadow: '0 4px 24px var(--accent-glow-strong)',
        }}
      >
        {isLoggedIn ? 'Start New Interview →' : 'Start Practicing Now →'}
      </Link>
    </section>
  );
}
