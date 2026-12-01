import Notification from '../models/Notification.js';

export async function createNotification({ user, title, message, kind = 'system', link = '' }) {
  if (!user) return;
  const notification = await Notification.create({ user, title, message, kind, link });
  return notification;
}
