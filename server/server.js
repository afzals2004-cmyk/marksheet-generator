const express = require('express');
const cors = require('cors');
const setupDatabase = require('./db');

const app = express();
app.use(cors());
// Support large JSON payloads from frontend since we submit heavy arrays
app.use(express.json({ limit: '50mb' }));

let dbPool;

// Initialize Server & DB Connection
const startServer = async () => {
    dbPool = await setupDatabase();
    const PORT = 3000;
    app.listen(PORT, () => {
        console.log(`[AutoGrade] Backend Enterprise API live at http://localhost:${PORT}`);
    });
};

/* --------------------------------------
 * CORE API ENDPOINTS
 * -------------------------------------- */

// 1. Fetch entire cohort
app.get('/api/students', async (req, res) => {
    try {
        const [rows] = await dbPool.query('SELECT * FROM students ORDER BY created_at ASC');
        // Parse the JSON courses string back to array-object format
        const parsedRows = rows.map(r => ({
            ...r,
            courses: typeof r.courses === 'string' ? JSON.parse(r.courses) : r.courses,
            id: r.uuid // Map DB uuid string back to frontend 'id'
        }));
        res.json({ success: true, data: parsedRows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// 2. Push generated Marksheet Data (Bulk Append)
app.post('/api/students/bulk', async (req, res) => {
    try {
        const students = req.body;
        if (!Array.isArray(students) || students.length === 0) {
            return res.status(400).json({ success: false, error: "Empty batch sent." });
        }

        // Format array for multi-insert
        // Using INSERT IGNORE prevents crashing if pushing the same student ID twice
        const values = students.map(s => [
            s.id, // generated uuid from frontend
            s.prn,
            s.name,
            s.seat_no,
            s.semester,
            s.exam_month,
            s.sgpi,
            s.overallGrade,
            Number(s.totalCredits),
            Number(s.earnedCredits),
            Number(s.totalCG),
            s.remarks,
            JSON.stringify(s.courses)
        ]);

        const query = `
             INSERT IGNORE INTO students 
             (uuid, prn, name, seat_no, semester, exam_month, sgpi, overallGrade, totalCredits, earnedCredits, totalCG, remarks, courses)
             VALUES ?
        `;

        const [result] = await dbPool.query(query, [values]);
        res.json({ success: true, message: `Stored ${result.affectedRows} new distinct records.` });

    } catch (err) {
        console.error("Insert Error:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// 3. Clear System Memory
app.delete('/api/students', async (req, res) => {
    try {
        await dbPool.query('TRUNCATE TABLE students');
        res.json({ success: true, message: 'Database wiped clean.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: err.message });
    }
});

startServer();
