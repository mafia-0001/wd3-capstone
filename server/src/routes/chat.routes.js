import { Router } from 'express';
import Application from '../models/Application.js';
import ChatMessage from '../models/ChatMessage.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';

const router = Router();
router.use(protect);

async function getParticipantApplication(applicationId, userId) {
  const application = await Application.findById(applicationId);
  if (!application) throw new AppError('Application not found.', 404);
  const participant = [application.applicant, application.recruiter].some((id) => String(id) === String(userId));
  if (!participant) throw new AppError('You are not part of this conversation.', 403);
  return application;
}

router.get('/:applicationId/messages', asyncHandler(async (req, res) => {
  await getParticipantApplication(req.params.applicationId, req.user._id);
  const items = await ChatMessage.find({ application: req.params.applicationId })
    .sort({ createdAt: 1 }).limit(100).populate('sender', 'name role');
  res.json({ success: true, data: { items } });
}));

export { getParticipantApplication };
export default router;
