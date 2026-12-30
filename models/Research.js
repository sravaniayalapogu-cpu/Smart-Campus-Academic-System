const mongoose = require('mongoose');

const grantSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  leadFaculty: { type: String, default: 'Dr. A. Sharma' },
  status: { type: String, default: 'Active' }
}, { timestamps: true });

const publicationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  journal: { type: String, required: true },
  year: { type: Number, default: 2026 },
  status: { type: String, enum: ['Published', 'In Review'], default: 'In Review' }
});

const thesisSchema = new mongoose.Schema({
  title: { type: String, required: true },
  candidate: { type: String, required: true },
  advisor: { type: String, required: true },
  status: { type: String, enum: ['Approved', 'Pending'], default: 'Pending' }
});

const facultyWorkloadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  workloadPercent: { type: Number, required: true },
  barColor: { type: String, default: '' }
});

const departmentSchema = new mongoose.Schema({
  department: { type: String, required: true },
  labSpace: { type: String, required: true },
  budget: { type: String, required: true },
  status: { type: String, default: 'Allocated' }
});

module.exports = {
  Grant: mongoose.model('Grant', grantSchema),
  Publication: mongoose.model('Publication', publicationSchema),
  Thesis: mongoose.model('Thesis', thesisSchema),
  FacultyWorkload: mongoose.model('FacultyWorkload', facultyWorkloadSchema),
  DepartmentResource: mongoose.model('DepartmentResource', departmentSchema)
};
