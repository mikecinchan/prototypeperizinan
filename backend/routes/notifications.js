import express from 'express';
import { db } from '../db/index.js';
import { NotificationService } from '../services/notificationService.js';

const router = express.Router();
const notificationService = new NotificationService(db);

// Get all notifications for current user's role
router.get('/', (req, res) => {
  try {
    const { role } = req.user;
    const notifications = notificationService.getNotificationsByRole(role);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get unread notifications for current user's role
router.get('/unread', (req, res) => {
  try {
    const { role } = req.user;
    const notifications = notificationService.getUnreadNotificationsByRole(role);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get notification count for current user's role
router.get('/count', (req, res) => {
  try {
    const { role } = req.user;
    const count = notificationService.getNotificationCountByRole(role);
    res.json(count);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark notification as read
router.put('/:id/read', (req, res) => {
  try {
    const { id } = req.params;
    const notification = notificationService.markAsRead(parseInt(id));
    if (notification) {
      res.json({ message: 'Notification marked as read', notification });
    } else {
      res.status(404).json({ error: 'Notification not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark all notifications as read for current user's role
router.put('/read-all', (req, res) => {
  try {
    const { role } = req.user;
    const count = notificationService.markAllAsReadForRole(role);
    res.json({ message: `${count} notifications marked as read` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a notification
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const success = notificationService.deleteNotification(parseInt(id));
    if (success) {
      res.json({ message: 'Notification deleted successfully' });
    } else {
      res.status(404).json({ error: 'Notification not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
