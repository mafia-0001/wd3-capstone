import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import Application from '../models/Application.js';
import Opportunity from '../models/Opportunity.js';
import User from '../models/User.js';

const router = Router();

router.get('/summary', protect, asyncHandler(async (req, res) => {
  const id = req.user._id;
  if (req.user.role === 'student') {
    const [totalApplications, saved, statusCounts, recentApplications, recommended] = await Promise.all([
      Application.countDocuments({ applicant: id }),
      User.findById(id).select('savedOpportunities'),
      Application.aggregate([{ $match: { applicant: id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Application.find({ applicant: id }).sort({ createdAt: -1 }).limit(5).populate('opportunity', 'title company type status'),
      Opportunity.find({ status: 'Active', deadline: { $gte: new Date() } }).sort({ createdAt: -1 }).limit(4),
    ]);
    const studentSkills = (req.user.profile?.skills || []).map((skill) => skill.toLowerCase());
    const recommendations = recommended.map((opportunity) => {
      const item = opportunity.toObject();
      item.matchedSkills = (item.skills || []).filter((skill) => studentSkills.includes(skill.toLowerCase()));
      item.matchScore = item.skills?.length ? Math.round((item.matchedSkills.length / item.skills.length) * 100) : 0;
      return item;
    }).sort((a, b) => b.matchScore - a.matchScore);
    return res.json({ success: true, data: {
      role: 'student', stats: { totalApplications, savedOpportunities: saved?.savedOpportunities.length || 0, interviews: statusCounts.find((x) => x._id === 'Shortlisted')?.count || 0 },
      statusCounts, recentApplications, recommended: recommendations,
    } });
  }

  if (req.user.role === 'recruiter') {
    const [listings, applications, statusCounts, recentApplications] = await Promise.all([
      Opportunity.countDocuments({ createdBy: id }),
      Application.countDocuments({ recruiter: id }),
      Application.aggregate([{ $match: { recruiter: id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Application.find({ recruiter: id }).sort({ createdAt: -1 }).limit(6)
        .populate('applicant', 'name profile.headline')
        .populate('opportunity', 'title company'),
    ]);
    return res.json({ success: true, data: {
      role: 'recruiter', stats: { listings, applications, shortlisted: statusCounts.find((x) => x._id === 'Shortlisted')?.count || 0 },
      statusCounts, recentApplications,
    } });
  }

  const [users, activeOpportunities, applications, roleCounts, recentOpportunities] = await Promise.all([
    User.countDocuments(),
    Opportunity.countDocuments({ status: 'Active' }),
    Application.countDocuments(),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Opportunity.find().sort({ createdAt: -1 }).limit(6).populate('createdBy', 'name'),
  ]);
  res.json({ success: true, data: { role: 'admin', stats: { users, activeOpportunities, applications }, roleCounts, recentOpportunities } });
}));

export default router;
