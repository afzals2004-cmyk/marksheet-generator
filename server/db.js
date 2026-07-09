require('dotenv').config();
const mysql = require('mysql2/promise');

const setupDatabase = async () => {
    try {
        console.log("Connecting to MySQL...");
        // 1. Initial connection to ensure Database exists
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        const dbName = process.env.DB_NAME || 'marksheet_db';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        await connection.end();

        // 2. Create the actual connection pool hooked to our database
        const pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'marksheet_db',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        // 3. Ensure target tables exist
        await pool.query(`
            CREATE TABLE IF NOT EXISTS students (
                id INT AUTO_INCREMENT PRIMARY KEY,
                uuid VARCHAR(255) NOT NULL UNIQUE,
                prn VARCHAR(255) NOT NULL,
                name VARCHAR(255) NOT NULL,
                seat_no VARCHAR(255),
                semester VARCHAR(50),
                exam_month VARCHAR(255),
                sgpi VARCHAR(50),
                overallGrade VARCHAR(50),
                totalCredits INT,
                earnedCredits INT,
                totalCG INT,
                remarks VARCHAR(255),
                courses JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log("Database initialized successfully.");
        return pool;
    } catch (err) {
        console.error("Critical Database Error: Ensure MySQL (XAMPP/Workbench) is running!", err);
        process.exit(1);
    }
};

module.exports = setupDatabase;
