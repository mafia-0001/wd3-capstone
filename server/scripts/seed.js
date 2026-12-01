import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDatabase } from '../src/config/db.js';
import User from '../src/models/User.js';
import Opportunity from '../src/models/Opportunity.js';

const demoUsers = [
  { name: 'Demo Student', email: 'student@moneymaker.local', password: 'Student@12345', role: 'student', profile: { headline: 'Computer Science Student', location: 'Delhi, India', skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'], resumeUrl: 'https://example.com/resume.pdf' } },
  { name: 'Demo Recruiter', email: 'recruiter@moneymaker.local', password: 'Recruiter@12345', role: 'recruiter', profile: { headline: 'Talent Partner', companyName: 'Northstar Labs', companyWebsite: 'https://example.com', location: 'Gurugram, India' } },
  { name: 'MoneyMaker Admin', email: 'admin@moneymaker.local', password: 'Admin@12345', role: 'admin' },
];

try {
  await connectDatabase();
  const users = {};
  for (const entry of demoUsers) {
    let user = await User.findOne({ email: entry.email }).select('+password');
    if (!user) user = await User.create(entry);
    else {
      user.name = entry.name;
      user.role = entry.role;
      user.profile = entry.profile || user.profile;
      if (!(await bcrypt.compare(entry.password, user.password || ''))) user.password = entry.password;
      await user.save();
    }
    users[entry.role] = user;
  }

  const existing = await Opportunity.countDocuments({ createdBy: users.recruiter._id });
  if (!existing) {
    const days = (n) => new Date(Date.now() + n * 86400000);
    await Opportunity.insertMany([
      { title: 'Frontend Engineering Intern', company: 'Northstar Labs', description: 'Work with product engineers to build accessible, responsive interfaces. You will contribute to real features, code reviews and component systems.', type: 'Internship', workMode: 'Hybrid', location: 'Gurugram, India', skills: ['React', 'JavaScript', 'CSS', 'Git'], stipend: 18000, stipendPeriod: 'month', openings: 3, deadline: days(30), createdBy: users.recruiter._id },
      { title: 'Backend Developer Intern', company: 'Northstar Labs', description: 'Build and test REST APIs, work with MongoDB data models and learn production backend practices with an experienced team.', type: 'Internship', workMode: 'Remote', location: 'Remote, India', skills: ['Node.js', 'Express', 'MongoDB', 'REST API'], stipend: 15000, stipendPeriod: 'month', openings: 2, deadline: days(25), createdBy: users.recruiter._id },
      { title: 'Product Design Mentorship', company: 'Northstar Labs', description: 'A structured four-week mentorship for students interested in product thinking, user research, wireframing and design systems.', type: 'Mentorship', workMode: 'Remote', location: 'Remote', skills: ['Figma', 'UI Design', 'Research'], stipend: 0, stipendPeriod: 'unpaid', openings: 5, deadline: days(40), createdBy: users.recruiter._id },
      { title: 'Junior Full-stack Engineer', company: 'Northstar Labs', description: 'Join a small engineering team to ship customer-facing features across the React frontend and Node.js services.', type: 'Full-time', workMode: 'On-site', location: 'Delhi, India', skills: ['React', 'Node.js', 'MongoDB', 'TypeScript'], stipend: 420000, stipendPeriod: 'year', openings: 1, deadline: days(45), createdBy: users.recruiter._id },
      { title: 'Data Analytics Project Associate', company: 'Northstar Labs', description: 'Support product analytics by cleaning datasets, writing queries and communicating insights to product teams.', type: 'Part-time', workMode: 'Hybrid', location: 'Noida, India', skills: ['SQL', 'Python', 'Excel', 'Analytics'], stipend: 12000, stipendPeriod: 'month', openings: 2, deadline: days(35), createdBy: users.recruiter._id },
    ]);
  }

  console.log('Seed complete. Demo accounts:');
  console.log('Student: student@moneymaker.local / Student@12345');
  console.log('Recruiter: recruiter@moneymaker.local / Recruiter@12345');
  console.log('Admin: admin@moneymaker.local / Admin@12345');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
