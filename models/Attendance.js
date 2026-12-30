const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  studentId: { type: String, default: 'SC-2026-0000' },
  session: { type: String, default: 'AI Lab B-204' },
  method: { type: String, enum: ['Face ID', 'RFID Card', 'Manual'], default: 'RFID Card' },
  status: { type: String, enum: ['Present', 'Late', 'Absent'], default: 'Present' },
  time: { type: String, required: true },
  date: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
