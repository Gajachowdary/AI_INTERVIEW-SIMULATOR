import React from 'react';
import HeroSection from '../components/HeroSection';
import FeaturesSection from '../components/FeaturesSection';
import WorkflowSection from '../components/WorkflowSection';
import CTASection from '../components/CTASection';

export default function Home() {
  const isLoggedIn = !!localStorage.getItem('token');

  return (
    <div style={{ paddingBottom: '4rem' }}>
      {/* Hero Section */}
      <HeroSection isLoggedIn={isLoggedIn} />

      {/* Core Features */}
      <FeaturesSection />

      {/* Step by Step System Workflow */}
      <WorkflowSection isLoggedIn={isLoggedIn} />

      {/* Call to Action Banner */}
      <CTASection isLoggedIn={isLoggedIn} />
    </div>
  );
}
