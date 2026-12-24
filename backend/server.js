
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// =====================================
// HOME API
// =====================================

app.get('/', (req, res) => {
    res.send('PM Internship Smart Allocation Backend Running!');
});


// =====================================
// CANDIDATE REGISTRATION API
// =====================================

app.post('/api/register', (req, res) => {
    const {
        name,
        email,
        password,
        education,
        skills,
        preferred_location
    } = req.body;

    if (!name || !email || !password || !education || !skills || !preferred_location) {
        return res.status(400).json({
            error: 'Please fill all registration fields'
        });
    }

    const userSql = `
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, 'candidate')
    `;

    db.query(userSql, [name, email, password], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const userId = result.insertId;

        const candidateSql = `
            INSERT INTO candidates
            (user_id, education, skills, preferred_location)
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            candidateSql,
            [userId, education, skills, preferred_location],
            (candidateErr) => {
                if (candidateErr) {
                    return res.status(500).json({
                        error: candidateErr.message
                    });
                }

                res.status(201).json({
                    message: 'Registration successful!'
                });
            }
        );
    });
});


// =====================================
// CANDIDATE LOGIN API
// =====================================

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const sql = `
        SELECT user_id, name, email, role
        FROM users
        WHERE email = ? AND password = ? AND role = 'candidate'
    `;

    db.query(sql, [email, password], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length === 0) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        res.json({
            message: 'Login successful!',
            user: results[0]
        });
    });
});


// =====================================
// GET ALL CANDIDATES API
// =====================================

app.get('/api/candidates', (req, res) => {
    const sql = 'SELECT * FROM candidates';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});


// =====================================
// CANDIDATE PROFILE API
// =====================================

app.get('/api/profile/:email', (req, res) => {
    const email = req.params.email;

    const sql = `
        SELECT
            users.user_id,
            users.name,
            users.email,
            candidates.candidate_id,
            candidates.education,
            candidates.skills,
            candidates.preferred_location
        FROM users
        JOIN candidates
        ON users.user_id = candidates.user_id
        WHERE users.email = ?
    `;

    db.query(sql, [email], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length === 0) {
            return res.status(404).json({
                error: 'Candidate profile not found'
            });
        }

        res.json(results[0]);
    });
});


// =====================================
// GET ALL INTERNSHIPS API
// =====================================

app.get('/api/internships', (req, res) => {
    const sql = `
        SELECT
            internships.*,
            companies.company_name
        FROM internships
        JOIN companies
        ON internships.company_id = companies.company_id
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});


// =====================================
// CANDIDATE APPLY API
// =====================================

app.post('/api/apply', (req, res) => {
    const { candidate_id, internship_id } = req.body;

    if (!candidate_id || !internship_id) {
        return res.status(400).json({
            error: 'Candidate ID and Internship ID are required'
        });
    }

    const sql = `
        INSERT INTO applications
        (candidate_id, internship_id, application_date, status)
        VALUES (?, ?, CURDATE(), 'Pending')
    `;

    db.query(sql, [candidate_id, internship_id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: 'Application submitted successfully!',
            application_id: result.insertId
        });
    });
});


// =====================================
// CANDIDATE APPLICATIONS API
// =====================================


