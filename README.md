# AI-Based Smart Allocation Engine for PM Internship Scheme

An intelligent internship management and allocation platform that connects candidates with companies and helps automate the internship selection process using a rule-based matching algorithm.

## Project Overview

The **AI-Based Smart Allocation Engine for PM Internship Scheme** is a web-based application designed to simplify internship applications and allocation.

The platform provides two separate portals:

- **Candidate Portal:** Candidates can register, log in, manage their profiles, explore internships, receive AI-based recommendations, apply for internships and track allocation results.
- **Company Portal:** Companies can register, log in, post internships, manage applications, allocate candidates and generate allocation reports.

The system evaluates candidates based on skills, education, eligibility and preferred location to calculate matching scores and support allocation decisions.

## Key Features

### Candidate Portal
- Candidate registration and login
- Candidate profile management
- View available internships
- AI-based internship recommendations
- Internship application management
- View application status
- Track allocation results

### Company Portal
- Company registration and login
- Company dashboard
- Post and manage internships
- View candidate applications
- Smart candidate allocation
- Allocation status management
- Allocation reports
- Search and filter functionality
- Export reports to Excel and PDF

## Smart Allocation Algorithm

The system uses a weighted, rule-based matching algorithm to evaluate candidates against internship requirements.

| Matching Criteria | Weight |
|---|---:|
| Skills Matching | 40% |
| Education Matching | 25% |
| Eligibility Matching | 15% |
| Location Matching | 20% |
| **Total** | **100%** |

The matching score is calculated using these four criteria. The system uses the scores to support candidate recommendations and internship allocation.

**Note:** The current implementation uses rule-based matching rather than a separately trained machine learning model.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Recharts

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- MySQL

### Development Tools
- Visual Studio Code
- MySQL Workbench
- Postman
- Git
- GitHub

## Project Structure

```text
PM-Internship-Smart-Allocation/
│
├── backend/
│   ├── db.js
│   ├── server.js
│   ├── server_backup.js
│   ├── package.json
│   └── package-lock.json
│
├── PM-Internship-Smart-Allocation/
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── App.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Login.jsx
│       │   ├── CompanyDashboard.jsx
│       │   ├── CompanyLogin.jsx
│       │   ├── CompanyRegister.jsx
│       │   └── ...
│       ├── package.json
│       └── package-lock.json
│
└── .gitignore
```

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MySQL Server
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/lavanya-62/PM-Internship-Smart-Allocation.git
```

### 2. Backend Setup

Open a terminal and navigate to the backend folder:

```bash
cd PM-Internship-Smart-Allocation/backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend folder and configure your local database credentials:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=pm_internship
DB_PORT=3306
```

Create the `pm_internship` database in MySQL if it does not already exist. Configure the required project tables using your database setup.

Start the backend:

```bash
node server.js
```

Backend URL:

```text
https://pm-internship-smart-allocation-p1d5.onrender.com?utm_source=chatgpt.com
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd PM-Internship-Smart-Allocation/PM-Internship-Smart-Allocation/frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Application Workflow

1. Users open the application and select Candidate or Company.
2. Candidates and companies register their accounts.
3. Registered users log in through their respective portals.
4. Candidates explore internships and submit applications.
5. Companies create internship opportunities and view applications.
6. The smart allocation engine calculates candidate matching scores.
7. Companies review allocation results.
8. Candidates track their application and allocation status.
9. Companies generate and export allocation reports.

## Expected Outcome

The application provides a centralized platform for managing internship opportunities, candidate applications and allocation activities.

It helps simplify the internship selection process, improves transparency and supports data-driven allocation decisions through weighted candidate matching.

## Future Enhancements

- Integration with trained machine learning models
- Resume parsing and automated skill extraction
- Email and notification integration
- Advanced analytics and reporting
- Improved cloud scalability and performance
- Enhanced candidate recommendation techniques

## Repository

GitHub: https://github.com/lavanya-62/PM-Internship-Smart-Allocation

## Author

**Lavanya S**

Computer Science and Business Systems (CSBS)

VSB Engineering College

Academic Year: 2026–2027

## License

This project is developed for academic and educational purposes.
