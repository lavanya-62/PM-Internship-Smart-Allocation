
import { useState } from 'react';

import Login from './Login';
import CompanyLogin from './CompanyLogin';
import CompanyRegister from './CompanyRegister';
import CompanyDashboard from './CompanyDashboard';

import './App.css';
import './Registration.css';
import './AccountSelection.css';

function App() {
  const [userType, setUserType] = useState('');
  const [page, setPage] = useState('register');
  const [company, setCompany] = useState(null);

  // COMPANY DASHBOARD
  if (company) {
    return (
      <CompanyDashboard
        company={company}
        onLogout={() => {
          setCompany(null);
          setUserType('');
          setPage('register');
        }}
      />
    );
  }

  // CANDIDATE LOGIN
  if (userType === 'candidate' && page === 'login') {
    return (
      <Login
        onRegisterClick={() => setPage('register')}
      />
    );
  }

  // CANDIDATE REGISTRATION
  if (userType === 'candidate') {
    return (
      <Registration
        onSuccess={() => setPage('login')}
        onSwitchAccount={() => {
          setUserType('');
          setPage('register');
        }}
      />
    );
  }

  // COMPANY LOGIN
  if (userType === 'company' && page === 'login') {
    return (
      <CompanyLogin
        onLoginSuccess={(data) => setCompany(data)}
        onRegisterClick={() => setPage('register')}
      />
    );
  }

  // COMPANY REGISTRATION
  if (userType === 'company') {
    return (
      <CompanyRegister
        onLoginClick={() => setPage('login')}
      />
    );
  }

  // FIRST PAGE - ACCOUNT SELECTION
  return (
    <div className="account-selection-page">

      <div className="account-selection-container">

        {/* BRANDING */}
        <div className="selection-brand">

          <div className="selection-brand-icon">
            ✦
          </div>

          <div>
            <h3>PM Internship Scheme</h3>
            <p>Smart Allocation Platform</p>
          </div>

        </div>

        {/* MAIN CONTENT */}
        <div className="selection-content">

          {/* LEFT SECTION */}
          <div className="selection-left">

            <span className="selection-tag">
              WELCOME TO YOUR FUTURE
            </span>

            <h1>
              Connecting
              <span> Talent </span>
              with
              <br />
              <span>Opportunity.</span>
            </h1>

            <p>
              Discover meaningful internship opportunities.
              Build your career or find the right talent for
              your organization through smart allocation.
            </p>

            <div className="selection-features">

              <div>✦ Smart Internship Matching</div>

              <div>✦ Skill-Based Recommendations</div>

              <div>✦ Transparent Allocation</div>

            </div>

            {/* ILLUSTRATION */}
            <div className="selection-art">

              <svg
                viewBox="0 0 480 300"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="People collaborating around career opportunities"
              >

                <circle
                  cx="240"
                  cy="145"
                  r="125"
                  fill="#ffffff"
                  opacity=".06"
                />

                <circle
                  cx="240"
                  cy="145"
                  r="92"
                  fill="#ffffff"
                  opacity=".06"
                />

                {/* CENTRAL SCREEN */}
                <rect
                  x="145"
                  y="65"
                  width="190"
                  height="145"
                  rx="13"
                  fill="#eaf1ff"
                />

                <rect
                  x="160"
                  y="80"
                  width="160"
                  height="115"
                  rx="7"
                  fill="#c9dcfb"
                />

                <rect
                  x="177"
                  y="98"
                  width="55"
                  height="8"
                  rx="4"
                  fill="#5279b7"
                />

                <rect
                  x="177"
                  y="116"
                  width="110"
                  height="5"
                  rx="2"
                  fill="#91add9"
                />

                <rect
                  x="177"
                  y="130"
                  width="95"
                  height="5"
                  rx="2"
                  fill="#91add9"
                />

                <rect
                  x="177"
                  y="150"
                  width="42"
                  height="30"
                  rx="5"
                  fill="#4778bd"
                />

                <rect
                  x="228"
                  y="150"
                  width="42"
                  height="30"
                  rx="5"
                  fill="#78bfc5"
                />

                <rect
                  x="279"
                  y="150"
                  width="25"
                  height="30"
                  rx="5"
                  fill="#927bd0"
                />

                <path
                  d="M220 210 L220 230 H260 V210"
                  fill="#d7e5fb"
                />

                <rect
                  x="185"
                  y="230"
                  width="110"
                  height="9"
                  rx="4"
                  fill="#ffffff"
                />

                {/* LEFT PERSON */}
                <circle
                  cx="100"
                  cy="140"
                  r="23"
                  fill="#f1c5a5"
                />

                <path
                  d="M77 138 Q78 102 105 112 Q125 117 123 141 Q109 128 77 138"
                  fill="#263d69"
                />

                <path
                  d="M67 225 Q68 170 100 170 Q135 170 138 225"
                  fill="#80d2ca"
                />

                <path
                  d="M80 225 L80 255 M122 225 L122 255"
                  stroke="#dceaff"
                  strokeWidth="9"
                  strokeLinecap="round"
                />

                {/* RIGHT PERSON */}
                <circle
                  cx="380"
                  cy="140"
                  r="23"
                  fill="#dca987"
                />

                <path
                  d="M357 138 Q356 106 380 108 Q406 108 404 141 Q386 124 357 138"
                  fill="#202f55"
                />

                <path
                  d="M342 225 Q343 170 380 170 Q414 170 418 225"
                  fill="#9a8ad8"
                />

                <path
                  d="M356 225 L356 255 M404 225 L404 255"
                  stroke="#dceaff"
                  strokeWidth="9"
                  strokeLinecap="round"
                />

                {/* DECORATION */}
                <circle
                  cx="240"
                  cy="35"
                  r="13"
                  fill="#86ded5"
                />

                <circle
                  cx="420"
                  cy="65"
                  r="8"
                  fill="#86ded5"
                />

                <circle
                  cx="65"
                  cy="65"
                  r="7"
                  fill="#86ded5"
                />

              </svg>

            </div>

          </div>

          {/* RIGHT SECTION */}
          <div className="selection-right">

            <div className="selection-card-heading">

              <span>GET STARTED</span>

              <h2>Choose your portal</h2>

              <p>
                Select your account type to continue.
              </p>

            </div>

            {/* CANDIDATE CARD */}
            <button
              className="account-option candidate-option"
              onClick={() => {
                setUserType('candidate');
                setPage('register');
              }}
            >

              <div className="account-option-icon candidate-icon">
                🎓
              </div>

              <div className="account-option-details">

                <h3>Candidate</h3>

                <p>
                  Discover internships, receive smart
                  recommendations and track applications.
                </p>

                <span className="account-option-link">
                  Enter Candidate Portal →
                </span>

              </div>

              <div className="account-option-arrow">
                →
              </div>

            </button>

            {/* COMPANY CARD */}
            <button
              className="account-option company-option"
              onClick={() => {
                setUserType('company');
                setPage('register');
              }}
            >

              <div className="account-option-icon company-icon">
                🏢
              </div>

              <div className="account-option-details">

                <h3>Company</h3>

                <p>
                  Post internships, manage applicants and
                  allocate candidates efficiently.
                </p>

                <span className="account-option-link">
                  Enter Company Portal →
                </span>

              </div>

              <div className="account-option-arrow">
                →
              </div>

            </button>

            <div className="selection-security">
              🔒 Secure access for candidates and companies
            </div>

          </div>

        </div>

        {/* FOOTER */}
        <div className="selection-footer">

          <span>
            PM INTERNSHIP SMART ALLOCATION
          </span>

          <span>
            Empowering Careers · Building Opportunities
          </span>

        </div>

      </div>

    </div>
  );
}


