
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import autoTable from 'jspdf-autotable';
import './CompanyDashboard.css';

function CompanyDashboard({ company, onLogout }) {
  const [activeSection, setActiveSection] = useState('dashboard');
   const [searchTerm, setSearchTerm] = useState('');
const [statusFilter, setStatusFilter] = useState('All');

const [formData, setFormData] = useState({
  title: '',
  eligibility: '',
  available_seats: '',
  internship_location: ''
});
 
  const [internships, setInternships] = useState([]);
  const [postMessage, setPostMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Applicants states
  const [applicants, setApplicants] = useState([]);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [applicantsError, setApplicantsError] = useState('');

  // Allocation states
  const [allocations, setAllocations] = useState([]);
  const [allocationLoading, setAllocationLoading] = useState(false);
  const [allocationError, setAllocationError] = useState('');
  const [allocationMessage, setAllocationMessage] = useState('');
  const [allocationRunning, setAllocationRunning] = useState(false);

  // Dashboard summary calculations
const totalApplicants = applicants.length;

const allocatedCount = allocations.filter(
  item => item.allocation_status === 'Allocated'
).length;

const notAllocatedCount = allocations.filter(
  item => item.allocation_status === 'Not Allocated'
).length;

const remainingSeats = internships.reduce(
  (total, internship) => {
    const allocatedForInternship = allocations.filter(
      item =>
        Number(item.internship_id) ===
          Number(internship.internship_id) &&
        item.allocation_status === 'Allocated'
    ).length;

    return total + Math.max(
      0,
      Number(internship.available_seats) - allocatedForInternship
    );
  },
  0
);

const averageScore = allocations.length > 0
  ? (
      allocations.reduce(
        (total, item) =>
          total + Number(item.matching_score || 0),
        0
      ) / allocations.length
    ).toFixed(2)
  : 0;
const menuItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'post', label: 'Post Internship' },
  { id: 'internships', label: 'Manage Internships' },
  { id: 'applicants', label: 'View Applicants' },
  { id: 'allocation', label: 'Allocation Status' },
  { id: 'report', label: 'Allocation Report' }
];

// Allocation Status Chart Data
const allocationChartData = [
  { name: 'Allocated', value: allocatedCount },
  { name: 'Not Allocated', value: notAllocatedCount }
];

// Internship Seats Chart Data
const seatsChartData = internships.map((internship) => {
  const filledSeats = allocations.filter(
    (item) =>
      item.internship_title === internship.title &&
      item.allocation_status === 'Allocated'
  ).length;

  return {
    name: internship.title,
    Filled: filledSeats,
    Available: Math.max(
      0,
      Number(internship.available_seats) - filledSeats
    )
  };
});

// Candidate Matching Score Chart Data
const matchingScoreChartData = allocations.map((item) => ({
  name: item.candidate_name,
  score: Number(item.matching_score)
}));

