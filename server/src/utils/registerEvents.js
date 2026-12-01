import { eventBus } from './eventBus.js';
import { createNotification } from './notifications.js';

export function registerEventHandlers() {
  eventBus.on('application:created', ({ application, opportunity }) => {
    console.log(`[event] application:created ${application._id}`);
    createNotification({
      user: application.recruiter,
      title: 'New application received',
      message: `A candidate applied for ${opportunity.title}.`,
      kind: 'application',
      link: '/manage',
    }).catch((error) => console.error(`Notification creation failed: ${error.message}`));
  });

  eventBus.on('application:status', ({ application, opportunity }) => {
    console.log(`[event] application:status ${application._id} -> ${application.status}`);
    createNotification({
      user: application.applicant,
      title: 'Application status updated',
      message: `Your application for ${opportunity.title} is now ${application.status.toLowerCase()}.`,
      kind: 'status',
      link: '/applications',
    }).catch((error) => console.error(`Notification creation failed: ${error.message}`));
  });
}