// CANDIDATE REGISTRATION COMPONENT
function Registration({ onSuccess, onSwitchAccount }) {

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    education: '',
    skills: '',
    preferred_location: ''
  });

  const [message, setMessage] = useState('');

  // UPDATE FORM FIELDS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // PROFILE COMPLETION
  const completedFields = Object.values(form).filter(
    value => value.trim() !== ''
  ).length;

  const progress = Math.round(
    (completedFields / 6) * 100
  );

  // REGISTER CANDIDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('Registering...');

    try {
      const response = await fetch(
        'https://pm-internship-smart-allocation-p1d5.onrender.com/api/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      alert('Registration successful! Please login.');

      onSuccess();

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="nextgen-register">

      {/* LEFT BRANDING SECTION */}
      <section className="register-hero">

        <div className="nextgen-brand">

          <span>🇮🇳</span>

          <div>
            <h3>PM Internship Scheme</h3>
            <p>Smart Allocation Platform</p>
          </div>

        </div>

        <div className="hero-content">

          <span className="hero-tag">
            YOUR FUTURE STARTS HERE
          </span>

          <h1>
            Learn. Grow.
            <span>Innovate.</span>
          </h1>

          <p>
            Join India's internship initiative and discover
            opportunities that match your skills and ambitions.
          </p>

          <div className="hero-benefits">

            <div>🚀 Explore Internship Opportunities</div>

            <div>🤖 Get AI-Based Recommendations</div>

            <div>📈 Accelerate Your Career Growth</div>

          </div>

        </div>

        <div className="hero-bottom">
          Intern Today... Innovate Tomorrow...
        </div>

      </section>

      {/* REGISTRATION FORM */}
      <section className="register-form-area">

        <form
          className="nextgen-register-card"
          onSubmit={handleSubmit}
        >

          <div className="register-icon">
            👤＋
          </div>

          <h2>Candidate Registration</h2>

          <p className="register-subtitle">
            Create your account and start your journey
          </p>

          {/* PROFILE COMPLETION */}
          <div className="profile-progress">

            <div className="progress-heading">
              <span>Profile Completion</span>
              <strong>{progress}%</strong>
            </div>

            <div className="progress-track">

              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />

            </div>

            <small>
              {completedFields} of 6 fields completed
            </small>

          </div>

          {/* INPUT FIELDS */}
          <div className="register-input-grid">

            <input
              name="name"
              type="text"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              name="email"
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              name="password"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <input
              name="education"
              type="text"
              placeholder="Education"
              value={form.education}
              onChange={handleChange}
              required
            />

            <input
              name="skills"
              type="text"
              placeholder="Skills (Java, Python, SQL)"
              value={form.skills}
              onChange={handleChange}
              required
              className="register-full-width"
            />

            <input
              name="preferred_location"
              type="text"
              placeholder="Preferred Location"
              value={form.preferred_location}
              onChange={handleChange}
              required
              className="register-full-width"
            />

          </div>

          <button
            type="submit"
            className="nextgen-submit"
          >
            Create My Account →
          </button>

          {message && (
            <p className="register-message">
              {message}
            </p>
          )}

          <div className="register-divider">
            <span>YOUR JOURNEY STARTS HERE</span>
          </div>

          {/* NAVIGATION */}
          <div className="register-links">

            <button
              type="button"
              onClick={onSwitchAccount}
            >
              ← Back to Account Selection
            </button>

            <p>
              Already registered?

              <button
                type="button"
                onClick={onSuccess}
              >
                Login Here →
              </button>
            </p>

          </div>

        </form>

      </section>

    </div>
  );
}

export default App;