// Search and filter allocation records
const filteredAllocations = allocations.filter((item) => {
  const matchesName = item.candidate_name
    ?.toLowerCase()
    .includes(searchTerm.toLowerCase());
const matchesStatus =
  statusFilter === 'All' ||
  (item.allocation_status || item.application_status) === statusFilter;

  return matchesName && matchesStatus;
});

  // Fetch company internships
  const fetchInternships = async () => {
    if (!company?.user_id) return;

    setFetchLoading(true);

    try {
      const response = await fetch(
       'https://pm-internship-smart-allocation-p1d5.onrender.com /api/company/internships/${company.user_id}'
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load internships');
      }

      setInternships(data);
    } catch (error) {
      console.error('Fetch internships error:', error);
      setPostMessage(error.message);
    } finally {
      setFetchLoading(false);
    }
  };

  // Fetch applicants
  const fetchApplicants = async () => {
    if (!company?.user_id) return;

    setApplicantsLoading(true);
    setApplicantsError('');

    try {
      const response = await fetch(
        `https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/applicants/${company.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load applicants');
      }

      setApplicants(data);
    } catch (error) {
      console.error('Fetch applicants error:', error);
      setApplicantsError(error.message);
    } finally {
      setApplicantsLoading(false);
    }
  };

  // Fetch allocation details
  const fetchAllocations = async () => {
    if (!company?.user_id) return;

    setAllocationLoading(true);
    setAllocationError('');

    try {
      const response = await fetch(
        `https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/allocations/${company.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load allocation details');
      }

      setAllocations(data);
    } catch (error) {
      console.error('Allocation error:', error);
      setAllocationError(error.message);
    } finally {
      setAllocationLoading(false);
    }
  };

  // Run smart allocation
  const handleRunAllocation = async () => {
    if (!company?.user_id) {
      setAllocationMessage('Company ID is missing. Please login again.');
      return;
    }

    setAllocationRunning(true);
    setAllocationMessage('');
    setAllocationError('');

    try {
      const response = await fetch(
        `https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/allocate/${company.user_id}`,
        {
          method: 'POST'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Allocation failed');
      }

      setAllocationMessage(data.message || 'Smart allocation completed!');

      await fetchAllocations();
      await fetchApplicants();
    } catch (error) {
      console.error('Smart allocation error:', error);
      setAllocationMessage(error.message);
    } finally {
      setAllocationRunning(false);
    }
  };
    // Export Allocation Report to Excel
  const handleExportReport = () => {
    if (allocations.length === 0) {
      alert('No allocation records to export!');
      return;
    }

    const reportData = allocations.map((item) => ({
      Candidate: item.candidate_name,
      Internship: item.internship_title,
      'Matching Score': `${item.matching_score}%`,
      Status: item.allocation_status,
      'Allocated Date': item.allocated_date
        ? new Date(item.allocated_date).toLocaleDateString()
        : 'Not allocated',
      'Application Date': item.application_date
        ? new Date(item.application_date).toLocaleDateString()
        : 'Not available'
    }));

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Allocation Report'
    );

    XLSX.writeFile(workbook, 'Candidate_Allocation_Report.xlsx');
  };

  // Export Allocation Report to PDF
const handleExportPDF = () => {
  if (allocations.length === 0) {
    alert('No allocation records to export!');
    return;
  }

  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Candidate Allocation Report', 14, 20);

  doc.setFontSize(10);
  doc.text(`Generated Date: ${new Date().toLocaleDateString()}`, 14, 28);

  autoTable(doc, {
    startY: 35,
    head: [[
      'Candidate',
      'Internship',
      'Score',
      'Status',
      'Allocated Date',
      'Application Date'
    ]],
    body: allocations.map((item) => [
      item.candidate_name,
      item.internship_title,
      `${item.matching_score}%`,
      item.allocation_status,
      item.allocated_date
        ? new Date(item.allocated_date).toLocaleDateString()
        : 'Not allocated',
      item.application_date
        ? new Date(item.application_date).toLocaleDateString()
        : 'Not available'
    ]),
    styles: {
      fontSize: 8
    },
    headStyles: {
      fillColor: [20, 43, 74]
    }
  });

  doc.save('Candidate_Allocation_Report.pdf');
};


useEffect(() => {
    fetchInternships();
    fetchApplicants();
    fetchAllocations();
}, [company?.user_id]);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Reset form
const resetForm = () => {
  setEditingId(null);

  setFormData({
    title: '',
    eligibility: '',
    available_seats: '',
    internship_location: ''
  });
};

  // Post internship
  const handlePostInternship = async (e) => {
    e.preventDefault();
    setPostMessage('');

    const title = formData.title.trim();
    const eligibility = formData.eligibility.trim();
    const seats = Number(formData.available_seats);

    if (!company?.user_id) {
      setPostMessage('Company ID is missing. Please login again.');
      return;
    }

    if (!title || !eligibility || !formData.available_seats.trim()) {
      setPostMessage('Please fill all internship details.');
      return;
    }

    if (!Number.isInteger(seats) || seats <= 0) {
      setPostMessage('Enter a valid number of seats.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/internships',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
           body: JSON.stringify({
  user_id: company.user_id,
  title,
  eligibility,
  available_seats: seats,
  internship_location: formData.internship_location.trim()
})
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to post internship');
      }

      setPostMessage(
        data.message || 'Internship posted successfully!'
      );

      resetForm();
      await fetchInternships();
    } catch (error) {
      setPostMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Start editing internship
  const handleEditClick = (internship) => {
    setEditingId(internship.internship_id);

    setFormData({
  title: internship.title,
  eligibility: internship.eligibility,
  available_seats: String(internship.available_seats),
  internship_location: internship.internship_location || ''
});

    setPostMessage('');
    setActiveSection('post');
  };

  // Update internship
  const handleUpdateInternship = async (e) => {
    e.preventDefault();
    setPostMessage('');

    const title = formData.title.trim();
    const eligibility = formData.eligibility.trim();
    const seats = Number(formData.available_seats);

    if (!title || !eligibility || !formData.available_seats.trim()) {
      setPostMessage('Please fill all internship details.');
      return;
    }

    if (!Number.isInteger(seats) || seats <= 0) {
      setPostMessage('Enter a valid number of seats.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/internships/${editingId}/${company.user_id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
    title,
    eligibility,
    available_seats: seats,
        internship_location: formData.internship_location.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update internship');
      }

      resetForm();
      await fetchInternships();
      setActiveSection('internships');

      setPostMessage(
        data.message || 'Internship updated successfully!'
      );
    } catch (error) {
      setPostMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete internship
  const handleDeleteInternship = async (internshipId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this internship?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://pm-internship-smart-allocation-p1d5.onrender.com/api/company/internships/${internshipId}/${company.user_id}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete internship');
      }

      alert(data.message || 'Internship deleted successfully!');
      await fetchInternships();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="company-layout">

      {/* Sidebar */}
      <aside className="company-sidebar">
        <h2>PM Internship</h2>
        <p>Company Portal</p>

        {menuItems.map((item) => (
          <button
            key={item.id}
            className={activeSection === item.id ? 'active' : ''}
            onClick={() => {
              setActiveSection(item.id);
              setPostMessage('');

              if (item.id === 'internships') {
                fetchInternships();
              }

              if (item.id === 'applicants') {
                fetchApplicants();
              }

              if (item.id === 'allocation') {
                setAllocationMessage('');
                fetchAllocations();
              }

              if (item.id === 'post') {
                resetForm();
              }
            }}
          >
            {item.label}
          </button>
        ))}

        <button
          className="company-logout"
          onClick={onLogout || (() => window.location.reload())}
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="company-main">

        <header className="company-header">
          <h2>
            {activeSection === 'dashboard'
              ? 'Company Dashboard'
              : menuItems.find(
                  item => item.id === activeSection
                )?.label}
          </h2>

          <p>Welcome, {company?.name || 'Company'}</p>
        </header>

        {/* Dashboard */}
        {activeSection === 'dashboard' && (
          <div>
            <h2>Dashboard Overview</h2>

            
<div className="company-cards">

  <div className="company-card">
    <h3>Total Internships</h3>
    <h1>{internships.length}</h1>
  </div>

  <div className="company-card">
    <h3>Total Applicants</h3>
    <h1>{totalApplicants}</h1>
  </div>

  <div className="company-card">
    <h3>Allocated Candidates</h3>
    <h1>{allocatedCount}</h1>
  </div>

  <div className="company-card">
    <h3>Not Allocated</h3>
    <h1>{notAllocatedCount}</h1>
  </div>

  <div className="company-card">
    <h3>Remaining Seats</h3>
    <h1>{remainingSeats}</h1>
  </div>

  <div className="company-card">
    <h3>Average Matching Score</h3>
    <h1>{averageScore}%</h1>
  </div>

  {/* Allocation Status Chart */}
<div className="company-chart-section">
  <h2>Allocation Status Overview</h2>

  <ResponsiveContainer width="100%" height={300}>
    <PieChart>
      <Pie
        data={allocationChartData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={100}
        label
      >
        {allocationChartData.map((entry, index) => (
          <Cell
            key={`cell-${index}`}
            fill={index === 0 ? '#16a34a' : '#ef4444'}
          />
        ))}
      </Pie>

      <Tooltip />
      <Legend />
    </PieChart>
  </ResponsiveContainer>
</div>

{/* Internship Seats Chart */}
<div className="company-chart-section">
  <h2>Internship Seats Overview</h2>

  <ResponsiveContainer width="100%" height={350}>
    <BarChart data={seatsChartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis allowDecimals={false} />
      <Tooltip />
      <Legend />

      <Bar dataKey="Filled" fill="#16a34a" />
      <Bar dataKey="Available" fill="#3b82f6" />
    </BarChart>
  </ResponsiveContainer>
</div>

{/* Candidate Matching Scores */}
<div className="company-chart-section">
  <h2>Candidate Matching Scores</h2>

  <ResponsiveContainer width="100%" height={350}>
    <BarChart data={matchingScoreChartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis domain={[0, 100]} />
      <Tooltip />
      <Legend />

      <Bar
        dataKey="score"
        name="Matching Score (%)"
        fill="#8b5cf6"
      />
    </BarChart>
  </ResponsiveContainer>
</div>

</div>


            <div className="company-welcome">
              <h2>Welcome to Company Portal!</h2>

              <p>
                Manage internship opportunities and view candidate
                applications from one place.
              </p>
            </div>
          </div>
        )}

        {/* Post and Edit Internship */}
        {activeSection === 'post' && (
          <div className="company-section">

            <h2>
              {editingId
                ? 'Edit Internship'
                : 'Post New Internship'}
            </h2>

            <form
              onSubmit={
                editingId
                  ? handleUpdateInternship
                  : handlePostInternship
              }
            >

              <input
                type="text"
                name="title"
                placeholder="Internship Title"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <textarea
                name="eligibility"
                placeholder="Enter Eligibility Criteria"
                value={formData.eligibility}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="available_seats"
                placeholder="Available Seats"
                min="1"
                step="1"
                value={formData.available_seats}
                onChange={handleChange}
                required
              />

              <input
  type="text"
  name="internship_location"
  placeholder="Enter internship location"
  value={formData.internship_location}
  onChange={handleChange}
  required
/>

              <button type="submit" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : editingId
                    ? 'Update Internship'
                    : 'Post Internship'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setPostMessage('');
                  }}
                >
                  Cancel Edit
                </button>
              )}

              {postMessage && <p>{postMessage}</p>}

            </form>
          </div>
        )}

        {/* Manage Internships */}
        {activeSection === 'internships' && (
          <div className="company-section">

            <h2>Manage Internships</h2>

            {fetchLoading ? (
              <p>Loading internships...</p>
            ) : internships.length === 0 ? (
              <p>No internships posted yet.</p>
            ) : (
              <div className="company-cards">

                {internships.map((internship) => (
                  <div
                    className="company-card"
                    key={internship.internship_id}
                  >

                    <h3>{internship.title}</h3>

                    <p>
                      <strong>Eligibility:</strong>{' '}
                      {internship.eligibility}
                    </p>

                    <p>
                      <strong>Available Seats:</strong>{' '}
                      {internship.available_seats}
                    </p>

                    <p>
  <strong>Location:</strong>{' '}
  {internship.internship_location || 'Not specified'}
</p>

                    <p>
                      <strong>Company:</strong>{' '}
                      {internship.company_name}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleEditClick(internship)}
                    >
                      Edit Internship
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() =>
                        handleDeleteInternship(internship.internship_id)
                      }
                    >
                      Delete Internship
                    </button>

                  </div>
                ))}

              </div>
            )}
          </div>
        )}

        {/* View Applicants */}
        {activeSection === 'applicants' && (
          <div className="company-section">

            <h2>View Applicants</h2>

            {applicantsLoading ? (
              <p>Loading applicants...</p>
            ) : applicantsError ? (
              <p style={{ color: 'red' }}>
                {applicantsError}
              </p>
            ) : applicants.length === 0 ? (
              <p>No candidates have applied yet.</p>
            ) : (
              <div className="company-cards">

                {applicants.map((applicant) => (
                  <div
                    className="company-card"
                    key={applicant.application_id}
                  >

                    <h3>{applicant.candidate_name}</h3>

                    <p>
                      <strong>Email:</strong>{' '}
                      {applicant.candidate_email}
                    </p>

                    <p>
                      <strong>Internship:</strong>{' '}
                      {applicant.internship_title}
                    </p>

                    <p>
                      <strong>Education:</strong>{' '}
                      {applicant.education}
                    </p>

                    <p>
                      <strong>Skills:</strong>{' '}
                      {applicant.skills}
                    </p>

                    <p>
                      <strong>Preferred Location:</strong>{' '}
                      {applicant.preferred_location}
                    </p>

                    <p>
                      <strong>Application Status:</strong>{' '}
                      {applicant.status || 'Pending'}
                    </p>

                    <p>
                      <strong>Applied Date:</strong>{' '}
                      {applicant.application_date
                        ? new Date(
                            applicant.application_date
                          ).toLocaleDateString()
                        : 'Not available'}
                    </p>

                  </div>
                ))}

              </div>
            )}
          </div>
        )}

        {/* Allocation Status */}
        {activeSection === 'allocation' && (
          <div className="company-section">

            <h2>Allocation Status</h2>

            <button
              type="button"
              onClick={handleRunAllocation}
              disabled={allocationRunning}
            >
              {allocationRunning
                ? 'Allocating Candidates...'
                : 'Run Smart Allocation'}
            </button>

            {allocationMessage && (
              <p>{allocationMessage}</p>
            )}

            {allocationLoading ? (
              <p>Loading allocation details...</p>
            ) : allocationError ? (
              <p style={{ color: 'red' }}>
                {allocationError}
              </p>
            ) : allocations.length === 0 ? (
              <p>No candidates have been allocated yet.</p>
            ) : (
              <div className="company-cards">

                {allocations.map((allocation) => (
                  <div
                    className="company-card"
                    key={allocation.allocation_id}
                  >

                    <h3>{allocation.candidate_name}</h3>

                    <p>
                      <strong>Email:</strong>{' '}
                      {allocation.candidate_email}
                    </p>

                    <p>
                      <strong>Internship:</strong>{' '}
                      {allocation.internship_title}
                    </p>

                    <p>
                      <strong>Matching Score:</strong>{' '}
                      {allocation.matching_score ?? 'Not available'}
                      {allocation.matching_score != null ? '%' : ''}
                    </p>
                    {allocation.score_breakdown && (
  <div className="score-breakdown">
    <h4>Matching Score Breakdown</h4>

    <p>Skills: {allocation.score_breakdown.skillScore}/40</p>

    <p>Education: {allocation.score_breakdown.educationScore}/25</p>

    <p>Eligibility: {allocation.score_breakdown.eligibilityScore}/15</p>

    <p>Location: {allocation.score_breakdown.locationScore}/20</p>
  </div>
)}

                    <p>
                      <strong>Allocation Status:</strong>{' '}
                      {allocation.allocation_status}
                    </p>

                    <p>
                      <strong>Application Status:</strong>{' '}
                      {allocation.application_status}
                    </p>

                    <p>
                      <strong>Allocated Date:</strong>{' '}
                      {allocation.allocated_date
                        ? new Date(
                            allocation.allocated_date
                          ).toLocaleDateString()
                        : 'Not allocated'}
                    </p>

                  </div>
                ))}

              </div>
            )}

          </div>
        )}


{/* Allocation Report */}
{activeSection === 'report' && (
  <div className="company-section">

    <h2>Candidate Allocation Report</h2>

    {/* Search Candidates */}
<div className="report-filters">

  <input
    type="text"
    placeholder="Search candidate name..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option value="All">All Status</option>
    <option value="Allocated">Allocated</option>
    <option value="Not Allocated">Not Allocated</option>
    <option value="Pending">Pending</option>
  </select>
  
</div>
    <button
  type="button"
  onClick={handleExportReport}
  disabled={allocations.length === 0}
>
  Export to Excel
</button>

<button
  type="button"
  onClick={handleExportPDF}
  disabled={allocations.length === 0}
>
  Export to PDF
</button>

    {allocationLoading ? (
      <p>Loading report...</p>
    ) : allocations.length === 0 ? (
      <p>No allocation records available.</p>
    ) : (
      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          textAlign: 'left'
        }}>
          <thead>
            <tr style={{ background: '#142b4a', color: 'white' }}>
              <th style={{ padding: '12px' }}>Candidate</th>
              <th style={{ padding: '12px' }}>Internship</th>
              <th style={{ padding: '12px' }}>Score</th>
              <th style={{ padding: '12px' }}>Status</th>
              <th style={{ padding: '12px' }}>Allocated Date</th>
              <th style={{ padding: '12px' }}>Application Date</th>
            </tr>
          </thead>

          <tbody>
  {filteredAllocations.map((item) => (
    <tr key={item.allocation_id}>
      <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
        {item.candidate_name}
      </td>
      <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
        {item.internship_title}
      </td>
     <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
  {item.matching_score != null
    ? `${item.matching_score}%`
    : 'Not Evaluated'}
</td>
     <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
  {item.allocation_status || item.application_status || 'Pending'}
</td>
      <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
        {item.allocated_date
          ? new Date(item.allocated_date).toLocaleDateString()
          : 'Not allocated'}
      </td>
      <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
  {item.application_date
    ? new Date(item.application_date).toLocaleDateString()
    : 'Not available'}
</td>

    </tr>
  ))}
</tbody>
        </table>
      </div>
    )}

  </div>
)}


      </main>
    </div>
  );
}

export default CompanyDashboard;
