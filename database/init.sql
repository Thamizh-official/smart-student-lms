-- Database Schema for Smart Student LMS
CREATE DATABASE IF NOT EXISTS smart_lms;
USE smart_lms;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    is_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(100),
    profile_picture_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
    user_id BIGINT PRIMARY KEY,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    attendance_rate DOUBLE DEFAULT 100.0,
    current_gpa DOUBLE DEFAULT 4.0,
    target_gpa DOUBLE DEFAULT 4.0,
    study_streak INT DEFAULT 0,
    xp INT DEFAULT 0,
    level INT DEFAULT 1,
    badges TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Study Streak Logs
CREATE TABLE IF NOT EXISTS study_streak_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    date DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY user_date_unique (user_id, date)
);

-- Timetable Events Table
CREATE TABLE IF NOT EXISTS timetable_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    day_of_week VARCHAR(15) NOT NULL, -- MONDAY, TUESDAY, etc.
    type VARCHAR(20) NOT NULL, -- CLASS, STUDY, EXAM
    color VARCHAR(10) DEFAULT '#3B82F6',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notes Table
CREATE TABLE IF NOT EXISTS notes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    folder_name VARCHAR(50) DEFAULT 'General',
    file_url VARCHAR(255),
    ocr_content TEXT,
    is_favorite BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Assignments Table
CREATE TABLE IF NOT EXISTS assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    deadline DATETIME NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, COMPLETED
    submitted_file_url VARCHAR(255),
    grade VARCHAR(5),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Goals Table
CREATE TABLE IF NOT EXISTS goals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL, -- DAILY, WEEKLY, MONTHLY
    target_value INT NOT NULL,
    current_value INT DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    date DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Pomodoro Sessions Table
CREATE TABLE IF NOT EXISTS pomodoro_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    focus_duration INT NOT NULL, -- in minutes
    break_duration INT NOT NULL, -- in minutes
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Exams Table
CREATE TABLE IF NOT EXISTS exams (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    exam_date DATETIME NOT NULL,
    priority VARCHAR(10) DEFAULT 'MEDIUM', -- HIGH, MEDIUM, LOW
    revision_plan TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject VARCHAR(100) NOT NULL UNIQUE,
    total_classes INT DEFAULT 0,
    attended_classes INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Academic Marks Table
CREATE TABLE IF NOT EXISTS academic_marks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    semester INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    marks DOUBLE DEFAULT 0,
    max_marks DOUBLE DEFAULT 100,
    gpa DOUBLE DEFAULT 4.0,
    credits INT DEFAULT 3,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Quizzes Table
CREATE TABLE IF NOT EXISTS quizzes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    note_id BIGINT,
    title VARCHAR(100) NOT NULL,
    difficulty VARCHAR(15) DEFAULT 'MEDIUM', -- EASY, MEDIUM, HARD
    questions_json TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE SET NULL
);

-- Flashcard Decks Table
CREATE TABLE IF NOT EXISTS flashcard_decks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    note_id BIGINT,
    title VARCHAR(100) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE SET NULL
);

-- Flashcards Table
CREATE TABLE IF NOT EXISTS flashcards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    deck_id BIGINT NOT NULL,
    front TEXT NOT NULL,
    back TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'NEW', -- NEW, LEARNING, MASTERED
    FOREIGN KEY (deck_id) REFERENCES flashcard_decks(id) ON DELETE CASCADE
);

-- Group Rooms Table
CREATE TABLE IF NOT EXISTS group_rooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_name VARCHAR(100) NOT NULL UNIQUE,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Room Messages Table
CREATE TABLE IF NOT EXISTS room_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES group_rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Careers Table
CREATE TABLE IF NOT EXISTS careers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    resume_text TEXT,
    ats_score INT DEFAULT 0,
    career_path_suggestions TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert Default Admin and Student for testing (Passwords are bcrypt hashes of 'password')
INSERT INTO users (id, username, email, password, role, is_verified) 
VALUES (1, 'admin', 'admin@lms.com', '$2a$10$8.UnVuG9HHgffUDAlk8q2Ou5JLsXE6.U1s64R7bYpP294t3zQoRvy', 'ADMIN', TRUE)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO users (id, username, email, password, role, is_verified) 
VALUES (2, 'student', 'student@lms.com', '$2a$10$8.UnVuG9HHgffUDAlk8q2Ou5JLsXE6.U1s64R7bYpP294t3zQoRvy', 'STUDENT', TRUE)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO profiles (user_id, first_name, last_name, attendance_rate, current_gpa, target_gpa, study_streak, xp, level, badges)
VALUES (1, 'System', 'Administrator', 100.0, 4.0, 4.0, 0, 0, 1, '[]')
ON DUPLICATE KEY UPDATE user_id=user_id;