app.get('/api/applications/:candidate_id', (req, res) => {
    const candidateId = req.params.candidate_id;

    const sql = `
        SELECT
            applications.application_id,
            applications.application_date,
            applications.status,
            internships.title AS internship_title,
            companies.company_name,
            allocations.matching_score,
            allocations.allocation_status,
            allocations.allocated_date
        FROM applications
        JOIN internships
            ON applications.internship_id = internships.internship_id
        JOIN companies
            ON internships.company_id = companies.company_id
        LEFT JOIN allocations
            ON applications.application_id = allocations.application_id
        WHERE applications.candidate_id = ?
        ORDER BY applications.application_date DESC
    `;

    db.query(sql, [candidateId], (err, results) => {
        if (err) {
            console.log('Candidate applications error:', err.message);

            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});


// =====================================
// AI RECOMMENDATIONS API
// Rule-based matching prototype
// =====================================

app.get('/api/recommendations/:candidate_id', (req, res) => {
    const candidateId = req.params.candidate_id;

    const candidateSql = `
        SELECT education, skills
        FROM candidates
        WHERE candidate_id = ?
    `;

    db.query(candidateSql, [candidateId], (err, candidateResults) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (candidateResults.length === 0) {
            return res.status(404).json({
                error: 'Candidate not found'
            });
        }

        const candidate = candidateResults[0];

        const internshipSql = `
            SELECT
                internships.*,
                companies.company_name
            FROM internships
            JOIN companies
            ON internships.company_id = companies.company_id
        `;

        db.query(internshipSql, (internshipErr, internships) => {
            if (internshipErr) {
                return res.status(500).json({
                    error: internshipErr.message
                });
            }

           const candidateSkills = (candidate.skills || '')
    .toLowerCase()
    .split(/[,;\s]+/)
    .map(skill => skill.trim())
    .filter(Boolean);

const candidateEducation = (candidate.education || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const recommendations = internships.map(internship => {

    const eligibility = (
        internship.eligibility || ''
    ).toLowerCase();

    const normalizedEligibility = eligibility
        .replace(/[^a-z0-9]/g, '');

const eligibilityTerms = eligibility.split(/[^a-z0-9+#.]+/);

const matchedSkills = candidateSkills.filter(skill =>
    eligibilityTerms.includes(skill.toLowerCase().trim())
);
    const skillScore = candidateSkills.length > 0
        ? (matchedSkills.length / candidateSkills.length) * 70
        : 0;

    const educationMatch =
        candidateEducation.includes('btech') &&
        normalizedEligibility.includes('btech');

    const educationScore = educationMatch ? 30 : 0;

    const matchingScore = Math.round(
        skillScore + educationScore
    );

    return {
        ...internship,
        matching_score: matchingScore,
        matched_skills: matchedSkills
    };
});

            recommendations.sort(
                (a, b) => b.matching_score - a.matching_score
            );

            res.json(recommendations);
        });
    });
});


// =====================================
// COMPANY REGISTRATION API
// =====================================

app.post('/api/company/register', (req, res) => {
    const {
        name,
        email,
        password,
        company_name,
        industry
    } = req.body;

    if (!name || !email || !password || !company_name || !industry) {
        return res.status(400).json({
            error: 'Please fill all company registration fields'
        });
    }

    const userSql = `
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, 'company')
    `;

    db.query(userSql, [name, email, password], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const userId = result.insertId;

        const companySql = `
            INSERT INTO companies (user_id, company_name, industry)
            VALUES (?, ?, ?)
        `;

        db.query(
            companySql,
            [userId, company_name, industry],
            (companyErr) => {
                if (companyErr) {
                    return res.status(500).json({
                        error: companyErr.message
                    });
                }

                res.status(201).json({
                    message: 'Company registered successfully!'
                });
            }
        );
    });
});




app.post('/api/company/login', (req, res) => {
    const { email, password } = req.body;

    const sql = `
        SELECT user_id, name, email, role
        FROM users
        WHERE email = ? AND password = ? AND role = 'company'
    `;

    db.query(sql, [email, password], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length === 0) {
            return res.status(401).json({
                error: 'Invalid company email or password'
            });
        }

        res.json({
            message: 'Company login successful!',
            company: results[0]
        });
    });
});


app.post('/api/company/internships', (req, res) => {
    const {
        user_id,
        title,
        eligibility,
        available_seats,
        internship_location
    } = req.body;

    if (!user_id || !title || !eligibility || !internship_location?.trim() ||
        !Number.isInteger(Number(available_seats)) || Number(available_seats) <= 0) {
        return res.status(400).json({
            error: 'Please enter valid internship details'
        });
    }

    const sql = `
        INSERT INTO internships
        (company_id, title, eligibility, available_seats, internship_location)
        SELECT company_id, ?, ?, ?, ?
        FROM companies
        WHERE user_id = ?
    `;

    db.query(sql, [
        title.trim(),
        eligibility.trim(),
        Number(available_seats),
        internship_location.trim(),
        user_id
    ], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Company profile not found'
            });
        }

        res.status(201).json({
            message: 'Internship posted successfully!',
            internship_id: result.insertId
        });
    });
});



 // =====================================
 // GET COMPANY INTERNSHIPS API
 // =====================================

