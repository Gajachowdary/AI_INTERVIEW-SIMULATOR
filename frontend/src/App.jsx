import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import LoginSignup from './pages/LoginSignup';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './pages/ResumeUpload';
import InterviewScreen from './pages/InterviewScreen';
import Report from './pages/Report';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <Link to="/" className="nav-brand">AI Coach</Link>
          <div className="nav-links">
            {localStorage.getItem('token') && (
              <button 
                className="btn btn-outline" 
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('email');
                  window.location.href = '/';
                }}
              >
                Logout
              </button>
            )}
          </div>
        </nav>
        <main className="container animate-fade-in">
          <Routes>
            <Route path="/" element={<LoginSignup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<ResumeUpload />} />
            <Route path="/interview" element={<InterviewScreen />} />
            <Route path="/report" element={<Report />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
