const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  program: { type: String, required: true },
  semester: { type: Number, default: 5 },
  rfidActive: { type: Boolean, default: true },
  libraryAccess: { type: Boolean, default: true },
  courseProgress: { type: Number, default: 0 },
  labProgress: { type: Number, default: 0 },
  creditsCompleted: { type: Number, default: 0 },
  totalCredits: { type: Number, default: 120 },
  transcriptStatus: { type: String, enum: ['Verified', 'Pending'], default: 'Verified' }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
