// Permit workflow state management
export class PermitWorkflow {
  constructor(db) {
    this.db = db;

    // Workflow status tracking
    this.db.workflowStatus = this.db.workflowStatus || [];
    this.db.masterPlans = this.db.masterPlans || [];
    this.db.slf = this.db.slf || [];
    this.db.nopPbbUnit = this.db.nopPbbUnit || [];
    this.db.penggabunganSertifikat = this.db.penggabunganSertifikat || [];
  }

  // Get workflow status for a project
  getProjectWorkflowStatus(projectCode) {
    let status = this.db.workflowStatus.find(s => s.projectCode === projectCode);

    if (!status) {
      // Initialize default workflow status
      status = {
        id: this.db.workflowStatus.length + 1,
        projectCode,
        // Perizinan steps
        pkkprCompleted: false,
        pkkprCompletedAt: null,
        pkkprCompletedBy: null,
        masterPlanCompleted: false,
        masterPlanCompletedAt: null,
        masterPlanCompletedBy: null,
        sitePlanCompleted: false,
        sitePlanCompletedAt: null,
        sitePlanCompletedBy: null,
        pbgIndukCompleted: false,
        pbgIndukCompletedAt: null,
        pbgIndukCompletedBy: null,
        pbgPecahanCompleted: false,
        pbgPecahanCompletedAt: null,
        pbgPecahanCompletedBy: null,
        slfCompleted: false,
        slfCompletedAt: null,
        slfCompletedBy: null,
        // Sertifikasi steps
        hgbIndukStatusUpdated: false,
        hgbIndukStatusUpdatedAt: null,
        hgbIndukStatusUpdatedBy: null,
        hgbPecahanStatusUpdated: false,
        hgbPecahanStatusUpdatedAt: null,
        hgbPecahanStatusUpdatedBy: null,
        penggabunganSertifikatUpdated: false,
        penggabunganSertifikatUpdatedAt: null,
        penggabunganSertifikatUpdatedBy: null,
        // PBB steps
        pbbIndukStatusUpdated: false,
        pbbIndukStatusUpdatedAt: null,
        pbbIndukStatusUpdatedBy: null,
        nopPbbUnitUpdated: false,
        nopPbbUnitUpdatedAt: null,
        nopPbbUnitUpdatedBy: null,
        // SLA tracking
        slaTracking: {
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
        },
        createdAt: new Date().toISOString(),
      };
      this.db.workflowStatus.push(status);
    }

    return status;
  }

