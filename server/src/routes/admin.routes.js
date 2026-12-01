import { Router } from 'express';
import User from '../models/User.js';
import Opportunity from '../models/Opportunity.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';

const router = Router();
router.use(protect, allowRoles('admin'));

router.get('/users', asyncHandler(async (req, res) => {
  const { role, q } = req.query;
  const filter = {};
  if (role && ['student', 'recruiter', 'admin'].includes(role)) filter.role = role;
  if (q) filter.$or = [{ name: { $regex: String(q), $options: 'i' } }, { email: { $regex: String(q), $options: 'i' } }];
  const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, data: { users } });
}));

router.patch('/users/:id/status', asyncHandler(async (req, res) => {
  if (typeof req.body.isActive !== 'boolean') throw new AppError('isActive must be true or false.', 400);
  if (String(req.params.id) === String(req.user._id)) throw new AppError('You cannot deactivate your own account.', 400);
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true }).select('-password');
  if (!user) throw new AppError('User not found.', 404);
  res.json({ success: true, message: `Account ${user.isActive ? 'activated' : 'deactivated'}.`, data: { user } });
}));

router.patch('/opportunities/:id/status', asyncHandler(async (req, res) => {
  if (!['Active', 'Closed', 'Draft'].includes(req.body.status)) throw new AppError('Invalid opportunity status.', 400);
  const opportunity = await Opportunity.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!opportunity) throw new AppError('Opportunity not found.', 404);
  res.json({ success: true, message: 'Opportunity status updated.', data: { opportunity } });
}));

export default router;
