# SLA Implementation Guide

## Overview

This document describes the SLA (Service Level Agreement) system implemented for the Permit Management Workflow. The system tracks task deadlines with a 3-day SLA for all tasks (except PKKPR which is the initial trigger task) and sends automatic notifications when tasks are due or overdue.

## Features Implemented

### 1. **SLA Tracking**
- Each task has a 3-day SLA starting when its prerequisites are met
- PKKPR task has no SLA as it's the initial task that triggers the workflow
- SLA status tracked: `pending`, `active`, `completed`
- Real-time calculation of days remaining and days overdue

### 2. **Automatic Notifications**
- Notifications sent at specific intervals:
  - **Day 3** (Due date): "Due today" notification
  - **Day 4** (1 day overdue): "1 day overdue" notification
  - **Day 5** (2 days overdue): "2 days overdue" notification
  - **Day 6+**: Every 3 days thereafter
- Notifications stored in database for viewing
- Notification history prevents duplicate sends

### 3. **Visual SLA Indicators**
- Color-coded badges on workflow progress:
  - **Green**: On time (2+ days remaining)
  - **Yellow**: Due soon (0-1 days remaining)
  - **Red**: Overdue
- Shows exact days remaining or days overdue
- Only displayed for active tasks (not completed or pending)

### 4. **Scheduled Job**
- Daily check at 9:00 AM for overdue tasks
- Automatic notification creation and sending
- Cleanup of old notifications (>30 days)
- Initial check runs 5 seconds after server starts

## Technical Implementation

### Backend Components

#### 1. Database Schema (`backend/db/permitWorkflow.js`)
```javascript
slaTracking: {
  masterPlan: { startDate, dueDate, status, notificationsSent: [] },
  sitePlan: { startDate, dueDate, status, notificationsSent: [] },
  // ... all other tasks
}
```

#### 2. SLA Service (`backend/services/slaService.js`)
**Key Methods:**
- `initializeSLA(projectCode, taskName)` - Start SLA when prerequisites met
- `completeSLA(projectCode, taskName)` - Mark task complete
- `isOverdue(slaData)` - Check if task is overdue
- `getDaysOverdue(slaData)` - Calculate days overdue
- `getDaysRemaining(slaData)` - Calculate days remaining
- `getAllOverdueTasks()` - Get all overdue tasks across projects
- `getTasksNeedingNotification()` - Get tasks needing notification
- `triggerSLAForAvailableTasks(projectCode)` - Start SLA for newly available tasks

#### 3. Notification Service (`backend/services/notificationService.js`)
**Key Methods:**
- `createNotification(data)` - Create notification record
- `sendSLAReminder(taskData)` - Send SLA notification
- `getNotificationsByRole(role)` - Get all notifications for a role
- `getUnreadNotificationsByRole(role)` - Get unread notifications
- `markAsRead(notificationId)` - Mark notification as read
- `markAllAsReadForRole(role)` - Mark all as read for role

#### 4. Scheduled Job (`backend/jobs/slaChecker.js`)
**Functionality:**
- Runs daily at 9:00 AM (cron: `0 9 * * *`)
- Checks all projects for overdue tasks
- Sends notifications based on notification rules
- Cleans up notifications older than 30 days
- Initial check runs 5 seconds after server startup

#### 5. Workflow Routes (`backend/routes/permit-workflow.js`)
**Updated Endpoints:**
- All completion endpoints now trigger SLA initialization
- All endpoints mark SLA as completed when task is done
- `/api/permit-workflow/sla/:projectCode` - Get SLA status
- `/api/permit-workflow/projects` - Returns projects with SLA data

#### 6. Notification Routes (`backend/routes/notifications.js`)
**Endpoints:**
- `GET /api/notifications` - Get all notifications for current user
- `GET /api/notifications/unread` - Get unread notifications
- `GET /api/notifications/count` - Get notification count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Frontend Components

#### 1. WorkflowProgress Component (`frontend/src/components/WorkflowProgress.js`)
**Updates:**
- Now accepts `slaStatuses` prop
- Displays SLA badges next to task names
- Color-coded badges: green (on time), yellow (due soon), red (overdue)
- Shows days remaining or days overdue

#### 2. Workflow Pages (Perizinan, Sertifikasi, PBB)
**Updates:**
- Fetch SLA data from API
- Pass SLA data to WorkflowProgress component
- Refresh SLA data when tasks are completed

#### 3. NotificationBell Component (`frontend/src/components/NotificationBell.js`)
**Features:**
- Bell icon with unread count badge
- Dropdown with notification list
- Color-coded notifications (yellow for due soon, red for overdue)
- Mark as read / Mark all as read functionality
- Auto-refresh every 60 seconds
- Displays: project name, task name, message, timestamp

#### 4. API Service (`frontend/src/services/api.js`)
**New Methods:**
- `permitWorkflowAPI.getSLA(projectCode)` - Get SLA status
- `notificationAPI.getAll()` - Get all notifications
- `notificationAPI.getUnread()` - Get unread notifications
- `notificationAPI.getCount()` - Get notification count
- `notificationAPI.markAsRead(id)` - Mark as read
- `notificationAPI.markAllAsRead()` - Mark all as read

## SLA Workflow Logic

### Task Prerequisites and SLA Triggers

