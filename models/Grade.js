const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  studentId: { type: String, default: 'SC-2026-0842' },
  course: { type: String, required: true },
  midterm: { type: Number, required: true, min: 0, max: 50 },
  finalExam: { type: Number, required: true, min: 0, max: 50 },
  total: { type: Number, required: true },
  gradeLetter: { type: String, required: true },
  gpaPoints: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Grade', gradeSchema);