INSERT INTO profiles (user_id, first_name, last_name, attendance_rate, current_gpa, target_gpa, study_streak, xp, level, badges)
VALUES (2, 'Alex', 'Student', 82.5, 3.65, 3.85, 5, 450, 2, '["First Streak", "Goal Crusher"]')
ON DUPLICATE KEY UPDATE user_id=user_id;

-- Mock data for student features
INSERT INTO attendance (user_id, subject, total_classes, attended_classes) VALUES 
(2, 'Mathematics', 20, 18),
(2, 'Computer Science', 24, 21),
(2, 'Physics', 16, 11), -- Low attendance alert (< 75%)
(2, 'Chemistry', 15, 12);

INSERT INTO timetable_events (user_id, title, description, start_time, end_time, day_of_week, type, color) VALUES
(2, 'Mathematics Class', 'Lecture on Calculus', '09:00:00', '10:30:00', 'MONDAY', 'CLASS', '#3B82F6'),
(2, 'Physics Lab', 'Electromagnetism experiment', '11:00:00', '13:00:00', 'MONDAY', 'CLASS', '#F59E0B'),
(2, 'Algorithms Study', 'Reviewing dynamic programming', '14:30:00', '16:00:00', 'MONDAY', 'STUDY', '#10B981'),
(2, 'Computer Science Class', 'Object Oriented Design', '09:00:00', '10:30:00', 'TUESDAY', 'CLASS', '#3B82F6'),
(2, 'Chemistry Class', 'Organic bonding and structures', '11:00:00', '12:30:00', 'TUESDAY', 'CLASS', '#EF4444'),
(2, 'Calculus Prep', 'AI guided study group', '15:00:00', '17:00:00', 'WEDNESDAY', 'STUDY', '#8B5CF6');

INSERT INTO exams (user_id, subject, exam_date, priority, revision_plan) VALUES
(2, 'Mathematics Midterm', '2026-08-01 09:00:00', 'HIGH', '1. Study limits and derivatives\n2. Solve previous calculus papers\n3. Do AI Quiz on Mathematics Notes'),
(2, 'Physics Test', '2026-08-05 11:00:00', 'MEDIUM', '1. Review Maxwell equations\n2. Complete lab journals');

INSERT INTO academic_marks (user_id, semester, subject, marks, max_marks, gpa, credits) VALUES
(2, 1, 'Mathematics I', 85, 100, 3.8, 4),
(2, 1, 'Computer Programming', 92, 100, 4.0, 3),
(2, 1, 'Mechanics', 78, 100, 3.3, 4),
(2, 2, 'Data Structures', 88, 100, 3.9, 4),
(2, 2, 'Thermodynamics', 74, 100, 3.0, 3);

INSERT INTO notes (id, user_id, title, folder_name, file_url, ocr_content, is_favorite, is_approved) VALUES
(1, 2, 'Introduction to Machine Learning', 'Computer Science', 'https://example.com/notes/ml_intro.pdf', 'Machine Learning is a subset of AI that allows software to become more accurate in predicting outcomes without being explicitly programmed.', TRUE, TRUE),
(2, 2, 'Organic Chemistry Reactions', 'Chemistry', 'https://example.com/notes/chem_rxn.png', 'Alkanes are saturated hydrocarbons. Alkenes contain at least one carbon-carbon double bond. Substitution vs Elimination reactions...', FALSE, TRUE);

INSERT INTO assignments (user_id, title, description, deadline, status, submitted_file_url, grade) VALUES
(2, 'DP Assignment 3', 'Solve the Knapsack and TSP problems using dynamic programming.', '2026-07-28 23:59:00', 'PENDING', NULL, NULL),
(2, 'Physics Electrostatics Lab Report', 'Write the report for the electrostatics experiment.', '2026-07-22 17:00:00', 'COMPLETED', 'https://example.com/submissions/alex_physics_lab.pdf', 'A');

INSERT INTO goals (user_id, title, description, type, target_value, current_value, is_completed, date) VALUES
(2, 'Daily Focus', 'Study for 2 hours today', 'DAILY', 120, 90, FALSE, '2026-07-21'),
(2, 'Weekly Problems', 'Solve 15 coding questions', 'WEEKLY', 15, 12, FALSE, '2026-07-19');

INSERT INTO group_rooms (id, room_name, created_by) VALUES
(1, 'Study Buddies AI', 2);