app.get('/api/company/internships/:user_id', (req, res) => {
    const userId = req.params.user_id;

    const sql = `
        SELECT
            internships.internship_id,
            internships.title,
            internships.eligibility,
            internships.available_seats,
            internships.internship_location,
            companies.company_name
        FROM internships
        JOIN companies
        ON internships.company_id = companies.company_id
        WHERE companies.user_id = ?
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});


// DELETE internship
app.delete('/api/company/internships/:internship_id/:user_id', (req, res) => {
    const { internship_id, user_id } = req.params;

    const sql = `
        DELETE internships
        FROM internships
        JOIN companies
        ON internships.company_id = companies.company_id
        WHERE internships.internship_id = ?
        AND companies.user_id = ?
    `;

    db.query(sql, [internship_id, user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Internship not found'
            });
        }

        res.json({
            message: 'Internship deleted successfully!'
        });
    });
});




// UPDATE internship
app.put('/api/company/internships/:internship_id/:user_id', (req, res) => {
    const { internship_id, user_id } = req.params;
    const { title, eligibility, available_seats, internship_location } = req.body;

    if (
        !title?.trim() ||
        !eligibility?.trim() ||
        !internship_location?.trim() ||
        !Number.isInteger(Number(available_seats)) ||
        Number(available_seats) <= 0
    ) {
        return res.status(400).json({
            error: 'Please enter valid internship details'
        });
    }

    
const sql = `
    UPDATE internships
    JOIN companies
    ON internships.company_id = companies.company_id
    SET
        internships.title = ?,
        internships.eligibility = ?,
        internships.available_seats = ?,
        internships.internship_location = ?
    WHERE internships.internship_id = ?
    AND companies.user_id = ?
`;


    db.query(
        sql,
        [
            title.trim(),
            eligibility.trim(),
            Number(available_seats),
            internship_location.trim(),
            internship_id,
            user_id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    error: 'Internship not found or no changes made'
                });
            }

            res.json({
                message: 'Internship updated successfully!'
            });
        }
    );
});



 // VIEW COMPANY APPLICANTS
app.get('/api/company/applicants/:user_id', (req, res) => {
    const userId = req.params.user_id;

    const sql = `
        SELECT
            applications.application_id,
            applications.application_date,
            applications.status,
            internships.title AS internship_title,
            users.name AS candidate_name,
            users.email AS candidate_email,
            candidates.education,
            candidates.skills,
            candidates.preferred_location
        FROM applications
        JOIN internships
            ON applications.internship_id = internships.internship_id
        JOIN companies
            ON internships.company_id = companies.company_id
        JOIN candidates
            ON applications.candidate_id = candidates.candidate_id
        JOIN users
            ON candidates.user_id = users.user_id
        WHERE companies.user_id = ?
        ORDER BY applications.application_date DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.log('Applicants error:', err.message);
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});




 // COMPANY ALLOCATION STATUS

// =====================================
// COMPANY ALLOCATION STATUS
// =====================================

