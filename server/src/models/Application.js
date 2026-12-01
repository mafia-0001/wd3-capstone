import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverLetter: { type: String, trim: true, maxlength: 2000, default: '' },
  resumeUrl: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['Submitted', 'Under review', 'Shortlisted', 'Rejected', 'Hired'], default: 'Submitted' },
  statusNote: { type: String, trim: true, maxlength: 500, default: '' },
}, { timestamps: true });

applicationSchema.index({ opportunity: 1, applicant: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