| Task | Prerequisites | SLA Starts When |
|------|--------------|-----------------|
| **PKKPR** | None | No SLA (initial task) |
| **Master Plan** | PKKPR completed | PKKPR completed |
| **HGB Induk Status** | PKKPR completed | PKKPR completed |
| **Site Plan** | Master Plan + HGB Induk Status | Both prerequisites completed |
| **PBG Induk** | Site Plan completed | Site Plan completed |
| **HGB Pecahan Status** | Site Plan completed | Site Plan completed |
| **PBB Induk Status** | HGB Induk Status updated | HGB Induk Status updated |
| **NOP PBB per Unit** | Site Plan completed | Site Plan completed |
| **PBG Pecahan** | PBG Induk completed | PBG Induk completed |
| **SLF** (Optional) | None | Never (optional) |
| **Penggabungan** (Optional) | None | Never (optional) |

### Example Workflow Timeline

**Day 1 - 9:00 AM:**
- User completes PKKPR
- SLA starts for:
  - Master Plan (due Day 4, 9:00 AM)
  - HGB Induk Status (due Day 4, 9:00 AM)

**Day 4 - 9:00 AM:**
- Scheduled job runs
- Sends "Due today" notifications for Master Plan and HGB Induk Status

**Day 4 - 2:00 PM:**
- User completes Master Plan
- Master Plan SLA marked as completed
- No new SLA starts (Site Plan needs HGB Induk Status too)

**Day 5 - 9:00 AM:**
- Scheduled job runs
- Sends "1 day overdue" notification for HGB Induk Status

**Day 5 - 3:00 PM:**
- Sertifikasi user updates HGB Induk Status
- HGB Induk Status SLA marked as completed
- SLA starts for:
  - Site Plan (due Day 8, 3:00 PM)
  - PBB Induk Status (due Day 8, 3:00 PM)

## Installation & Setup

### Backend Dependencies
```bash
cd backend
npm install node-cron
```

### Running the System
```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm start
```

### Manual SLA Check (Testing)
```bash
POST http://localhost:5000/api/sla/check-now
Headers: Authorization: Bearer <token>
```

## API Endpoints Summary

### SLA Endpoints
- `GET /api/permit-workflow/sla/:projectCode` - Get SLA status for project
- `GET /api/permit-workflow/sla/overdue/all` - Get all overdue tasks
- `POST /api/sla/check-now` - Manually trigger SLA check (testing)

### Notification Endpoints
- `GET /api/notifications` - Get all notifications for current user
- `GET /api/notifications/unread` - Get unread notifications
- `GET /api/notifications/count` - Get notification count
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `DELETE /api/notifications/:id` - Delete notification

## Configuration

### SLA Duration
Change in `backend/services/slaService.js`:
```javascript
this.SLA_DAYS = 3; // Change to desired number of days
```

### Scheduled Job Time
Change in `backend/jobs/slaChecker.js`:
```javascript
// Run at different time (e.g., 8:30 AM)
cron.schedule('30 8 * * *', () => {
  checkOverdueTasks();
});
```

### Notification Frequency
Modify in `backend/services/slaService.js` > `getTasksNeedingNotification()`:
```javascript
// Current: Due today, 1 day overdue, 2 days overdue, then every 3 days
// Customize notification triggers as needed
```

## Usage Instructions

### For Users

1. **Viewing SLA Status:**
   - Open any project workflow
   - SLA badges appear next to each task
   - Green = on time, Yellow = due soon, Red = overdue

2. **Viewing Notifications:**
   - Click the notification bell icon in the header
   - See all unread SLA reminders
   - Click "X" to mark individual notifications as read
   - Click "Mark all as read" to clear all notifications

3. **Understanding Notifications:**
   - Notifications show which task is due/overdue
   - Project name, task name, and status are displayed
   - Timestamp shows when notification was created

### For Administrators

1. **Monitoring SLAs:**
   - Use `GET /api/permit-workflow/sla/overdue/all` to see all overdue tasks
   - Check server logs for scheduled job execution

2. **Manual Testing:**
   - Use `POST /api/sla/check-now` to trigger immediate SLA check
   - Useful for testing notification system

## Troubleshooting

### SLA Not Starting
- Check that prerequisites are met
- Verify task is not optional (SLF, Penggabungan)
- Check server logs for errors

### Notifications Not Sending
- Verify scheduled job is running (check server logs at 9:00 AM)
- Check notification rules in `getTasksNeedingNotification()`
- Ensure task is marked as `active` status

### SLA Indicators Not Showing
- Verify API call to `/api/permit-workflow/sla/:projectCode` succeeds
- Check browser console for errors
- Ensure `slaStatuses` prop is passed to WorkflowProgress component

## Future Enhancements

Potential improvements:
1. Email/SMS notifications
2. Configurable SLA per task type
3. SLA dashboard for administrators
4. SLA reports and analytics
5. Escalation rules for severely overdue tasks
6. Custom notification schedules per role
7. SLA pause/resume functionality
8. Business days vs calendar days option

## Notes

- SLA tracking starts automatically when prerequisites are met
- Completing a task automatically marks its SLA as completed
- Optional tasks (SLF, Penggabungan) do not have SLA tracking
- Notifications are role-based (sent to responsible role only)
- Old notifications (>30 days) are automatically cleaned up
- The system uses in-memory database (resets on server restart)