app.get('/api/company/allocations/:user_id', (req, res) => {
    const userId = req.params.user_id;

    const sql = `
        SELECT
            applications.application_id,
            applications.application_date,
            applications.status AS application_status,

            allocations.allocation_id,
            allocations.matching_score,
            allocations.score_breakdown,
            allocations.allocation_status,
            allocations.allocated_date,

            internships.title AS internship_title,
            users.name AS candidate_name,
            users.email AS candidate_email

        FROM applications

        JOIN internships
            ON applications.internship_id = internships.internship_id

        JOIN companies
            ON internships.company_id = companies.company_id

        JOIN candidates
            ON applications.candidate_id = candidates.candidate_id

        JOIN users
            ON candidates.user_id = users.user_id

        LEFT JOIN allocations
            ON applications.application_id = allocations.application_id

        WHERE companies.user_id = ?

        ORDER BY applications.application_id DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.log('Company allocation error:', err.message);

            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});




 // SMART CANDIDATE ALLOCATION ENGINE
app.post('/api/company/allocate/:user_id', async (req, res) => {
    const userId = req.params.user_id;

    try {
        const query = (sql, values = []) => {
            return new Promise((resolve, reject) => {
                db.query(sql, values, (err, results) => {
                    if (err) reject(err);
                    else resolve(results);
                });
            });
        };

        const normalize = value =>
            (value || '').toLowerCase().trim();

        // Get internships and pending applicants
        const internships = await query(`
            SELECT
                i.internship_id,
                i.title,
                i.eligibility,
               i.available_seats,
i.internship_location,
a.application_id,
a.candidate_id,
c.education,
c.skills,
c.preferred_location
            FROM internships i
            JOIN companies co
                ON i.company_id = co.company_id
            LEFT JOIN applications a
                ON i.internship_id = a.internship_id
            LEFT JOIN candidates c
                ON a.candidate_id = c.candidate_id
            WHERE co.user_id = ?
        `, [userId]);

        if (internships.length === 0) {
            return res.json({
                message: 'No internships found.',
                allocated: 0
            });
        }

        // Get previous allocations for this company
        const existing = await query(`
            SELECT
                al.application_id,
                al.allocation_status,
                a.internship_id
            FROM allocations al
            JOIN applications a
                ON al.application_id = a.application_id
            JOIN internships i
                ON a.internship_id = i.internship_id
            JOIN companies co
                ON i.company_id = co.company_id
            WHERE co.user_id = ?
        `, [userId]);

        // Find candidates already allocated anywhere in the scheme
        const allocatedCandidates = await query(`
            SELECT DISTINCT a.candidate_id
            FROM allocations al
            JOIN applications a
                ON al.application_id = a.application_id
            WHERE al.allocation_status = 'Allocated'
        `);

        const allocatedCandidateIds = new Set(
            allocatedCandidates.map(item => Number(item.candidate_id))
        );

        const processedIds = new Set(
            existing.map(item => Number(item.application_id))
        );
      
       
const internshipGroups = {};

internships.forEach(item => {
    if (!internshipGroups[item.internship_id]) {
        internshipGroups[item.internship_id] = {
            seats: Number(item.available_seats),
            title: item.title,
            eligibility: item.eligibility,
            internship_location: item.internship_location,
            applicants: []
        };
    }
    if (
    item.application_id &&
    !processedIds.has(Number(item.application_id)) &&
    !allocatedCandidateIds.has(Number(item.candidate_id))
) {

        internshipGroups[item.internship_id].applicants.push(item);
    }
});

        // Calculate matching score
        const knownSkills = [
            'javascript',
            'python',
            'java',
            'html',
            'css',
            'sql',
            'c++'
        ];

        const calculateScore = (candidate, group) => {
            const eligibility = normalize(group.eligibility);
            const education = normalize(candidate.education);
            const candidateLocation = normalize(candidate.preferred_location);
const internshipLocation = normalize(group.internship_location);

const locationMatch =
    candidateLocation && internshipLocation
        ? candidateLocation === internshipLocation
        : null;

            // Extract required skills without matching Java inside JavaScript
            const requiredSkills = knownSkills.filter(skill => {
                const escaped = skill.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    '\\$&'
                );

                const regex = new RegExp(
                    `(^|[^a-z0-9+#])${escaped}($|[^a-z0-9+#])`,
                    'i'
                );

                return regex.test(eligibility);
            });

           const candidateSkills = normalize(candidate.skills)
    .split(/[,;\s]+/)
    .map(skill => skill.trim())
    .filter(Boolean);

          
// Skills score - 40%
const matchedSkills = requiredSkills.filter(required =>
    candidateSkills.some(skill => skill === required)
);

const skillScore = requiredSkills.length > 0
    ? (matchedSkills.length / requiredSkills.length) * 40
    : 40;

// Education score - 25%
const requiresCsIt =
    eligibility.includes('b.tech cs/it') ||
    eligibility.includes('computer science') ||
    eligibility.includes('information technology');

const hasCsItEducation =
    education.includes('computer science') ||
    education.includes('information technology') ||
    education.includes('cs/it');

const educationMatch =
    !requiresCsIt || hasCsItEducation;

const educationScore = educationMatch ? 25 : 0;

// Eligibility score - 15%
const skillsMatch =
    requiredSkills.length === 0 ||
    matchedSkills.length === requiredSkills.length;

const eligibilityScore =
    educationMatch && skillsMatch ? 15 : 0;

// Location score - 20%
const locationScore =
    locationMatch === null ? 10 : locationMatch ? 20 : 0;

const score = Math.round(
    skillScore + educationScore + eligibilityScore + locationScore
);
return {
    score,
    matchedSkills,
    locationMatch,
    scoreBreakdown: {
        skillScore: Math.round(skillScore),
        educationScore,
        eligibilityScore,
        locationScore
    }
};
        };

        // Backfill missing score breakdowns for existing allocations
