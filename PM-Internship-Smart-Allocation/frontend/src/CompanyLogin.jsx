
import { useState } from 'react';
import './CompanyLogin.css';

function CompanyLogin({ onLoginSuccess, onRegisterClick }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        'https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      onLoginSuccess(data.company);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="company-login-page">

      {/* Left Branding Section */}
      <section className="company-login-hero">

        <div className="company-login-brand">
          <div className="company-brand-icon">PM</div>

          <div>
            <h3>PM Internship</h3>
            <p>Company Partner Portal</p>
          </div>
        </div>

        <div className="company-login-content">

          <span className="company-login-tag">
            CORPORATE PARTNER ACCESS
          </span>

          <h1>
            Build Talent.
            <span>Shape Futures.</span>
          </h1>

          <p>
            Connect with talented candidates, publish internship
            opportunities and discover the right talent through
            intelligent allocation.
          </p>

          <div className="company-login-features">

            <div>
              <span>01</span>
              <p>Manage Internship Opportunities</p>
            </div>

            <div>
              <span>02</span>
              <p>Discover Eligible Candidates</p>
            </div>

            <div>
              <span>03</span>
              <p>Smart Candidate Allocation</p>
            </div>

          </div>

        </div>

        <p className="company-login-footer">
          Empowering Companies. Enabling Careers.
        </p>

      </section>

      {/* Right Login Section */}
      <section className="company-login-form-area">

        <form
          className="company-login-card"
          onSubmit={handleSubmit}
        >

          <div className="company-login-icon">
            🏢
          </div>

          <span className="company-welcome-label">
            WELCOME BACK
          </span>

          <h2>Company Login</h2>

          <p className="company-login-subtitle">
            Sign in to access your company dashboard.
          </p>

          <label>Company Email Address</label>

          <input
            type="email"
            placeholder="Enter your company email"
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

          {error && (
            <p className="company-login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="company-login-submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Access Dashboard →'}
          </button>

          <div className="company-login-divider">
            <span>NEW TO THE PLATFORM?</span>
          </div>

          <p className="company-register-text">
            Don't have a company account?
          </p>

          <button
            type="button"
            className="company-register-link"
            onClick={onRegisterClick}
          >
            Create Company Account →
          </button>

          <p className="company-login-secure">
            🔒 Secure Company Access
          </p>

        </form>

      </section>

    </div>
  );
}

export default CompanyLogin;
