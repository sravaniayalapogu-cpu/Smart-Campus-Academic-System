const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  course: { type: String, required: true },
  room: { type: String, required: true },
  day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], required: true },
  timeSlot: { type: String, enum: ['09:00', '11:00', '02:00', '04:00'], required: true },
  color: { type: String, enum: ['', 'teal', 'amber', 'navy'], default: '' },
  instructor: { type: String, default: 'Dr. A. Sharma' }
}, { timestamps: true });

module.exports = mongoose.model('Schedule', scheduleSchema);
