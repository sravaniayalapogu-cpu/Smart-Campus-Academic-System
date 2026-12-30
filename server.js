require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const Student = require('./models/Student');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const Grade = require('./models/Grade');
const Schedule = require('./models/Schedule');
const { Grant, Publication, Thesis, FacultyWorkload, DepartmentResource } = require('./models/Research');
const { Notice, Alert } = require('./models/Notice');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart_campus_db';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Connection (automatically creates database & collections on first write)
mongoose.connect(MONGO_URI)
  .then(() => console.log(`Connected to MongoDB at ${MONGO_URI}`))
  .catch(err => console.error('MongoDB connection error:', err));

// Helper: Calculate letter grade & GPA
function computeGrade(total) {
  if (total >= 90) return { letter: 'A+', gpa: 4.0 };
  if (total >= 80) return { letter: 'A', gpa: 3.7 };
  if (total >= 70) return { letter: 'B+', gpa: 3.3 };
  if (total >= 60) return { letter: 'B', gpa: 3.0 };
  return { letter: 'C', gpa: 2.0 };
}

// ---------- DASHBOARD API ----------
app.get('/api/dashboard', async (req, res) => {
  try {
    const [studentCount, courseCount, attendanceRecords, schedules, alerts, notices] = await Promise.all([
      Student.countDocuments(),
      Course.countDocuments(),
      Attendance.find().sort({ createdAt: -1 }).limit(50),
      Schedule.find().limit(3),
      Alert.find().sort({ createdAt: -1 }).limit(3),
      Notice.find().sort({ createdAt: -1 }).limit(4)
    ]);

    const presentCount = attendanceRecords.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const attendanceRate = attendanceRecords.length > 0
      ? ((presentCount / attendanceRecords.length) * 100).toFixed(1)
      : '94.6';

    res.json({
      totalEnrollment: 2254 + studentCount,
      iotDevicesOnline: '625 / 638',
      attendanceRate: `${attendanceRate}%`,
      activeCourses: courseCount,
      schedules,
      alerts,
      notices
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- COURSES & STUDENTS API ----------
app.get('/api/courses', async (req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json(courses);
});

app.post('/api/courses', async (req, res) => {
  try {
    const { code, title, description, tag, theme, instructor } = req.body;
    const course = await Course.create({ code, title, description, tag: tag || code, theme: theme || 'c2', instructor });
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/students', async (req, res) => {
  const students = await Student.find().sort({ createdAt: -1 });
  res.json(students);
});

// ---------- ATTENDANCE API ----------
app.get('/api/attendance', async (req, res) => {
  const records = await Attendance.find().sort({ createdAt: -1 }).limit(20);
  res.json(records);
});

app.post('/api/attendance', async (req, res) => {
  try {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const record = await Attendance.create({
      studentName: req.body.studentName || 'Unknown Student',
      studentId: req.body.studentId || 'SC-2026-0842',
      session: req.body.session || 'AI Lab B-204',
      method: req.body.method || 'Face ID',
      status: req.body.status || 'Present',
      time: timeStr,
      date: dateStr
    });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------- GRADES API ----------
app.get('/api/grades', async (req, res) => {
  const grades = await Grade.find().sort({ createdAt: -1 });
  const students = await Student.find();
  const avgGpa = grades.length > 0
    ? (grades.reduce((sum, g) => sum + g.gpaPoints, 0) / grades.length).toFixed(2)
    : '0.00';
  res.json({ grades, students, semesterGpa: avgGpa, cumulativeGpa: (Math.max(0, avgGpa - 0.05)).toFixed(2) });
});

app.post('/api/grades', async (req, res) => {
  try {
    const midterm = Number(req.body.midterm);
    const finalExam = Number(req.body.finalExam);
    const total = midterm + finalExam;
    const { letter, gpa } = computeGrade(total);
    const grade = await Grade.create({
      studentName: req.body.studentName,
      studentId: req.body.studentId || 'SC-2026-0842',
      course: req.body.course,
      midterm,
      finalExam,
      total,
      gradeLetter: letter,
      gpaPoints: gpa
    });
    res.status(201).json(grade);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------- CALENDAR / SCHEDULER API ----------
app.get('/api/schedules', async (req, res) => {
  const schedules = await Schedule.find();
  // Detect conflicts (same day & timeSlot & room)
  const seen = {};
  const conflicts = [];
  for (const s of schedules) {
    const key = `${s.day}-${s.timeSlot}-${s.room}`;
    if (seen[key]) {
      conflicts.push(`${s.room} double-booked on ${s.day} at ${s.timeSlot}`);
    } else {
      seen[key] = true;
    }
  }
  res.json({ schedules, conflicts });
});

app.post('/api/schedules', async (req, res) => {
  try {
    const schedule = await Schedule.create(req.body);
    res.status(201).json(schedule);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/schedules/:id', async (req, res) => {
  try {
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------- RESEARCH & FACULTY API ----------
app.get('/api/research', async (req, res) => {
  const [grants, publications, theses, workloads, resources] = await Promise.all([
    Grant.find().sort({ createdAt: -1 }),
    Publication.find(),
    Thesis.find(),
    FacultyWorkload.find(),
    DepartmentResource.find()
  ]);
  const totalFunding = grants.reduce((sum, g) => sum + g.amount, 0);
  res.json({ grants, totalFunding, publications, theses, workloads, resources });
});

app.post('/api/research/grants', async (req, res) => {
  try {
    const grant = await Grant.create({
      title: req.body.title,
      amount: Number(req.body.amount),
      leadFaculty: req.body.leadFaculty || 'Dr. A. Sharma'
    });
    res.status(201).json(grant);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Fallback to index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Smart-Campus Server running at http://localhost:${PORT}`);
});
