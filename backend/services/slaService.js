// SLA Service for managing task deadlines and notifications
export class SLAService {
  constructor(db) {
    this.db = db;
    this.SLA_DAYS = 3; // 3 days SLA for all tasks except PKKPR
  }

  // Calculate due date (start date + 3 days)
  calculateDueDate(startDate) {
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + this.SLA_DAYS);
    return dueDate.toISOString();
  }

  // Initialize SLA for a task
  initializeSLA(projectCode, taskName) {
    const workflowStatus = this.db.workflowStatus.find(s => s.projectCode === projectCode);
    if (!workflowStatus) return null;

    // Check if SLA tracking exists
    if (!workflowStatus.slaTracking) {
      workflowStatus.slaTracking = {
        masterPlan: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        sitePlan: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        pbgInduk: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        pbgPecahan: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        slf: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        hgbIndukStatus: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        hgbPecahanStatus: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        penggabunganSertifikat: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        pbbIndukStatus: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] },
        nopPbbUnit: { startDate: null, dueDate: null, status: 'pending', notificationsSent: [] }
      };
    }

    const startDate = new Date().toISOString();
    const dueDate = this.calculateDueDate(startDate);

    workflowStatus.slaTracking[taskName] = {
      startDate,
      dueDate,
      status: 'active',
      notificationsSent: []
    };

    return { startDate, dueDate };
  }

  // Mark SLA as completed when task is done
  completeSLA(projectCode, taskName) {
    const workflowStatus = this.db.workflowStatus.find(s => s.projectCode === projectCode);
    if (!workflowStatus || !workflowStatus.slaTracking) return null;

    if (workflowStatus.slaTracking[taskName]) {
      workflowStatus.slaTracking[taskName].status = 'completed';
      workflowStatus.slaTracking[taskName].completedAt = new Date().toISOString();
    }

    return workflowStatus.slaTracking[taskName];
  }

  // Check if a task is overdue
  isOverdue(slaData) {
    if (!slaData || !slaData.dueDate || slaData.status === 'completed' || slaData.status === 'pending') {
      return false;
    }

    const now = new Date();
    const dueDate = new Date(slaData.dueDate);
    return now > dueDate;
  }

  // Get days overdue (returns 0 if not overdue, positive number if overdue)
  getDaysOverdue(slaData) {
    if (!this.isOverdue(slaData)) return 0;

    const now = new Date();
    const dueDate = new Date(slaData.dueDate);
    const diffTime = now - dueDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  // Get days remaining (negative if overdue)
  getDaysRemaining(slaData) {
    if (!slaData || !slaData.dueDate || slaData.status !== 'active') {
      return null;
    }

    const now = new Date();
    const dueDate = new Date(slaData.dueDate);
    const diffTime = dueDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  // Get SLA status for a specific task
  getSLAStatus(projectCode, taskName) {
    const workflowStatus = this.db.workflowStatus.find(s => s.projectCode === projectCode);
    if (!workflowStatus || !workflowStatus.slaTracking) return null;

    const slaData = workflowStatus.slaTracking[taskName];
    if (!slaData) return null;

    return {
      ...slaData,
      isOverdue: this.isOverdue(slaData),
      daysOverdue: this.getDaysOverdue(slaData),
      daysRemaining: this.getDaysRemaining(slaData)
    };
  }

  // Get all SLA statuses for a project
  getAllSLAStatuses(projectCode) {
    const workflowStatus = this.db.workflowStatus.find(s => s.projectCode === projectCode);
    if (!workflowStatus || !workflowStatus.slaTracking) return {};

    const statuses = {};
    for (const [taskName, slaData] of Object.entries(workflowStatus.slaTracking)) {
      statuses[taskName] = {
        ...slaData,
        isOverdue: this.isOverdue(slaData),
        daysOverdue: this.getDaysOverdue(slaData),
        daysRemaining: this.getDaysRemaining(slaData)
      };
    }

    return statuses;
  }

  // Get all overdue tasks across all projects
  getAllOverdueTasks() {
    const overdueTasks = [];

    for (const workflowStatus of this.db.workflowStatus) {
      if (!workflowStatus.slaTracking) continue;

      for (const [taskName, slaData] of Object.entries(workflowStatus.slaTracking)) {
        if (this.isOverdue(slaData)) {
          const project = this.db.projects.find(p => p.PROJECT_CODE === workflowStatus.projectCode);
          overdueTasks.push({
            projectCode: workflowStatus.projectCode,
            projectName: project ? project.PROJECT_NAME : workflowStatus.projectCode,
            taskName,
            ...slaData,
            daysOverdue: this.getDaysOverdue(slaData),
            assignedRole: this.getTaskRole(taskName)
          });
        }
      }
    }

    return overdueTasks;
  }

  // Get tasks that need notification
  getTasksNeedingNotification() {
    const tasksToNotify = [];

    for (const workflowStatus of this.db.workflowStatus) {
      if (!workflowStatus.slaTracking) continue;

      for (const [taskName, slaData] of Object.entries(workflowStatus.slaTracking)) {
        if (slaData.status !== 'active') continue;

        const daysRemaining = this.getDaysRemaining(slaData);
        const daysOverdue = this.getDaysOverdue(slaData);

        // Notify on:
        // - Due today (daysRemaining = 0)
        // - 1 day overdue
        // - 2 days overdue
        // - Every 3 days after that
        let shouldNotify = false;
        let notificationType = '';

        if (daysRemaining === 0 && !slaData.notificationsSent.includes('due-today')) {
          shouldNotify = true;
          notificationType = 'due-today';
        } else if (daysOverdue === 1 && !slaData.notificationsSent.includes('overdue-1')) {
          shouldNotify = true;
          notificationType = 'overdue-1';
        } else if (daysOverdue === 2 && !slaData.notificationsSent.includes('overdue-2')) {
          shouldNotify = true;
          notificationType = 'overdue-2';
        } else if (daysOverdue > 2 && daysOverdue % 3 === 0) {
          const notificationKey = `overdue-${daysOverdue}`;
          if (!slaData.notificationsSent.includes(notificationKey)) {
            shouldNotify = true;
            notificationType = notificationKey;
          }
        }

        if (shouldNotify) {
          const project = this.db.projects.find(p => p.PROJECT_CODE === workflowStatus.projectCode);
          tasksToNotify.push({
            projectCode: workflowStatus.projectCode,
            projectName: project ? project.PROJECT_NAME : workflowStatus.projectCode,
            taskName,
            slaData,
            notificationType,
            daysOverdue,
            daysRemaining,
            assignedRole: this.getTaskRole(taskName)
          });
        }
      }
    }

    return tasksToNotify;
  }

  // Mark notification as sent
  markNotificationSent(projectCode, taskName, notificationType) {
    const workflowStatus = this.db.workflowStatus.find(s => s.projectCode === projectCode);
    if (!workflowStatus || !workflowStatus.slaTracking) return false;

    if (workflowStatus.slaTracking[taskName]) {
      if (!workflowStatus.slaTracking[taskName].notificationsSent) {
        workflowStatus.slaTracking[taskName].notificationsSent = [];
      }
      workflowStatus.slaTracking[taskName].notificationsSent.push(notificationType);
      return true;
    }

    return false;
  }

  // Get the role responsible for a task
  getTaskRole(taskName) {
    const roleMapping = {
      masterPlan: 'perizinan',
      sitePlan: 'perizinan',
      pbgInduk: 'perizinan',
      pbgPecahan: 'perizinan',
      slf: 'perizinan',
      hgbIndukStatus: 'sertifikasi',
      hgbPecahanStatus: 'sertifikasi',
      penggabunganSertifikat: 'sertifikasi',
      pbbIndukStatus: 'pbb',
      nopPbbUnit: 'pbb'
    };

    return roleMapping[taskName] || 'unknown';
  }

  // Get friendly task name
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

  // Trigger SLA for tasks whose prerequisites are now met
  triggerSLAForAvailableTasks(projectCode) {
    const workflowStatus = this.db.workflowStatus.find(s => s.projectCode === projectCode);
    if (!workflowStatus) return [];

    const triggeredTasks = [];

    // Check each task's prerequisites and initialize SLA if met
    const tasksToCheck = [
      { name: 'masterPlan', prereq: () => workflowStatus.pkkprCompleted },
      { name: 'sitePlan', prereq: () => workflowStatus.masterPlanCompleted && workflowStatus.hgbIndukStatusUpdated },
      { name: 'pbgInduk', prereq: () => workflowStatus.sitePlanCompleted },
      { name: 'pbgPecahan', prereq: () => workflowStatus.pbgIndukCompleted },
      { name: 'hgbIndukStatus', prereq: () => workflowStatus.pkkprCompleted },
      { name: 'hgbPecahanStatus', prereq: () => workflowStatus.sitePlanCompleted },
      { name: 'pbbIndukStatus', prereq: () => workflowStatus.hgbIndukStatusUpdated },
      { name: 'nopPbbUnit', prereq: () => workflowStatus.sitePlanCompleted }
    ];

    for (const task of tasksToCheck) {
      const slaData = workflowStatus.slaTracking[task.name];

      // Initialize SLA if prerequisites met and not yet started
      if (task.prereq() && slaData && slaData.status === 'pending') {
        this.initializeSLA(projectCode, task.name);
        triggeredTasks.push(task.name);
      }
    }

    return triggeredTasks;
  }
}
