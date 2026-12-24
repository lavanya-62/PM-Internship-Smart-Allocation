
import { useState } from 'react';
import Dashboard from './Dashboard';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('Checking login...');

    try {
      const response = await fetch('https://pm-internship-smart-allocation-p1d5.onrender.com/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      setLoggedIn(true);
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loggedIn) {
    return <Dashboard email={email} />;
  }

  return (
    <div className="login-page">

      <div className="login-left">

        <div className="login-brand">
          <span className="brand-icon">🇮🇳</span>
          <div>
            <h3>PM Internship Scheme</h3>
            <p>Connecting Talent with Opportunity</p>
          </div>
        </div>

        <div className="login-hero">
          <span className="hero-tag">YOUR FUTURE STARTS HERE</span>

          <h1>
            PM Internship
            <span>Smart Allocation</span>
          </h1>

          <p className="hero-description">
            Discover meaningful internship opportunities
            and take the next step towards building your career.
          </p>

          <div className="login-features">
            <div className="feature-card">
              <span>💼</span>
              <h4>Explore Internships</h4>
              <p>Find opportunities</p>
            </div>

            <div className="feature-card">
              <span>🤖</span>
              <h4>AI Recommendations</h4>
              <p>Smart matching</p>
            </div>

            <div className="feature-card">
              <span>📈</span>
              <h4>Build Your Career</h4>
              <p>Grow your skills</p>
            </div>
          </div>
        </div>

        <div className="login-footer">
          Intern Today. Innovate Tomorrow.
        </div>

      </div>

      <div className="login-right">

        <form className="login-card" onSubmit={handleLogin}>

          <div className="login-logo">PM</div>

          <h2>Welcome Back!</h2>
          <p className="login-subtitle">
            Login to access your Candidate Portal
          </p>

          <div className="login-role">
            <span>👤</span>
            Candidate Portal
          </div>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="login-button">
            Login to Portal →
          </button>

          {message && (
            <p className="login-message">{message}</p>
          )}

          <div className="login-bottom">
            <span>Secure Candidate Access</span>
            <span>PM Internship Scheme</span>
          </div>

        </form>

      </div>

    </div>
  );
}

export default Login;
