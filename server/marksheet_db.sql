-- ==========================================
-- Database Schema for Marksheet Generator
-- ==========================================

-- Create the database if it doesn't already exist
CREATE DATABASE IF NOT EXISTS marksheet_db;

-- Select the database for use
USE marksheet_db;

-- Create the students table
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
);
