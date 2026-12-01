import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 6000 },
  type: { type: String, enum: ['Internship', 'Full-time', 'Part-time', 'Mentorship', 'Freelance'], required: true },
  workMode: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'Remote' },
  location: { type: String, required: true, trim: true },
  skills: [{ type: String, trim: true }],
  stipend: { type: Number, min: 0, default: 0 },
  stipendPeriod: { type: String, enum: ['month', 'year', 'project', 'unpaid'], default: 'month' },
  openings: { type: Number, min: 1, default: 1 },
  deadline: { type: Date, required: true, validate: { validator: (value) => value > new Date(), message: 'Application deadline must be in the future.' } },
  status: { type: String, enum: ['Active', 'Closed', 'Draft'], default: 'Active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicationCount: { type: Number, default: 0 },
}, { timestamps: true });

opportunitySchema.index({ title: 'text', company: 'text', description: 'text', skills: 'text' });

export default mongoose.model('Opportunity', opportunitySchema);
