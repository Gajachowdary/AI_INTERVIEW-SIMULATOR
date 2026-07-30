import React from 'react';

const featureCards = [
  {
    icon: '🎯',
    title: 'AI-Powered Questions',
    desc: 'Our Gemini AI reads your resume and generates hyper-relevant questions tailored to your target role, skills, and experience level.',
  },
  {
    icon: '🎙️',
    title: 'Voice & Video Interview',
    desc: 'Practice with real-time voice interaction and webcam monitoring — just like a real interview, with AI-driven follow-ups.',
  },
  {
    icon: '📊',
    title: 'Instant Feedback Reports',
    desc: 'Receive detailed scoring on each answer, body language insights, and personalized improvement suggestions after every session.',
  },
];

export default function FeaturesSection() {
  return (
    <section style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '1.5rem',
      padding: '1.5rem 0 3rem 0',
    }}>
      {featureCards.map((f, i) => (
        <div
          key={i}
          className="card hover-glow animate-fade-in"
          style={{
            borderRadius: '16px',
            padding: '2rem 1.75rem',
            animationDelay: `${i * 0.1}s`,
            animationFillMode: 'backwards',
          }}
        >
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            background: 'var(--accent-glow)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            marginBottom: '1.25rem',
            border: '1px solid var(--border-subtle)',
          }}>
            {f.icon}
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', margin: '0 0 0.5rem 0' }}>{f.title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>{f.desc}</p>
        </div>
      ))}
    </section>
  );
}
