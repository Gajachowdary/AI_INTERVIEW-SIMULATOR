import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useTheme } from './context/ThemeContext';

// Lazy-loaded pages for route-level code splitting
const Home = lazy(() => import('./pages/Home'));
const LoginSignup = lazy(() => import('./pages/LoginSignup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ResumeUpload = lazy(() => import('./pages/ResumeUpload'));
const InterviewScreen = lazy(() => import('./pages/InterviewScreen'));
const Report = lazy(() => import('./pages/Report'));
const Stats = lazy(() => import('./pages/Stats'));
const Profile = lazy(() => import('./pages/Profile'));
const FeedbackHistory = lazy(() => import('./pages/FeedbackHistory'));
import './index.css';

import { useLock } from './context/LockContext';

function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isInterviewLocked, lockInterview, unlockInterview } = useLock();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = (e) => {
    if (isInterviewLocked) {
      e.preventDefault();
      return;
    }
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('userName');
    navigate('/');
  };

  const handleNavClick = (e, targetPath) => {
    if (isInterviewLocked) {
      e.preventDefault();
      return;
    }
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    if (targetPath) {
      navigate(targetPath);
    }
  };

  const localToken = localStorage.getItem('token');
  const localEmail = localStorage.getItem('email');
  const localName = localStorage.getItem('userName') || (localEmail ? localEmail.split('@')[0] : '');

  const isAuthenticated = !!localToken;
  const name = localName;
  const email = localEmail || '';
  const initial = name ? name.charAt(0).toUpperCase() : '';

  const lockProps = isInterviewLocked
    ? {
        style: { opacity: 0.5, cursor: 'not-allowed', textDecoration: 'none' },
        title: 'Finish or Exit the interview to access this page.',
      }
    : {};

  const NavItem = ({ to, icon, label, className }) => (
    <Link
      to={to}
      className={className}
      onClick={(e) => handleNavClick(e)}
      {...lockProps}
    >
      {icon} {label} {isInterviewLocked && '🔒'}
    </Link>
  );

  const DropdownBtn = ({ to, icon, label, isDanger }) => (
    <button
      className={`dropdown-item ${isDanger ? 'dropdown-item-danger' : ''}`}
      onClick={(e) => isDanger ? handleLogout(e) : handleNavClick(e, to)}
      {...lockProps}
    >
      <span className="dropdown-item-icon">{icon}</span>
      {label} {isInterviewLocked && <span style={{ marginLeft: 'auto' }}>🔒</span>}
    </button>
  );

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand" onClick={(e) => { if (isInterviewLocked) e.preventDefault(); }}>
        ✦ AI Coach
      </Link>

      <div className="nav-links">
        {/* Inline Navigation Items (when logged in) */}
        {isAuthenticated && (
          <div className={`navbar-menu-items${mobileMenuOpen ? ' open' : ''}`}>
            <NavItem to="/dashboard" icon="📊" label="Dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`} />
            <NavItem to="/stats" icon="📈" label="Stats" className={`nav-item ${location.pathname === '/stats' ? 'active' : ''}`} />
            <NavItem to="/feedback" icon="📋" label="Feedback" className={`nav-item ${location.pathname === '/feedback' ? 'active' : ''}`} />
            <NavItem to="/profile" icon="👤" label="Profile" className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`} />
          </div>
        )}

        {/* Hamburger Menu Button (mobile only) */}
        {isAuthenticated && (
          <button
            className="hamburger-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        )}

        {/* Theme Toggle */}
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          <span className="icon">
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </span>
        </button>

        {/* User Profile & Dropdown (logged in) */}
        {isAuthenticated ? (
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button
              className="user-profile-btn"
              data-open={dropdownOpen}
              onClick={() => setDropdownOpen(!dropdownOpen)}
              id="user-profile-button"
            >
              <span className="user-avatar">{initial}</span>
              <span className="user-name">{name}</span>
              <span className="user-chevron">▼</span>
            </button>

            {dropdownOpen && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-header-name">{name}</div>
                  <div className="dropdown-header-email">{email}</div>
                </div>

                <DropdownBtn to="/" icon="🏠" label="Home" />
                <DropdownBtn to="/dashboard" icon="📊" label="Dashboard" />
                <DropdownBtn to="/stats" icon="📈" label="Interview Stats" />
                <DropdownBtn to="/feedback" icon="📋" label="Feedback History" />
                <DropdownBtn to="/profile" icon="👤" label="Personal Info" />
                <DropdownBtn to="/upload" icon="📄" label="Upload Resume" />

                <div className="dropdown-divider" />

                <DropdownBtn to="/" icon="⏻" label="Log Out" isDanger={true} />
              </div>
            )}
          </div>
        ) : (
          /* Login link for non-authenticated users */
          <Link
            to="/login"
            className="btn btn-outline"
            style={{
              padding: '0.45rem 1.1rem',
              fontSize: '0.88rem',
              borderRadius: '8px',
              textDecoration: 'none',
            }}
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
      <div className="app-container">
        <Navbar />
        <main className="container animate-fade-in">
          <Suspense fallback={
            <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
                <span style={{ color: 'var(--accent-primary)', fontSize: '0.95rem', fontWeight: '600' }}>Loading...</span>
              </div>
            </div>
          }>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<LoginSignup />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/upload" element={<ResumeUpload />} />
              <Route path="/interview" element={<InterviewScreen />} />
              <Route path="/report" element={<Report />} />
              <Route path="/stats" element={<Stats />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/feedback" element={<FeedbackHistory />} />
            </Routes>
          </Suspense>
        </main>
      </div>
  );
}

export default App;
