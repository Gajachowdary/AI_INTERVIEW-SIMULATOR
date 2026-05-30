import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useTheme } from './context/ThemeContext';
import Home from './pages/Home';
import LoginSignup from './pages/LoginSignup';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './pages/ResumeUpload';
import InterviewScreen from './pages/InterviewScreen';
import Report from './pages/Report';
import Stats from './pages/Stats';
import Profile from './pages/Profile';
import FeedbackHistory from './pages/FeedbackHistory';
import './index.css';

function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email') || '';
  const name = localStorage.getItem('userName') || email.split('@')[0] || 'User';
  const initial = name.charAt(0).toUpperCase();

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

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('userName');
    setDropdownOpen(false);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        ✦ AI Coach
      </Link>

      <div className="nav-links">
        {/* Inline Navigation Items (when logged in) */}
        {token && (
          <div className="navbar-menu-items">
            <Link to="/dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
              📊 Dashboard
            </Link>
            <Link to="/stats" className={`nav-item ${location.pathname === '/stats' ? 'active' : ''}`}>
              📈 Stats
            </Link>
            <Link to="/feedback" className={`nav-item ${location.pathname === '/feedback' ? 'active' : ''}`}>
              📋 Feedback
            </Link>
            <Link to="/profile" className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`}>
              👤 Profile
            </Link>
          </div>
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
        {token ? (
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

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/');
                  }}
                >
                  <span className="dropdown-item-icon">🏠</span>
                  Home
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/dashboard');
                  }}
                >
                  <span className="dropdown-item-icon">📊</span>
                  Dashboard
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/stats');
                  }}
                >
                  <span className="dropdown-item-icon">📈</span>
                  Interview Stats
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/feedback');
                  }}
                >
                  <span className="dropdown-item-icon">📋</span>
                  Feedback History
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile');
                  }}
                >
                  <span className="dropdown-item-icon">👤</span>
                  Personal Info
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/upload');
                  }}
                >
                  <span className="dropdown-item-icon">📄</span>
                  Upload Resume
                </button>

                <div className="dropdown-divider" />

                <button
                  className="dropdown-item dropdown-item-danger"
                  onClick={handleLogout}
                  id="logout-button"
                >
                  <span className="dropdown-item-icon">⏻</span>
                  Log Out
                </button>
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
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="container animate-fade-in">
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
        </main>
      </div>
    </Router>
  );
}

export default App;