for (const item of internships) {

    if (!item.application_id) continue;

    const existingAllocation = existing.find(
        allocation =>
            Number(allocation.application_id) ===
            Number(item.application_id)
    );

    if (!existingAllocation) continue;

    const group = internshipGroups[item.internship_id];

    if (!group) continue;

    const matching = calculateScore(item, group);

    await query(`
        UPDATE allocations
        SET score_breakdown = ?
        WHERE application_id = ?
        AND score_breakdown IS NULL
    `, [
        JSON.stringify(matching.scoreBreakdown),
        item.application_id
    ]);
}

console.log('Existing score breakdowns updated successfully!');

        // Build candidate preference lists
        const candidateGroups = {};

        for (const group of Object.values(internshipGroups)) {
            for (const candidate of group.applicants) {
                const candidateId = Number(candidate.candidate_id);

                if (!candidateGroups[candidateId]) {
                    candidateGroups[candidateId] = {
                        candidateId,
                        preferences: []
                    };
                }

                const matching = calculateScore(candidate, group);


       candidateGroups[candidateId].preferences.push({
    application_id: candidate.application_id,
    internship_id: Number(candidate.internship_id),
    score: matching.score,
    matchedSkills: matching.matchedSkills,
    locationMatch: matching.locationMatch,
    scoreBreakdown: matching.scoreBreakdown
});
            }
        }



        // Calculate seats remaining after previous allocations
        const remainingSeats = {};

        for (const [internshipId, group] of Object.entries(internshipGroups)) {
            const alreadyAllocated = existing.filter(item =>
                Number(item.internship_id) === Number(internshipId) &&
                item.allocation_status === 'Allocated'
            ).length;

            remainingSeats[internshipId] = Math.max(
                0,
                group.seats - alreadyAllocated
            );
        }

        // Rank candidates by their highest matching score
        const candidates = Object.values(candidateGroups);

        candidates.forEach(candidate => {
            candidate.preferences.sort((a, b) =>
                b.score - a.score ||
                a.internship_id - b.internship_id
            );
        });

        candidates.sort((a, b) =>
            b.preferences[0].score - a.preferences[0].score ||
            a.candidateId - b.candidateId
        );

        let allocatedCount = 0;
        const results = [];

        // Give each candidate at most one new allocation
        for (const candidate of candidates) {

            const preferences = candidate.preferences;

            let selectedApplication = null;

            // Preserve previous allocations
            if (!allocatedCandidateIds.has(candidate.candidateId)) {

                // Select the highest-scoring internship with available seats
                selectedApplication = preferences.find(preference =>
                    remainingSeats[preference.internship_id] > 0
                ) || null;
            }

            // Process all applications of this candidate
            for (const preference of preferences) {

                const isSelected =
                    selectedApplication &&
                    preference.application_id ===
                    selectedApplication.application_id;

                const status = isSelected
                    ? 'Allocated'
                    : 'Not Allocated';
                    console.log(
    'DEBUG SCORE BREAKDOWN:',
    preference.scoreBreakdown
);

              await query(`
    INSERT INTO allocations
    (
        application_id,
        matching_score,
        allocation_status,
        allocated_date,
        score_breakdown
    )
    VALUES (?, ?, ?, ?, ?)
`, [
    preference.application_id,
    preference.score,
    status,
    isSelected ? new Date() : null,
    JSON.stringify(preference.scoreBreakdown)
]);

                await query(`
                    UPDATE applications
                    SET status = ?
                    WHERE application_id = ?
                `, [
                    status,
                    preference.application_id
                ]);

                results.push({
                    candidate_id: candidate.candidateId,
                    application_id: preference.application_id,
                    matching_score: preference.score,
                    allocation_status: status,
                    matched_skills: preference.matchedSkills,
                    score_breakdown: preference.scoreBreakdown
                });

                if (isSelected) {
                    remainingSeats[preference.internship_id]--;
                    allocatedCount++;
                }
            }
        }

        res.json({
            message: 'One-candidate-one-internship allocation completed!',
            allocated: allocatedCount,
            results
        });

    } catch (error) {
        console.log('Smart allocation error:', error.message);

        res.status(500).json({
            error: error.message
        });
    }
        });



app.listen(PORT, () => {
    console.log(`Backend server running at http://localhost:${PORT}`);
});
