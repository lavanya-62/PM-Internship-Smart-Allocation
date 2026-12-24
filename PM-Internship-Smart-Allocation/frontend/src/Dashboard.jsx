
import { useEffect, useState } from 'react';
import './Dashboard.css';

function Dashboard({ email }) {
  const [profile, setProfile] = useState(null);
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [internshipError, setInternshipError] = useState('');
  const [applicationError, setApplicationError] = useState('');
  const [recommendationError, setRecommendationError] = useState('');
  const [applyingId, setApplyingId] = useState(null);

   useEffect(() => {
  fetch(`https://pm-internship-smart-allocation-p1d5.onrender.com/api/profile/${encodeURIComponent(email)}`)
    .then(response => {
      if (!response.ok) {
        throw new Error('Unable to load candidate profile');
      }
      return response.json();
    })
    .then(data => setProfile(data))
    .catch(err => setError(err.message));
}, [email]);

  useEffect(() => {
    fetch('https://pm-internship-smart-allocation-p1d5.onrender.com/api/internships')
      .then(response => {
        if (!response.ok) throw new Error('Unable to load internships');
        return response.json();
      })
      .then(data => setInternships(data))
      .catch(err => setInternshipError(err.message));
  }, []);

  const fetchApplications = async candidateId => {
    try {
      const response = await fetch(
        `https://pm-internship-smart-allocation-p1d5.onrender.com/api/applications/${candidateId}`
      );
      if (!response.ok) throw new Error('Unable to load applications');

      const data = await response.json();
      setApplications(data);
      setApplicationError('');
    } catch (err) {
      setApplicationError(err.message);
    }
  };

  const fetchRecommendations = async candidateId => {
    try {
      const response = await fetch(
        `https://pm-internship-smart-allocation-p1d5.onrender.com/api/recommendations/${candidateId}`
      );
      if (!response.ok) throw new Error('Unable to load recommendations');

      const data = await response.json();
      setRecommendations(data);
      setRecommendationError('');
    } catch (err) {
      setRecommendationError(err.message);
    }
  };

  useEffect(() => {
    if (profile) {
      fetchApplications(profile.candidate_id);
      fetchRecommendations(profile.candidate_id);
    }
  }, [profile]);

  const handleApply = async internshipId => {
    setApplyingId(internshipId);

    try {
      const response = await fetch('https://pm-internship-smart-allocation-p1d5.onrender.com/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_id: profile.candidate_id,
          internship_id: internshipId
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Application failed');

      alert(data.message);
      await fetchApplications(profile.candidate_id);
    } catch (err) {
      alert(err.message);
    } finally {
      setApplyingId(null);
    }
  };

  const handleLogout = () => window.location.reload();

  if (error) return <p>{error}</p>;
  if (!profile) return <p>Loading your dashboard...</p>;

  const getStatus = application =>
    String(
      application.allocation_status ||
      application.status ||
      'Pending'
    ).trim().toLowerCase();

  const pendingCount = applications.filter(
    item => getStatus(item) === 'pending'
  ).length;

  const allocatedCount = applications.filter(
    item => getStatus(item) === 'allocated'
  ).length;

  const notAllocatedCount = applications.filter(
    item => getStatus(item) === 'not allocated'
  ).length;

  const filteredInternships = internships.filter(item =>
    `${item.title} ${item.company_name} ${item.eligibility}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const menuItems = [
    { id: 'dashboard', icon: '▦', label: 'Dashboard' },
    { id: 'profile', icon: '◉', label: 'My Profile' },
    { id: 'internships', icon: '▣', label: 'Internships' },
    { id: 'recommendations', icon: '✦', label: 'AI Recommendations' },
    { id: 'applications', icon: '▤', label: 'My Applications' },
    { id: 'allocation', icon: '◷', label: 'Allocation Status' }
  ];

  const changeSection = section => {
    setActiveSection(section);
    setSearchTerm('');
  };

  const alreadyApplied = internship =>
    applications.some(
      application =>
        application.internship_title === internship.title &&
        application.company_name === internship.company_name
    );

  return (
    <div className="portal-shell">

      {/* LEFT SIDEBAR */}
      <aside className="portal-sidebar">
        <div className="portal-brand">
          <div className="brand-symbol">PM</div>
          <div>
            <h2>PM Internship</h2>
            <span>SMART ALLOCATION</span>
          </div>
        </div>

        <p className="sidebar-caption">MAIN MENU</p>

        <nav className="sidebar-menu">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={activeSection === item.id ? 'menu-link selected' : 'menu-link'}
              onClick={() => changeSection(item.id)}
            >
              <span className="menu-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span>✦</span>
            <div>
              <strong>Career starts here</strong>
              <small>Find your opportunity</small>
            </div>
          </div>

          <button className="logout-link" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="portal-main">

        {/* TOP BAR */}
        <header className="portal-topbar">
          <div className="topbar-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search internships, companies..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onFocus={() => setActiveSection('internships')}
            />
          </div>

          <div className="topbar-right">
            <span className="portal-notification">♧</span>
            <div className="candidate-avatar">
              {profile.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="candidate-top-info">
              <strong>{profile.name}</strong>
              <small>Candidate</small>
            </div>
          </div>
        </header>

        {/* CATEGORY NAVIGATION */}
        <nav className="category-navigation">
          {[
            { id: 'dashboard', label: 'Overview' },
            { id: 'internships', label: 'Internship Opportunities' },
            { id: 'recommendations', label: 'Recommended' },
            { id: 'applications', label: 'My Applications' }
          ].map(item => (
            <button
              key={item.id}
              className={activeSection === item.id ? 'category-pill category-active' : 'category-pill'}
              onClick={() => changeSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* DASHBOARD HOME */}
        {activeSection === 'dashboard' && (
          <>
            <div className="portal-heading">
              <div>
                <span className="eyebrow">CANDIDATE WORKSPACE</span>
                <h1>Welcome back, {profile.name}!</h1>
                <p>Discover opportunities and take the next step in your career.</p>
              </div>
              <div className="heading-date">✦ Your career journey starts here</div>
            </div>

            <section className="widget-grid">

              {/* PROFILE WIDGET */}
              <article className="portal-widget profile-widget">
                <div className="widget-heading">
                  <div className="widget-title-icon">◉</div>
                  <div>
                    <h3>Academic Profile</h3>
                    <p>Your candidate information</p>
                  </div>
                  <button onClick={() => changeSection('profile')}>•••</button>
                </div>

                <div className="profile-avatar-large">
                  {profile.name?.charAt(0)?.toUpperCase()}
                </div>

                <h2 className="profile-name">{profile.name}</h2>
                <p className="profile-email">{profile.email}</p>

                <div className="widget-detail">
                  <span>Education</span>
                  <strong>{profile.education}</strong>
                </div>
                <div className="widget-detail">
                  <span>Preferred Location</span>
                  <strong>{profile.preferred_location}</strong>
                </div>
                <div className="skill-area">
                  <span>Skills</span>
                  <p>{profile.skills}</p>
                </div>

                <button className="widget-action" onClick={() => changeSection('profile')}>
                  View Full Profile →
                </button>
              </article>

              {/* APPLICATION WIDGET */}
              <article className="portal-widget">
                <div className="widget-heading">
                  <div className="widget-title-icon teal-icon">▤</div>
                  <div>
                    <h3>My Applications</h3>
                    <p>Track your internship applications</p>
                  </div>
                  <button onClick={() => changeSection('applications')}>•••</button>
                </div>

                <div className="application-total">
                  <strong>{applications.length}</strong>
                  <span>Total Applications</span>
                </div>

                <div className="mini-status-row">
                  <span className="status-dot pending-dot"></span>
                  Pending
                  <strong>{pendingCount}</strong>
                </div>
                <div className="mini-status-row">
                  <span className="status-dot allocated-dot"></span>
                  Allocated
                  <strong>{allocatedCount}</strong>
                </div>
                <div className="mini-status-row">
                  <span className="status-dot rejected-dot"></span>
                  Not Allocated
                  <strong>{notAllocatedCount}</strong>
                </div>

                <button className="widget-action" onClick={() => changeSection('applications')}>
                  View All Applications →
                </button>
              </article>

              {/* RECOMMENDATIONS WIDGET */}
              <article className="portal-widget">
                <div className="widget-heading">
                  <div className="widget-title-icon purple-icon">✦</div>
                  <div>
                    <h3>AI Recommendations</h3>
                    <p>Opportunities matched to your skills</p>
                  </div>
                  <button onClick={() => changeSection('recommendations')}>•••</button>
                </div>

                {recommendations.slice(0, 3).map(item => (
                  <div className="recommendation-row" key={item.internship_id}>
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.company_name}</small>
                    </div>
                    <span className="match-score">
                      {item.matching_score}%
                    </span>
                  </div>
                ))}

                {recommendations.length === 0 && (
                  <p className="empty-message">
                    {recommendationError || 'No recommendations available.'}
                  </p>
                )}

                <button className="widget-action" onClick={() => changeSection('recommendations')}>
                  Explore Recommendations →
                </button>
              </article>

              {/* ALLOCATION WIDGET */}
              <article className="portal-widget allocation-widget">
                <div className="widget-heading">
                  <div className="widget-title-icon blue-icon">◷</div>
                  <div>
                    <h3>Allocation Overview</h3>
                    <p>Your current application status</p>
                  </div>
                  <button onClick={() => changeSection('allocation')}>•••</button>
                </div>

                <div className="allocation-stat-grid">
                  <div className="allocation-stat">
                    <strong>{pendingCount}</strong>
                    <span>Pending</span>
                  </div>
                  <div className="allocation-stat">
                    <strong>{allocatedCount}</strong>
                    <span>Allocated</span>
                  </div>
                  <div className="allocation-stat">
                    <strong>{notAllocatedCount}</strong>
                    <span>Not Allocated</span>
                  </div>
                </div>

                <button className="widget-action" onClick={() => changeSection('allocation')}>
                  Check Allocation Status →
                </button>
              </article>

              {/* INTERNSHIP WIDGET */}
              <article className="portal-widget internship-widget">
                <div className="widget-heading">
                  <div className="widget-title-icon orange-icon">▣</div>
                  <div>
                    <h3>Explore Internships</h3>
                    <p>Available opportunities</p>
                  </div>
                  <button onClick={() => changeSection('internships')}>•••</button>
                </div>

                <div className="internship-count">
                  <strong>{internships.length}</strong>
                  <span>Opportunities available</span>
                </div>

                {internships.slice(0, 2).map(item => (
                  <div className="small-internship-row" key={item.internship_id}>
                    <span>💼</span>
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.company_name}</small>
                    </div>
                  </div>
                ))}

                <button className="widget-action" onClick={() => changeSection('internships')}>
                  Browse All Internships →
                </button>
              </article>

              {/* QUICK ACTION WIDGET */}
              <article className="portal-widget shortcut-widget">
                <div className="widget-heading">
                  <div className="widget-title-icon teal-icon">✦</div>
                  <div>
                    <h3>Quick Shortcuts</h3>
                    <p>Jump to your important sections</p>
                  </div>
                </div>

                <button className="shortcut-button" onClick={() => changeSection('internships')}>
                  <span>▣</span> Browse Internships <b>→</b>
                </button>
                <button className="shortcut-button" onClick={() => changeSection('applications')}>
                  <span>▤</span> My Applications <b>→</b>
                </button>
                <button className="shortcut-button" onClick={() => changeSection('allocation')}>
                  <span>◷</span> Allocation Status <b>→</b>
                </button>
              </article>

            </section>
          </>
        )}

        {/* PROFILE PAGE */}
        {activeSection === 'profile' && (
          <section className="content-panel">
            <span className="eyebrow">CANDIDATE DETAILS</span>
            <h1>My Profile</h1>
            <div className="detail-grid">
              <div><span>Name</span><strong>{profile.name}</strong></div>
              <div><span>Email</span><strong>{profile.email}</strong></div>
              <div><span>Education</span><strong>{profile.education}</strong></div>
              <div><span>Skills</span><strong>{profile.skills}</strong></div>
              <div><span>Preferred Location</span><strong>{profile.preferred_location}</strong></div>
            </div>
          </section>
        )}

        {/* INTERNSHIPS PAGE */}
        {activeSection === 'internships' && (
          <section className="content-panel">
            <span className="eyebrow">EXPLORE OPPORTUNITIES</span>
            <h1>Available Internships</h1>
            <p className="section-description">Discover and apply for opportunities that match your interests.</p>

            {internshipError ? <p>{internshipError}</p> :
              filteredInternships.length === 0 ? <p>No matching internships found.</p> :
              <div className="listing-grid">
                {filteredInternships.map(item => (
                  <article className="listing-card" key={item.internship_id}>
                    <div className="listing-icon">💼</div>
                    <h3>{item.title}</h3>
                    <p>{item.company_name}</p>
                    <div className="listing-detail">
                      <span>Eligibility</span>
                      <strong>{item.eligibility}</strong>
                    </div>
                    <div className="listing-detail">
                      <span>Available Seats</span>
                      <strong>{item.available_seats}</strong>
                    </div>
                    <button
                      className="primary-action"
                      onClick={() => handleApply(item.internship_id)}
                      disabled={alreadyApplied(item) || applyingId === item.internship_id}
                    >
                      {alreadyApplied(item) ? 'Already Applied' :
                        applyingId === item.internship_id ? 'Applying...' : 'Apply Now'}
                    </button>
                  </article>
                ))}
              </div>
            }
          </section>
        )}

        {/* RECOMMENDATIONS PAGE */}
        {activeSection === 'recommendations' && (
          <section className="content-panel">
            <span className="eyebrow">PERSONALISED MATCHES</span>
            <h1>AI Internship Recommendations</h1>
            <p className="section-description">Recommendations based on your education and skills.</p>

            {recommendationError ? <p>{recommendationError}</p> :
              recommendations.length === 0 ? <p>No recommendations available.</p> :
              <div className="listing-grid">
                {recommendations.map(item => (
                  <article className="listing-card" key={item.internship_id}>
                    <div className="listing-icon">✦</div>
                    <h3>{item.title}</h3>
                    <p>{item.company_name}</p>
                    <div className="large-match-score">{item.matching_score}%</div>
                    <span className="match-caption">Matching Score</span>
                    <div className="listing-detail">
                      <span>Matched Skills</span>
                      <strong>{item.matched_skills?.join(', ') || 'No matching skills'}</strong>
                    </div>
                    <div className="listing-detail">
                      <span>Eligibility</span>
                      <strong>{item.eligibility}</strong>
                    </div>
                  </article>
                ))}
              </div>
            }
          </section>
        )}

        {/* APPLICATIONS PAGE */}
        {activeSection === 'applications' && (
          <section className="content-panel">
            <span className="eyebrow">YOUR ACTIVITY</span>
            <h1>My Applications</h1>

            {applicationError ? <p>{applicationError}</p> :
              applications.length === 0 ? <p>You have not applied for any internships yet.</p> :
              <div className="listing-grid">
                {applications.map(item => (
                  <article className="listing-card" key={item.application_id}>
                    <div className="listing-icon">▤</div>
                    <h3>{item.internship_title}</h3>
                    <p>{item.company_name}</p>
                    <div className="listing-detail">
                      <span>Application Date</span>
                      <strong>{new Date(item.application_date).toLocaleDateString()}</strong>
                    </div>
                    <div className="listing-detail">
                      <span>Application Status</span>
                      <strong className="status-value">{item.status}</strong>
                    </div>
                  </article>
                ))}
              </div>
            }
          </section>
        )}

        {/* ALLOCATION PAGE */}
        {activeSection === 'allocation' && (
          <section className="content-panel">
            <span className="eyebrow">ALLOCATION RESULTS</span>
            <h1>My Allocation Status</h1>

            {applicationError ? <p>{applicationError}</p> :
              applications.length === 0 ? <p>No applications found.</p> :
              <div className="listing-grid">
                {applications.map(item => (
                  <article className="listing-card" key={item.application_id}>
                    <div className="listing-icon">◷</div>
                    <h3>{item.internship_title}</h3>
                    <p>{item.company_name}</p>
                    <div className="listing-detail">
                      <span>Matching Score</span>
                      <strong>
                        {item.matching_score !== null && item.matching_score !== undefined
                          ? `${Number(item.matching_score).toFixed(2)}%`
                          : 'Not evaluated yet'}
                      </strong>
                    </div>
                    <div className="listing-detail">
                      <span>Allocation Status</span>
                      <strong>{item.allocation_status || 'Pending'}</strong>
                    </div>
                    <div className="listing-detail">
                      <span>Application Status</span>
                      <strong>{item.status}</strong>
                    </div>
                    <div className="listing-detail">
                      <span>Allocation Date</span>
                      <strong>
                        {item.allocated_date
                          ? new Date(item.allocated_date).toLocaleDateString()
                          : 'Not allocated yet'}
                      </strong>
                    </div>
                  </article>
                ))}
              </div>
            }
          </section>
        )}

      </main>
    </div>
  );
}

export default Dashboard;
