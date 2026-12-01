import { Router } from 'express';
import mongoose from 'mongoose';
import Opportunity from '../models/Opportunity.js';
import Application from '../models/Application.js';
import ChatMessage from '../models/ChatMessage.js';
import User from '../models/User.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { requireFields } from '../middleware/validate.js';

const router = Router();
const fields = ['title', 'company', 'description', 'type', 'location', 'deadline'];

router.get('/', asyncHandler(async (req, res) => {
  const { q, type, location, skill, workMode, sort = 'newest' } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, Math.max(1, Number.parseInt(req.query.limit, 10) || 9));
  const filter = { status: 'Active', deadline: { $gte: new Date() } };
  if (type && type !== 'All') filter.type = type;
  if (workMode && workMode !== 'All') filter.workMode = workMode;
  if (location) filter.location = { $regex: String(location), $options: 'i' };
  if (skill) filter.skills = { $in: [new RegExp(String(skill), 'i')] };
  if (q) filter.$or = [
    { title: { $regex: String(q), $options: 'i' } },
    { company: { $regex: String(q), $options: 'i' } },
    { description: { $regex: String(q), $options: 'i' } },
    { skills: { $in: [new RegExp(String(q), 'i')] } },
  ];
  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, stipend: { stipend: -1 }, deadline: { deadline: 1 } };
  const [items, total] = await Promise.all([
    Opportunity.find(filter).sort(sortMap[sort] || sortMap.newest).skip((page - 1) * limit).limit(limit).populate('createdBy', 'name profile.companyName'),
    Opportunity.countDocuments(filter),
  ]);
  res.json({ success: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}));

router.get('/mine', protect, allowRoles('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
  const items = await Opportunity.find(filter).sort({ createdAt: -1 }).populate('createdBy', 'name email profile.companyName');
  res.json({ success: true, data: { items } });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid opportunity ID.', 400);
  const opportunity = await Opportunity.findById(req.params.id).populate('createdBy', 'name email profile.companyName profile.companyWebsite');
  if (!opportunity || opportunity.status === 'Draft') throw new AppError('Opportunity not found.', 404);
  res.json({ success: true, data: { opportunity } });
}));

router.post('/', protect, allowRoles('recruiter', 'admin'), requireFields(fields), asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.create({ ...req.body, createdBy: req.user._id, company: req.body.company || req.user.profile.companyName || req.user.name });
  res.status(201).json({ success: true, message: 'Opportunity published.', data: { opportunity } });
}));

router.patch('/:id', protect, allowRoles('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) throw new AppError('Opportunity not found.', 404);
  if (req.user.role !== 'admin' && String(opportunity.createdBy) !== String(req.user._id)) throw new AppError('You can only edit your own listings.', 403);
  const allowed = ['title', 'company', 'description', 'type', 'workMode', 'location', 'skills', 'stipend', 'stipendPeriod', 'openings', 'deadline', 'status'];
  for (const key of allowed) if (req.body[key] !== undefined) opportunity[key] = req.body[key];
  await opportunity.save();
  res.json({ success: true, message: 'Opportunity updated.', data: { opportunity } });
}));

router.delete('/:id', protect, allowRoles('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) throw new AppError('Opportunity not found.', 404);
  if (req.user.role !== 'admin' && String(opportunity.createdBy) !== String(req.user._id)) throw new AppError('You can only delete your own listings.', 403);
  const applications = await Application.find({ opportunity: opportunity._id }).select('_id');
  const applicationIds = applications.map((item) => item._id);
  await ChatMessage.deleteMany({ application: { $in: applicationIds } });
  await Application.deleteMany({ opportunity: opportunity._id });
  await opportunity.deleteOne();
  await User.updateMany({}, { $pull: { savedOpportunities: opportunity._id } });
  res.json({ success: true, message: 'Opportunity deleted.' });
}));

router.post('/:id/save', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findOne({ _id: req.params.id, status: 'Active' });
  if (!opportunity) throw new AppError('Opportunity not found.', 404);
  const alreadySaved = req.user.savedOpportunities.some((id) => String(id) === String(opportunity._id));
  await User.updateOne({ _id: req.user._id }, alreadySaved
    ? { $pull: { savedOpportunities: opportunity._id } }
    : { $addToSet: { savedOpportunities: opportunity._id } });
  res.json({ success: true, message: alreadySaved ? 'Opportunity removed from saved list.' : 'Opportunity saved.', data: { saved: !alreadySaved } });
}));

router.get('/saved/list', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({ path: 'savedOpportunities', populate: { path: 'createdBy', select: 'name' } });
  res.json({ success: true, data: { items: user.savedOpportunities } });
}));

export default router;
