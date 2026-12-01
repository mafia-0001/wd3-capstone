import 'dotenv/config';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';
import ChatMessage from './models/ChatMessage.js';
import { AppError } from './utils/AppError.js';
import { registerEventHandlers } from './utils/registerEvents.js';
import { getParticipantApplication } from './routes/chat.routes.js';
import authRoutes from './routes/auth.routes.js';
import opportunityRoutes from './routes/opportunity.routes.js';
import applicationRoutes from './routes/application.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import chatRoutes from './routes/chat.routes.js';
import adminRoutes from './routes/admin.routes.js';
import noteRoutes from './routes/note.routes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';

const app = express();
const server = http.createServer(app);
const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new Server(server, {
  cors: { origin: clientOrigin, methods: ['GET', 'POST'], credentials: true },
});

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'MoneyMaker API is running.' }));
app.use('/api/auth', authRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notes', noteRoutes);
app.use(notFound);
app.use(errorHandler);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required.'));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user || !user.isActive) return next(new Error('Account is unavailable.'));
    socket.user = user;
    next();
  } catch {
    next(new Error('Invalid or expired token.'));
  }
});

io.on('connection', (socket) => {
  socket.on('chat:join', async ({ applicationId } = {}, acknowledge = () => {}) => {
    try {
      await getParticipantApplication(applicationId, socket.user._id);
      const room = `application:${applicationId}`;
      socket.join(room);
      acknowledge({ success: true, room });
    } catch (error) {
      acknowledge({ success: false, message: error.message });
    }
  });

  socket.on('chat:message', async ({ applicationId, body } = {}, acknowledge = () => {}) => {
    try {
      if (typeof body !== 'string' || !body.trim() || body.trim().length > 2000) {
        throw new AppError('Message must contain 1–2000 characters.', 400);
      }
      await getParticipantApplication(applicationId, socket.user._id);
      const room = `application:${applicationId}`;
      if (!socket.rooms.has(room)) throw new AppError('Join this conversation before sending a message.', 403);
      const saved = await ChatMessage.create({ application: applicationId, sender: socket.user._id, body: body.trim() });
      const message = await saved.populate('sender', 'name role');
      io.to(room).emit('chat:message:new', message);
      console.log(`[socket] message ${message._id} in ${room}`);
      acknowledge({ success: true, data: message });
    } catch (error) {
      acknowledge({ success: false, message: error.message || 'Unable to send message.' });
    }
  });
});

const port = Number(process.env.PORT) || 5000;

try {
  await connectDatabase();
  registerEventHandlers();
  server.listen(port, () => console.log(`MoneyMaker API listening on http://localhost:${port}`));
} catch (error) {
  console.error(`Server startup failed: ${error.message}`);
  process.exit(1);
}

export { app, server, io };
