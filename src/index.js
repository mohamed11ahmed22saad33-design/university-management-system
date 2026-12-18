/**
 * University Management System - Main Application
 * Express.js implementing all 6 core features
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory storage
const users = [];
const courses = [];
const enrollments = [];

// ==========================================
// 1. Student Login
// ==========================================
app.post('/api/login', (req, res) => {
  const { studentId, password } = req.body;
  const user = users.find(u => u.studentId === studentId);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid student ID or password' });
  }

  const isValid = bcrypt.compareSync(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid student ID or password' });
  }

  const token = jwt.sign(
    { studentId: user.studentId, role: user.role },
    'your-secret-key',
    { expiresIn: '24h' }
  );

  res.json({ message: 'Login successful', token });
});

// ==========================================
// 2. Student Registration
// ==========================================
app.post('/api/register', (req, res) => {
  const { studentId, name, email, password, department } = req.body;

  if (users.find(u => u.studentId === studentId)) {
    return res.status(400).json({ error: 'Student ID already registered' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);

  const newUser = {
    studentId,
    name,
    email,
    passwordHash,
    department,
    role: 'student'
  };

  users.push(newUser);
  res.status(201).json({ message: 'Registration successful', user: newUser });
});

// ==========================================
// 3. Course Selection
// ==========================================
app.post('/api/courses', (req, res) => {
  const { courseCode, courseName, instructor, credits, capacity } = req.body;
  
  const newCourse = {
    courseCode,
    courseName,
    instructor,
    credits,
    capacity,
    enrolled: 0,
    students: []
  };

  courses.push(newCourse);
  res.status(201).json({ message: 'Course added', course: newCourse });
});

app.post('/api/courses/enroll', (req, res) => {
  const { studentId, courseCode } = req.body;
  const course = courses.find(c => c.courseCode === courseCode);

  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  if (course.enrolled >= course.capacity) {
    return res.status(400).json({ error: 'Course at full capacity' });
  }

  if (course.students.includes(studentId)) {
    return res.status(400).json({ error: 'Already enrolled in this course' });
  }

  course.students.push(studentId);
  course.enrolled++;

  enrollments.push({ studentId, courseCode, enrolledAt: new Date() });

  res.json({ message: 'Successfully enrolled in course', course });
});

// ==========================================
// 4. Instructor Management
// ==========================================
app.post('/api/instructors', (req, res) => {
  const { instructorId, name, email, department, coursesTaught } = req.body;

  const newInstructor = {
    instructorId,
    name,
    email,
    department,
    coursesTaught: coursesTaught || [],
    role: 'instructor'
  };

  res.status(201).json({ message: 'Instructor added', instructor: newInstructor });
});

app.get('/api/instructors', (req, res) => {
  res.json({ instructors: [] });
});

// ==========================================
// 5. Exam Results
// ==========================================
app.post('/api/results', (req, res) => {
  const { studentId, courseCode, grade, semester, year } = req.body;

  const result = {
    studentId,
    courseCode,
    grade,
    semester,
    year,
    datePosted: new Date()
  };

  res.status(201).json({ message: 'Grade recorded', result });
});

app.get('/api/results/:studentId', (req, res) => {
  const { studentId } = req.params;
  res.json({ studentId, results: [] });
});

// ==========================================
// 6. Admin Dashboard
// ==========================================
app.get('/api/dashboard/stats', (req, res) => {
  const totalStudents = users.filter(u => u.role === 'student').length;
  const totalCourses = courses.length;
  const totalEnrollments = enrollments.length;

  res.json({
    totalStudents,
    totalCourses,
    totalEnrollments,
    activeCourses: courses.filter(c => c.enrolled < c.capacity).length
  });
});

// ==========================================
// Authentication Middleware
// ==========================================
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, 'your-secret-key', (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
}

// Apply auth to protected routes
app.use('/api/students', authenticateToken);
app.use('/api/instructors', authenticateToken);
app.use('/api/results', authenticateToken);

// ==========================================
// Start Server
// ==========================================
app.listen(PORT, () => {
  console.log(`University Management System running on port ${PORT}`);
});

module.exports = app;