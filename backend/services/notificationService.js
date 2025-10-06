// Notification Service for SLA reminders
export class NotificationService {
  constructor(db) {
    this.db = db;

    // Initialize notifications array if not exists
    if (!this.db.notifications) {
      this.db.notifications = [];
    }
  }

  // Create a notification
  createNotification(data) {
    const notification = {
      id: this.db.notifications.length + 1,
      projectCode: data.projectCode,
      projectName: data.projectName,
      taskName: data.taskName,
      taskLabel: data.taskLabel,
      assignedRole: data.assignedRole,
      type: data.type, // 'due-today', 'overdue-1', 'overdue-2', etc.
      daysOverdue: data.daysOverdue || 0,
      daysRemaining: data.daysRemaining || 0,
      dueDate: data.dueDate,
      message: data.message,
      read: false,
      createdAt: new Date().toISOString()
    };

    this.db.notifications.push(notification);
    return notification;
  }

  // Send SLA reminder notification
  sendSLAReminder(taskData) {
    const { projectCode, projectName, taskName, assignedRole, notificationType, daysOverdue, daysRemaining, slaData } = taskData;

    // Generate notification message
    let message = '';
    if (notificationType === 'due-today') {
      message = `Task is due today. Please complete as soon as possible.`;
    } else if (notificationType.startsWith('overdue-')) {
      const days = parseInt(notificationType.split('-')[1]);
      message = `Task is ${days} day${days > 1 ? 's' : ''} overdue. Immediate action required.`;
    }

    const taskLabel = this.getTaskLabel(taskName);

    const notification = this.createNotification({
      projectCode,
      projectName,
      taskName,
      taskLabel,
      assignedRole,
      type: notificationType,
      daysOverdue,
      daysRemaining,
      dueDate: slaData.dueDate,
      message
    });

    // In a real application, you would send emails, push notifications, etc. here
    console.log(`[NOTIFICATION] Sent to ${assignedRole}: ${projectName} - ${taskLabel} - ${message}`);

    return notification;
  }

  // Get notifications for a specific role
  getNotificationsByRole(role) {
    return this.db.notifications
      .filter(n => n.assignedRole === role)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Get unread notifications for a specific role
  getUnreadNotificationsByRole(role) {
    return this.db.notifications
      .filter(n => n.assignedRole === role && !n.read)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Mark notification as read
  markAsRead(notificationId) {
    const notification = this.db.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      notification.readAt = new Date().toISOString();
      return notification;
    }
    return null;
  }

  // Mark all notifications as read for a role
  markAllAsReadForRole(role) {
    const notifications = this.db.notifications.filter(n => n.assignedRole === role && !n.read);
    notifications.forEach(n => {
      n.read = true;
      n.readAt = new Date().toISOString();
    });
    return notifications.length;
  }

  // Delete notification
  deleteNotification(notificationId) {
    const index = this.db.notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      this.db.notifications.splice(index, 1);
      return true;
    }
    return false;
  }

  // Get notification count by role
  getNotificationCountByRole(role) {
    const all = this.db.notifications.filter(n => n.assignedRole === role).length;
    const unread = this.db.notifications.filter(n => n.assignedRole === role && !n.read).length;
    return { all, unread };
  }

  // Get task label
  getTaskLabel(taskName) {
    const labelMapping = {
      masterPlan: 'Master Plan',
      sitePlan: 'Site Plan',
      pbgInduk: 'PBG Induk',
      pbgPecahan: 'PBG Pecahan',
      slf: 'SLF',
      hgbIndukStatus: 'HGB Induk Status',
      hgbPecahanStatus: 'HGB Pecahan Status',
      penggabunganSertifikat: 'Penggabungan Sertifikat',
      pbbIndukStatus: 'PBB Induk Status',
      nopPbbUnit: 'NOP PBB per Unit'
    };

    return labelMapping[taskName] || taskName;
  }

  // Clear old notifications (older than 30 days)
  clearOldNotifications() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const initialCount = this.db.notifications.length;
    this.db.notifications = this.db.notifications.filter(n => {
      const createdAt = new Date(n.createdAt);
      return createdAt > thirtyDaysAgo;
    });

    const deletedCount = initialCount - this.db.notifications.length;
    return deletedCount;
  }
}
