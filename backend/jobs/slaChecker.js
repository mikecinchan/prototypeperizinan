import cron from 'node-cron';
import { db } from '../db/index.js';
import { SLAService } from '../services/slaService.js';
import { NotificationService } from '../services/notificationService.js';

const slaService = new SLAService(db);
const notificationService = new NotificationService(db);

// Check for overdue tasks and send notifications
export function checkOverdueTasks() {
  console.log('[SLA Checker] Running SLA check at', new Date().toISOString());

  try {
    // Get tasks that need notification
    const tasksToNotify = slaService.getTasksNeedingNotification();

    console.log(`[SLA Checker] Found ${tasksToNotify.length} tasks needing notification`);

    // Send notifications for each task
    for (const task of tasksToNotify) {
      const notification = notificationService.sendSLAReminder(task);

      // Mark notification as sent in SLA tracking
      slaService.markNotificationSent(
        task.projectCode,
        task.taskName,
        task.notificationType
      );

      console.log(`[SLA Checker] Sent notification for ${task.projectName} - ${slaService.getTaskLabel(task.taskName)}`);
    }

    // Clean up old notifications (older than 30 days)
    const deletedCount = notificationService.clearOldNotifications();
    if (deletedCount > 0) {
      console.log(`[SLA Checker] Cleaned up ${deletedCount} old notifications`);
    }

    console.log('[SLA Checker] SLA check completed successfully');
  } catch (error) {
    console.error('[SLA Checker] Error during SLA check:', error);
  }
}

// Schedule SLA checker to run daily at 9:00 AM
export function startSLAScheduler() {
  // Run at 9:00 AM every day (0 9 * * *)
  cron.schedule('0 9 * * *', () => {
    checkOverdueTasks();
  });

  console.log('[SLA Scheduler] Started - will run daily at 9:00 AM');

  // Also run immediately on startup for testing
  setTimeout(() => {
    console.log('[SLA Scheduler] Running initial check...');
    checkOverdueTasks();
  }, 5000); // Run 5 seconds after server starts
}

// Manual trigger endpoint helper
export function runManualSLACheck() {
  console.log('[SLA Checker] Manual check triggered');
  checkOverdueTasks();
}
