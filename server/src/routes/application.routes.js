import { Router } from 'express';
import Application from '../models/Application.js';
import Opportunity from '../models/Opportunity.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { eventBus } from '../utils/eventBus.js';

const router = Router();

router.post('/', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const { opportunityId, coverLetter = '', resumeUrl = '' } = req.body;
  if (!opportunityId) throw new AppError('opportunityId is required.', 400);
  const opportunity = await Opportunity.findOne({ _id: opportunityId, status: 'Active', deadline: { $gte: new Date() } });
  if (!opportunity) throw new AppError('This opportunity is no longer accepting applications.', 404);
  const application = await Application.create({
    opportunity: opportunity._id,
    applicant: req.user._id,
    recruiter: opportunity.createdBy,
    coverLetter,
    resumeUrl: resumeUrl || req.user.profile.resumeUrl || '',
  });
  await Opportunity.updateOne({ _id: opportunity._id }, { $inc: { applicationCount: 1 } });
  eventBus.emit('application:created', { application, opportunity });
  res.status(201).json({ success: true, message: 'Application submitted.', data: { application } });
}));

router.get('/mine', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const items = await Application.find({ applicant: req.user._id })
    .sort({ createdAt: -1 })
    .populate('opportunity', 'title company type location workMode deadline status createdBy');
  res.json({ success: true, data: { items } });
}));

router.get('/opportunity/:opportunityId', protect, allowRoles('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(req.params.opportunityId);
  if (!opportunity) throw new AppError('Opportunity not found.', 404);
  if (req.user.role !== 'admin' && String(opportunity.createdBy) !== String(req.user._id)) throw new AppError('You cannot view applicants for this listing.', 403);
  const items = await Application.find({ opportunity: opportunity._id }).sort({ createdAt: -1 }).populate('applicant', 'name email profile');
  res.json({ success: true, data: { opportunity, items } });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('opportunity', 'title company type location createdBy')
    .populate('applicant', 'name email profile')
    .populate('recruiter', 'name email profile.companyName');
  if (!application) throw new AppError('Application not found.', 404);
  const allowed = [application.applicant?._id, application.recruiter?._id].some((id) => String(id) === String(req.user._id));
  if (!allowed && req.user.role !== 'admin') throw new AppError('You cannot access this application.', 403);
  res.json({ success: true, data: { application } });
}));

router.patch('/:id/status', protect, allowRoles('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const allowedStatuses = ['Submitted', 'Under review', 'Shortlisted', 'Rejected', 'Hired'];
  if (!allowedStatuses.includes(req.body.status)) throw new AppError(`status must be one of: ${allowedStatuses.join(', ')}.`, 400);
  const application = await Application.findById(req.params.id).populate('opportunity', 'title');
  if (!application) throw new AppError('Application not found.', 404);
  if (req.user.role !== 'admin' && String(application.recruiter) !== String(req.user._id)) throw new AppError('You cannot update this application.', 403);
  application.status = req.body.status;
  application.statusNote = req.body.statusNote || '';
  await application.save();
  eventBus.emit('application:status', { application, opportunity: application.opportunity });
  res.json({ success: true, message: 'Application status updated.', data: { application } });
}));

export default router;
