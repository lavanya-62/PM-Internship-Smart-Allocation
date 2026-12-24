
import { useState } from 'react';
import './CompanyRegister.css';

function CompanyRegister({ onLoginClick }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    company_name: '',
    industry: ''
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        'https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setMessage(data.message);

      setFormData({
        name: '',
        email: '',
        password: '',
        company_name: '',
        industry: ''
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="company-register-page">

      <div className="register-visual">

        <div className="register-brand">
          <div className="register-brand-icon">✦</div>
          <span>PM Internship Scheme</span>
        </div>

        <div className="register-visual-content">
          <span className="register-tag">PARTNER WITH US</span>

          <h1>
            Build Talent.
            <br />
            Create <span>Opportunities.</span>
          </h1>

          <p>
            Join our internship ecosystem and connect your
            organization with talented young professionals.
          </p>

          <div className="register-illustration">
            <svg
              viewBox="0 0 520 340"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Modern office building illustration"
            >
              <circle cx="260" cy="165" r="145" fill="#ffffff" opacity=".07" />
              <circle cx="260" cy="165" r="112" fill="#ffffff" opacity=".06" />

              <path
                d="M75 290 H445"
                stroke="#dceaff"
                strokeWidth="4"
                strokeLinecap="round"
                opacity=".7"
              />

              <rect x="125" y="115" width="175" height="175" rx="8" fill="#e9f1ff" />
              <rect x="145" y="135" width="135" height="155" rx="3" fill="#b7d0f7" />

              <rect x="165" y="155" width="35" height="38" rx="3" fill="#426ca8" />
              <rect x="225" y="155" width="35" height="38" rx="3" fill="#426ca8" />
              <rect x="165" y="210" width="35" height="38" rx="3" fill="#426ca8" />
              <rect x="225" y="210" width="35" height="38" rx="3" fill="#426ca8" />

              <rect x="300" y="75" width="95" height="215" rx="7" fill="#ffffff" />
              <rect x="315" y="92" width="65" height="180" rx="3" fill="#d1e2ff" />

              <rect x="327" y="108" width="18" height="25" rx="2" fill="#527db7" />
              <rect x="353" y="108" width="18" height="25" rx="2" fill="#527db7" />
              <rect x="327" y="148" width="18" height="25" rx="2" fill="#527db7" />
              <rect x="353" y="148" width="18" height="25" rx="2" fill="#527db7" />
              <rect x="327" y="188" width="18" height="25" rx="2" fill="#527db7" />
              <rect x="353" y="188" width="18" height="25" rx="2" fill="#527db7" />

              <rect x="340" y="230" width="30" height="60" rx="3" fill="#426ca8" />

              <path d="M110 290 L110 260 L125 260" stroke="#dceaff" strokeWidth="4" fill="none" />
              <path d="M395 290 L395 260 L415 260" stroke="#dceaff" strokeWidth="4" fill="none" />

              <circle cx="90" cy="105" r="13" fill="#86d6d0" />
              <circle cx="425" cy="125" r="10" fill="#86d6d0" />
              <path d="M90 65 V85 M80 75 H100" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
              <path d="M425 85 V105 M415 95 H435" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />

              <rect x="195" y="35" width="105" height="42" rx="21" fill="#ffffff" opacity=".95" />
              <text x="247" y="61" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#254b82">
                YOUR FUTURE
              </text>
            </svg>
          </div>

          <div className="register-benefits">
            <div>✓ Connect with emerging talent</div>
            <div>✓ Manage internship opportunities</div>
            <div>✓ Make smarter allocation decisions</div>
          </div>
        </div>

        <div className="register-visual-footer">
          Empowering careers through meaningful opportunities.
        </div>
      </div>

      <div className="register-form-side">

        <div className="register-form-card">

          <div className="register-mobile-brand">
            ✦ PM Internship Scheme
          </div>

          <div className="register-heading">
            <span className="register-step">COMPANY ACCOUNT</span>
            <h2>Create your account</h2>
            <p>Enter your company details to get started.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="register-fields">

              <div className="register-field">
                <label>Admin Name</label>
                <input
                  name="name"
                  placeholder="Enter admin name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Company Name</label>
                <input
                  name="company_name"
                  placeholder="Enter company name"
                  value={formData.company_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field register-full-field">
                <label>Company Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="company@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Industry</label>
                <input
                  name="industry"
                  placeholder="e.g. Information Technology"
                  value={formData.industry}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            {message && (
              <div className="register-success">{message}</div>
            )}

            {error && (
              <div className="register-error">{error}</div>
            )}

            <button
              type="submit"
              className="register-submit-btn"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Company Account'}
              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="register-login-link">
            Already have an account?
            <button type="button" onClick={onLoginClick}>
              Login here
            </button>
          </div>

          <div className="register-security">
            <span>🔒</span>
            Your company information is securely submitted.
          </div>

        </div>
      </div>
    </div>
  );
}

export default CompanyRegister;
