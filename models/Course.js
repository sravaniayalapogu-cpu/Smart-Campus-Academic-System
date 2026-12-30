const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  tag: { type: String, default: 'CORE' },
  theme: { type: String, default: '' },
  instructor: { type: String, default: 'Dr. A. Sharma' },
  credits: { type: Number, default: 4 },
  enrolledCount: { type: Number, default: 45 }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
