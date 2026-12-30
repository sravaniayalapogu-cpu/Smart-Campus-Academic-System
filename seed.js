require('dotenv').config();
const mongoose = require('mongoose');

const Student = require('./models/Student');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const Grade = require('./models/Grade');
const Schedule = require('./models/Schedule');
const { Grant, Publication, Thesis, FacultyWorkload, DepartmentResource } = require('./models/Research');
const { Notice, Alert } = require('./models/Notice');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart_campus_db';

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB. Creating database & collections...');

    // Clear existing collections for clean re-seed
    await Promise.all([
      Student.deleteMany({}),
      Course.deleteMany({}),
      Attendance.deleteMany({}),
      Grade.deleteMany({}),
      Schedule.deleteMany({}),
      Grant.deleteMany({}),
      Publication.deleteMany({}),
      Thesis.deleteMany({}),
      FacultyWorkload.deleteMany({}),
      DepartmentResource.deleteMany({}),
      Notice.deleteMany({}),
      Alert.deleteMany({})
    ]);

    await Student.insertMany([
      { studentId: 'SC-2026-0842', name: 'Arjun Mehta', program: 'B.Tech CS', courseProgress: 82, labProgress: 90, creditsCompleted: 98, transcriptStatus: 'Verified' },
      { studentId: 'SC-2026-0849', name: 'Priya Nair', program: 'B.Tech ECE', courseProgress: 88, labProgress: 92, creditsCompleted: 96, transcriptStatus: 'Verified' },
      { studentId: 'SC-2026-0854', name: 'Rohan Verma', program: 'B.Tech AI', courseProgress: 74, labProgress: 80, creditsCompleted: 100, transcriptStatus: 'Pending' },
      { studentId: 'SC-2026-0861', name: 'Sneha Reddy', program: 'B.Tech CS', courseProgress: 91, labProgress: 95, creditsCompleted: 104, transcriptStatus: 'Verified' }
    ]);

    await Course.insertMany([
      { code: 'CS-301', title: 'Course Listings', description: 'Browse core computer science, AI, and embedded systems modules.', tag: 'CS-301', theme: '' },
      { code: 'SYL-202', title: 'Syllabi & Guides', description: 'Download semester reading materials, lab manuals, and rubrics.', tag: 'SYLLABUS', theme: 'c2' },
      { code: 'LEC-104', title: 'Video Lectures', description: 'Stream recorded classroom sessions and smart-board annotations.', tag: 'LECTURES', theme: 'c3' },
      { code: 'TRK-401', title: 'Submission Tracking', description: 'Monitor upcoming assignments, lab reports, and peer reviews.', tag: 'TRACKER', theme: 'c4' }
    ]);

    await Attendance.insertMany([
      { studentName: 'Priya Nair', studentId: 'SC-2026-0849', session: 'AI Lab B-204', method: 'Face ID', status: 'Present', time: '09:02 AM', date: 'Dec 30, 2026' },
      { studentName: 'Rohan Verma', studentId: 'SC-2026-0854', session: 'AI Lab B-204', method: 'RFID Card', status: 'Present', time: '09:04 AM', date: 'Dec 30, 2026' },
      { studentName: 'Kavya Rao', studentId: 'SC-2026-0870', session: 'Data Structures', method: 'RFID Card', status: 'Late', time: '09:11 AM', date: 'Dec 30, 2026' },
      { studentName: 'Arjun Mehta', studentId: 'SC-2026-0842', session: 'IoT Systems', method: 'Face ID', status: 'Present', time: '09:15 AM', date: 'Dec 30, 2026' }
    ]);

    await Grade.insertMany([
      { studentName: 'Arjun Mehta', studentId: 'SC-2026-0842', course: 'CS-301 AI', midterm: 42, finalExam: 48, total: 90, gradeLetter: 'A+', gpaPoints: 4.0 },
      { studentName: 'Priya Nair', studentId: 'SC-2026-0849', course: 'CS-301 AI', midterm: 39, finalExam: 46, total: 85, gradeLetter: 'A', gpaPoints: 3.7 },
      { studentName: 'Rohan Verma', studentId: 'SC-2026-0854', course: 'CS-204 DBMS', midterm: 34, finalExam: 40, total: 74, gradeLetter: 'B+', gpaPoints: 3.3 },
      { studentName: 'Sneha Reddy', studentId: 'SC-2026-0861', course: 'CS-210 IoT', midterm: 44, finalExam: 47, total: 91, gradeLetter: 'A+', gpaPoints: 4.0 }
    ]);

    await Schedule.insertMany([
      { course: 'CS-301 AI', room: 'Lab B-204', day: 'Mon', timeSlot: '09:00', color: '' },
      { course: 'CS-210 IoT', room: 'Hall A-101', day: 'Wed', timeSlot: '09:00', color: 'teal' },
      { course: 'Seminar', room: 'Audit. 2', day: 'Fri', timeSlot: '09:00', color: 'navy' },
      { course: 'CS-204 DBMS', room: 'Room C-105', day: 'Tue', timeSlot: '11:00', color: '' },
      { course: 'Lab Review', room: 'Lab B-202', day: 'Thu', timeSlot: '11:00', color: 'amber' },
      { course: 'Robotics Lab', room: 'Wing D', day: 'Mon', timeSlot: '02:00', color: 'teal' },
      { course: 'CS-301 AI', room: 'Lab B-204', day: 'Wed', timeSlot: '02:00', color: '' },
      { course: 'Faculty Sync', room: 'Boardroom', day: 'Tue', timeSlot: '04:00', color: 'navy' }
    ]);

    await Grant.insertMany([
      { title: 'AI Campus Vision Grant', amount: 120000, leadFaculty: 'Dr. A. Sharma' },
      { title: 'Smart Grid IoT Fund', amount: 85500, leadFaculty: 'Prof. R. Kulkarni' },
      { title: 'Green Energy Robotics', amount: 64000, leadFaculty: 'Dr. M. Iyer' }
    ]);

    await Publication.insertMany([
      { title: 'Edge-AI Attendance Systems', journal: 'IEEE Transactions', year: 2026, status: 'Published' },
      { title: 'Smart HVAC Optimization', journal: 'Elsevier IoT Journal', year: 2026, status: 'In Review' }
    ]);

    await Thesis.insertMany([
      { title: 'Autonomous Campus Drone Routing', candidate: 'S. Patel', advisor: 'Dr. Sharma', status: 'Approved' },
      { title: 'Federated Learning for Privacy', candidate: 'K. Rao', advisor: 'Dr. Iyer', status: 'Pending' }
    ]);

    await FacultyWorkload.insertMany([
      { name: 'Dr. A. Sharma', workloadPercent: 85, barColor: '' },
      { name: 'Prof. R. Kulkarni', workloadPercent: 72, barColor: 'teal' },
      { name: 'Dr. M. Iyer', workloadPercent: 60, barColor: 'navy' }
    ]);

    await DepartmentResource.insertMany([
      { department: 'Computer Science', labSpace: '8 Smart Labs', budget: '$140K', status: 'Allocated' },
      { department: 'Electronics & IoT', labSpace: '5 Smart Labs', budget: '$95K', status: 'Allocated' },
      { department: 'Robotics & AI', labSpace: '4 Smart Labs', budget: '$110K', status: 'Active' }
    ]);

    await Notice.insertMany([
      { title: 'Final Exam Timetable Published', description: 'Fall Semester 2026 schedule is now live in the portal.', timeAgo: '2h ago' },
      { title: 'Smart Lab Maintenance Window', description: 'Scheduled IoT firmware update this Sunday 02:00 AM.', timeAgo: '1d ago' }
    ]);

    await Alert.insertMany([
      { title: 'Lab B-204 HVAC High', subtitle: 'Temp reached 27.4°C • 5m ago', severity: 'Alert' },
      { title: 'RFID Reader #14 Reset', subtitle: 'Auto-recovery complete • 22m ago', severity: 'Warning' },
      { title: 'Server Backup Completed', subtitle: 'All transcripts synced • 1h ago', severity: 'OK' }
    ]);

    console.log('SUCCESS: Database "smart_campus_db" created and seeded with sample data!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seedDatabase();
