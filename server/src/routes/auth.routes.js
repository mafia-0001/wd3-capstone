import { Router } from 'express';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { createToken } from '../utils/token.js';
import { protect } from '../middleware/auth.js';
import { requireFields } from '../middleware/validate.js';

const router = Router();

router.post('/register', requireFields(['name', 'email', 'password']), asyncHandler(async (req, res) => {
  const { name, email, password, role = 'student' } = req.body;
  if (!['student', 'recruiter'].includes(role)) throw new AppError('Choose either student or recruiter as your role.', 400);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError('Enter a valid email address.', 400);
  if (String(password).length < 8) throw new AppError('Password must contain at least 8 characters.', 400);
  const user = await User.create({ name, email, password, role });
  const token = createToken(user);
  res.status(201).json({ success: true, message: 'Account created successfully.', data: { user, token } });
}));

router.post('/login', requireFields(['email', 'password']), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!user || !user.isActive || !(await user.comparePassword(req.body.password))) {
    throw new AppError('Email or password is incorrect.', 401);
  }
  const token = createToken(user);
  res.json({ success: true, message: 'Welcome back.', data: { user, token } });
}));

router.get('/me', protect, asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
}));

router.patch('/profile', protect, asyncHandler(async (req, res) => {
  const allowed = ['headline', 'bio', 'location', 'skills', 'portfolioUrl', 'resumeUrl', 'companyName', 'companyWebsite'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[`profile.${key}`] = req.body[key];
  }
  if (req.body.name !== undefined) updates.name = req.body.name;
  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
  res.json({ success: true, message: 'Profile updated.', data: { user } });
}));

export default router;