  // Update workflow status
  updateWorkflowStatus(projectCode, updates) {
    const status = this.getProjectWorkflowStatus(projectCode);
    const index = this.db.workflowStatus.findIndex(s => s.projectCode === projectCode);

    this.db.workflowStatus[index] = {
      ...status,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    return this.db.workflowStatus[index];
  }

  // Check prerequisites for each step
  checkPrerequisites(projectCode, step) {
    const status = this.getProjectWorkflowStatus(projectCode);

    const prerequisites = {
      // Perizinan prerequisites
      'masterPlan': status.pkkprCompleted,
      'sitePlan': status.masterPlanCompleted && status.hgbIndukStatusUpdated,
      'pbgInduk': status.sitePlanCompleted,
      'pbgPecahan': status.pbgIndukCompleted,
      'slf': true, // optional, no prerequisite

      // Sertifikasi prerequisites
      'hgbIndukStatus': status.pkkprCompleted,
      'hgbPecahanStatus': status.sitePlanCompleted,
      'penggabunganSertifikat': true, // optional, no prerequisite

      // PBB prerequisites
      'pbbIndukStatus': status.hgbIndukStatusUpdated,
      'nopPbbUnit': status.sitePlanCompleted,
    };

    return {
      allowed: prerequisites[step] !== undefined ? prerequisites[step] : false,
      status
    };
  }

  // Get available actions for a role
  getAvailableActions(projectCode, role) {
    const status = this.getProjectWorkflowStatus(projectCode);
    const actions = [];

    if (role === 'perizinan') {
      if (!status.pkkprCompleted) {
        actions.push({ action: 'pkkpr', label: 'Input PKKPR', enabled: true });
      }
      if (status.pkkprCompleted && !status.masterPlanCompleted) {
        actions.push({ action: 'masterPlan', label: 'Input Master Plan', enabled: true });
      }
      if (status.masterPlanCompleted && status.hgbIndukStatusUpdated && !status.sitePlanCompleted) {
        actions.push({ action: 'sitePlan', label: 'Input Site Plan', enabled: true });
      }
      if (status.sitePlanCompleted && !status.pbgIndukCompleted) {
        actions.push({ action: 'pbgInduk', label: 'Input PBG Induk', enabled: true });
      }
      if (status.pbgIndukCompleted && !status.pbgPecahanCompleted) {
        actions.push({ action: 'pbgPecahan', label: 'Input PBG Pecahan', enabled: true });
      }
      if (!status.slfCompleted) {
        actions.push({ action: 'slf', label: 'Input SLF (Optional)', enabled: true });
      }
    }

    if (role === 'sertifikasi') {
      if (status.pkkprCompleted && !status.hgbIndukStatusUpdated) {
        actions.push({ action: 'hgbIndukStatus', label: 'Update Status HGB Induk', enabled: true });
      }
      if (status.sitePlanCompleted && !status.hgbPecahanStatusUpdated) {
        actions.push({ action: 'hgbPecahanStatus', label: 'Update Status HGB Pecahan', enabled: true });
      }
      if (!status.penggabunganSertifikatUpdated) {
        actions.push({ action: 'penggabunganSertifikat', label: 'Update Penggabungan Sertifikat (Optional)', enabled: true });
      }
    }

    if (role === 'pbb') {
      if (status.hgbIndukStatusUpdated && !status.pbbIndukStatusUpdated) {
        actions.push({ action: 'pbbIndukStatus', label: 'Update Status PBB Induk', enabled: true });
      }
      if (status.sitePlanCompleted && !status.nopPbbUnitUpdated) {
        actions.push({ action: 'nopPbbUnit', label: 'Update NOP PBB per Unit', enabled: true });
      }
    }

    return actions;
  }

  // Get workflow progress summary
  getWorkflowProgress(projectCode) {
    const status = this.getProjectWorkflowStatus(projectCode);

    const perizinanSteps = [
      { name: 'PKKPR', completed: status.pkkprCompleted, completedAt: status.pkkprCompletedAt },
      { name: 'Master Plan', completed: status.masterPlanCompleted, completedAt: status.masterPlanCompletedAt },
      { name: 'Site Plan', completed: status.sitePlanCompleted, completedAt: status.sitePlanCompletedAt },
      { name: 'PBG Induk', completed: status.pbgIndukCompleted, completedAt: status.pbgIndukCompletedAt },
      { name: 'PBG Pecahan', completed: status.pbgPecahanCompleted, completedAt: status.pbgPecahanCompletedAt },
      { name: 'SLF', completed: status.slfCompleted, completedAt: status.slfCompletedAt, optional: true },
    ];

    const sertifikasiSteps = [
      { name: 'HGB Induk Status', completed: status.hgbIndukStatusUpdated, completedAt: status.hgbIndukStatusUpdatedAt },
      { name: 'HGB Pecahan Status', completed: status.hgbPecahanStatusUpdated, completedAt: status.hgbPecahanStatusUpdatedAt },
      { name: 'Penggabungan Sertifikat', completed: status.penggabunganSertifikatUpdated, completedAt: status.penggabunganSertifikatUpdatedAt, optional: true },
    ];

    const pbbSteps = [
      { name: 'PBB Induk Status', completed: status.pbbIndukStatusUpdated, completedAt: status.pbbIndukStatusUpdatedAt },
      { name: 'NOP PBB Unit', completed: status.nopPbbUnitUpdated, completedAt: status.nopPbbUnitUpdatedAt },
    ];

    return {
      perizinan: perizinanSteps,
      sertifikasi: sertifikasiSteps,
      pbb: pbbSteps,
      overallProgress: this.calculateOverallProgress(perizinanSteps, sertifikasiSteps, pbbSteps)
    };
  }

  calculateOverallProgress(perizinan, sertifikasi, pbb) {
    const allSteps = [...perizinan, ...sertifikasi, ...pbb];
    const requiredSteps = allSteps.filter(s => !s.optional);
    const completedRequired = requiredSteps.filter(s => s.completed).length;

    return {
      completed: completedRequired,
      total: requiredSteps.length,
      percentage: Math.round((completedRequired / requiredSteps.length) * 100)
    };
  }
}
