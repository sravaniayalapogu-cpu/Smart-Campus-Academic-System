const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  timeAgo: { type: String, default: 'Just now' }
}, { timestamps: true });

const alertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  severity: { type: String, enum: ['Alert', 'Warning', 'OK'], default: 'OK' }
}, { timestamps: true });

module.exports = {
  Notice: mongoose.model('Notice', noticeSchema),
  Alert: mongoose.model('Alert', alertSchema)
};
