import { Router } from 'express';
import Note from '../models/Note.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { requireFields } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.get('/', asyncHandler(async (req, res) => {
  const { q, sort = 'newest' } = req.query;
  const filter = { owner: req.user._id };
  if (q) filter.$or = [
    { title: { $regex: String(q), $options: 'i' } },
    { content: { $regex: String(q), $options: 'i' } },
  ];
  const sortMap = { newest: { pinned: -1, updatedAt: -1 }, oldest: { createdAt: 1 }, title: { title: 1 } };
  const items = await Note.find(filter).sort(sortMap[sort] || sortMap.newest);
  res.json({ success: true, data: { items } });
}));

router.post('/', requireFields(['title', 'content']), asyncHandler(async (req, res) => {
  const note = await Note.create({ owner: req.user._id, title: req.body.title, content: req.body.content, pinned: req.body.pinned === true });
  res.status(201).json({ success: true, message: 'Note created.', data: { note } });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, owner: req.user._id });
  if (!note) throw new AppError('Note not found.', 404);
  res.json({ success: true, data: { note } });
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  const allowed = ['title', 'content', 'pinned'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const note = await Note.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, { $set: updates }, { new: true, runValidators: true });
  if (!note) throw new AppError('Note not found.', 404);
  res.json({ success: true, message: 'Note updated.', data: { note } });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!note) throw new AppError('Note not found.', 404);
  res.json({ success: true, message: 'Note deleted.' });
}));

export default router;
