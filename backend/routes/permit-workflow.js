import express from 'express';
import { db } from '../db/index.js';
import { PermitWorkflow } from '../db/permitWorkflow.js';
import { SLAService } from '../services/slaService.js';

const router = express.Router();
const workflow = new PermitWorkflow(db);
const slaService = new SLAService(db);

// Get workflow status for a project
router.get('/status/:projectCode', (req, res) => {
  try {
    const { projectCode } = req.params;
    const status = workflow.getProjectWorkflowStatus(projectCode);
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get workflow progress for a project
router.get('/progress/:projectCode', (req, res) => {
  try {
    const { projectCode } = req.params;
    const progress = workflow.getWorkflowProgress(projectCode);
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available actions for user's role
router.get('/actions/:projectCode', (req, res) => {
  try {
    const { projectCode } = req.params;
    const { role } = req.user;
    const actions = workflow.getAvailableActions(projectCode, role);
    res.json(actions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check prerequisites for an action
router.get('/check-prerequisites/:projectCode/:step', (req, res) => {
  try {
    const { projectCode, step } = req.params;
    const result = workflow.checkPrerequisites(projectCode, step);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete PKKPR step
router.post('/complete/pkkpr', (req, res) => {
  try {
    const { projectCode, data } = req.body;
    const { username } = req.user;

    // Update or create PKKPR data
    const existing = db.pkkpr.find(p => p.PROJECT_CODE === projectCode);
    if (existing) {
      const index = db.pkkpr.indexOf(existing);
      db.pkkpr[index] = { ...existing, ...data, updatedAt: new Date().toISOString() };
    } else {
      db.pkkpr.push({
        id: db.pkkpr.length + 1,
        PROJECT_CODE: projectCode,
        ...data,
        createdAt: new Date().toISOString()
      });
    }

    // Update workflow status
    const status = workflow.updateWorkflowStatus(projectCode, {
      pkkprCompleted: true,
      pkkprCompletedAt: new Date().toISOString(),
      pkkprCompletedBy: username
    });

    // Trigger SLA for tasks that are now available
    const triggeredTasks = slaService.triggerSLAForAvailableTasks(projectCode);

    res.json({ message: 'PKKPR completed successfully', status, triggeredSLAs: triggeredTasks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete Master Plan step
router.post('/complete/master-plan', (req, res) => {
  try {
    const { projectCode, data } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'masterPlan');
    if (!prereq.allowed) {
      return res.status(400).json({ error: 'Prerequisites not met. PKKPR must be completed first.' });
    }

    // Create master plan data
    db.masterPlans.push({
      id: db.masterPlans.length + 1,
      PROJECT_CODE: projectCode,
      ...data,
      createdAt: new Date().toISOString()
    });

    // Update workflow status
    const status = workflow.updateWorkflowStatus(projectCode, {
      masterPlanCompleted: true,
      masterPlanCompletedAt: new Date().toISOString(),
      masterPlanCompletedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'masterPlan');

    // Trigger SLA for tasks that are now available
    const triggeredTasks = slaService.triggerSLAForAvailableTasks(projectCode);

    res.json({ message: 'Master Plan completed successfully', status, triggeredSLAs: triggeredTasks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete Site Plan step
router.post('/complete/site-plan', (req, res) => {
  try {
    const { projectCode, data } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'sitePlan');
    if (!prereq.allowed) {
      return res.status(400).json({
        error: 'Prerequisites not met. Both Master Plan and HGB Induk status must be completed first.'
      });
    }

    // Update or create site plan data
    const existing = db.sitePlan.find(p => p.PROJECT_CODE === projectCode);
    if (existing) {
      const index = db.sitePlan.indexOf(existing);
      db.sitePlan[index] = { ...existing, ...data, updatedAt: new Date().toISOString() };
    } else {
      db.sitePlan.push({
        id: db.sitePlan.length + 1,
        PROJECT_CODE: projectCode,
        ...data,
        createdAt: new Date().toISOString()
      });
    }

    // Update workflow status
    const status = workflow.updateWorkflowStatus(projectCode, {
      sitePlanCompleted: true,
      sitePlanCompletedAt: new Date().toISOString(),
      sitePlanCompletedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'sitePlan');

    // Trigger SLA for tasks that are now available
    const triggeredTasks = slaService.triggerSLAForAvailableTasks(projectCode);

    res.json({ message: 'Site Plan completed successfully', status, triggeredSLAs: triggeredTasks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete PBG Induk step
router.post('/complete/pbg-induk', (req, res) => {
  try {
    const { projectCode, data } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'pbgInduk');
    if (!prereq.allowed) {
      return res.status(400).json({ error: 'Prerequisites not met. Site Plan must be completed first.' });
    }

    // Update or create PBG Induk data
    const existing = db.pbgInduk.find(p => p.PROJECT_CODE === projectCode);
    if (existing) {
      const index = db.pbgInduk.indexOf(existing);
      db.pbgInduk[index] = { ...existing, ...data, updatedAt: new Date().toISOString() };
    } else {
      db.pbgInduk.push({
        id: db.pbgInduk.length + 1,
        PROJECT_CODE: projectCode,
        ...data,
        createdAt: new Date().toISOString()
      });
    }

    // Update workflow status
    const status = workflow.updateWorkflowStatus(projectCode, {
      pbgIndukCompleted: true,
      pbgIndukCompletedAt: new Date().toISOString(),
      pbgIndukCompletedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'pbgInduk');

    // Trigger SLA for tasks that are now available
    const triggeredTasks = slaService.triggerSLAForAvailableTasks(projectCode);

    res.json({ message: 'PBG Induk completed successfully', status, triggeredSLAs: triggeredTasks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete PBG Pecahan step
router.post('/complete/pbg-pecahan', (req, res) => {
  try {
    const { projectCode, data } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'pbgPecahan');
    if (!prereq.allowed) {
      return res.status(400).json({ error: 'Prerequisites not met. PBG Induk must be completed first.' });
    }

    // Create PBG Pecahan data (multiple records possible)
    data.forEach(item => {
      db.pbgInduk.push({
        id: db.pbgInduk.length + 1,
        PROJECT_CODE: projectCode,
        TYPE: 'PECAHAN',
        ...item,
        createdAt: new Date().toISOString()
      });
    });

    // Update workflow status
    const status = workflow.updateWorkflowStatus(projectCode, {
      pbgPecahanCompleted: true,
      pbgPecahanCompletedAt: new Date().toISOString(),
      pbgPecahanCompletedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'pbgPecahan');

    res.json({ message: 'PBG Pecahan completed successfully', status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete SLF step (optional)
router.post('/complete/slf', (req, res) => {
  try {
    const { projectCode, data } = req.body;
    const { username } = req.user;

    db.slf.push({
      id: db.slf.length + 1,
      PROJECT_CODE: projectCode,
      ...data,
      createdAt: new Date().toISOString()
    });

    // Update workflow status
    const status = workflow.updateWorkflowStatus(projectCode, {
      slfCompleted: true,
      slfCompletedAt: new Date().toISOString(),
      slfCompletedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'slf');

    res.json({ message: 'SLF completed successfully', status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update HGB Induk status (Sertifikasi role)
router.post('/update/hgb-induk-status', (req, res) => {
  try {
    const { projectCode, hgbIndukId, status: newStatus } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'hgbIndukStatus');
    if (!prereq.allowed) {
      return res.status(400).json({ error: 'Prerequisites not met. PKKPR must be completed first.' });
    }

    // Update HGB Induk status
    const hgbInduk = db.hgbInduk.find(h => h.id === hgbIndukId);
    if (hgbInduk) {
      const index = db.hgbInduk.indexOf(hgbInduk);
      db.hgbInduk[index] = {
        ...hgbInduk,
        STATUS: newStatus,
        STATUS_UPDATED_BY: username,
        updatedAt: new Date().toISOString()
      };
    }

    // Update workflow status
    const workflowStatus = workflow.updateWorkflowStatus(projectCode, {
      hgbIndukStatusUpdated: true,
      hgbIndukStatusUpdatedAt: new Date().toISOString(),
      hgbIndukStatusUpdatedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'hgbIndukStatus');

    // Trigger SLA for tasks that are now available
    const triggeredTasks = slaService.triggerSLAForAvailableTasks(projectCode);

    res.json({ message: 'HGB Induk status updated successfully', status: workflowStatus, triggeredSLAs: triggeredTasks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update HGB Pecahan status (Sertifikasi role)
router.post('/update/hgb-pecahan-status', (req, res) => {
  try {
    const { projectCode, hgbPecahanId, status: newStatus } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'hgbPecahanStatus');
    if (!prereq.allowed) {
      return res.status(400).json({ error: 'Prerequisites not met. Site Plan must be completed first.' });
    }

    // Update HGB Pecahan status
    const hgbPecahan = db.hgbPecahan.find(h => h.id === hgbPecahanId);
    if (hgbPecahan) {
      const index = db.hgbPecahan.indexOf(hgbPecahan);
      db.hgbPecahan[index] = {
        ...hgbPecahan,
        STATUS: newStatus,
        STATUS_UPDATED_BY: username,
        updatedAt: new Date().toISOString()
      };
    }

    // Update workflow status
    const workflowStatus = workflow.updateWorkflowStatus(projectCode, {
      hgbPecahanStatusUpdated: true,
      hgbPecahanStatusUpdatedAt: new Date().toISOString(),
      hgbPecahanStatusUpdatedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'hgbPecahanStatus');

    res.json({ message: 'HGB Pecahan status updated successfully', status: workflowStatus });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Penggabungan Sertifikat (Sertifikasi role, optional)
router.post('/update/penggabungan-sertifikat', (req, res) => {
  try {
    const { projectCode, data } = req.body;
    const { username } = req.user;

    db.penggabunganSertifikat.push({
      id: db.penggabunganSertifikat.length + 1,
      PROJECT_CODE: projectCode,
      ...data,
      createdAt: new Date().toISOString()
    });

    // Update workflow status
    const status = workflow.updateWorkflowStatus(projectCode, {
      penggabunganSertifikatUpdated: true,
      penggabunganSertifikatUpdatedAt: new Date().toISOString(),
      penggabunganSertifikatUpdatedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'penggabunganSertifikat');

    res.json({ message: 'Penggabungan Sertifikat updated successfully', status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update PBB Induk status (PBB role)
router.post('/update/pbb-induk-status', (req, res) => {
  try {
    const { projectCode, pbbIndukId, status: newStatus } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'pbbIndukStatus');
    if (!prereq.allowed) {
      return res.status(400).json({ error: 'Prerequisites not met. HGB Induk status must be updated first.' });
    }

    // Update PBB Induk status
    const pbbInduk = db.pbbInduk.find(p => p.id === pbbIndukId);
    if (pbbInduk) {
      const index = db.pbbInduk.indexOf(pbbInduk);
      db.pbbInduk[index] = {
        ...pbbInduk,
        STATUS: newStatus,
        STATUS_UPDATED_BY: username,
        updatedAt: new Date().toISOString()
      };
    }

    // Update workflow status
    const workflowStatus = workflow.updateWorkflowStatus(projectCode, {
      pbbIndukStatusUpdated: true,
      pbbIndukStatusUpdatedAt: new Date().toISOString(),
      pbbIndukStatusUpdatedBy: username
    });

    // Complete SLA for this task
    slaService.completeSLA(projectCode, 'pbbIndukStatus');

    res.json({ message: 'PBB Induk status updated successfully', status: workflowStatus });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update NOP PBB per Unit (PBB role)
router.post('/update/nop-pbb-unit', (req, res) => {
  try {
    const { projectCode, unitId, nopData } = req.body;
    const { username } = req.user;

    const prereq = workflow.checkPrerequisites(projectCode, 'nopPbbUnit');
    if (!prereq.allowed) {
      return res.status(400).json({ error: 'Prerequisites not met. Site Plan must be completed first.' });
    }

    // Create or update NOP PBB for unit
    const existing = db.nopPbbUnit.find(n => n.UNIT_ID === unitId);
    if (existing) {
      const index = db.nopPbbUnit.indexOf(existing);
      db.nopPbbUnit[index] = { ...existing, ...nopData, updatedAt: new Date().toISOString() };
    } else {
      db.nopPbbUnit.push({
        id: db.nopPbbUnit.length + 1,
        PROJECT_CODE: projectCode,
        UNIT_ID: unitId,
        ...nopData,
        createdAt: new Date().toISOString()
      });
    }

    // Check if all units have NOP
    const projectUnits = db.units.filter(u => u.PROJECT_CODE === projectCode);
    const unitsWithNOP = db.nopPbbUnit.filter(n => n.PROJECT_CODE === projectCode);

    if (projectUnits.length === unitsWithNOP.length) {
      // Update workflow status
      const workflowStatus = workflow.updateWorkflowStatus(projectCode, {
        nopPbbUnitUpdated: true,
        nopPbbUnitUpdatedAt: new Date().toISOString(),
        nopPbbUnitUpdatedBy: username
      });

      // Complete SLA for this task
      slaService.completeSLA(projectCode, 'nopPbbUnit');

      res.json({ message: 'NOP PBB Unit updated successfully. All units completed.', status: workflowStatus });
    } else {
      res.json({
        message: 'NOP PBB Unit updated successfully',
        progress: `${unitsWithNOP.length}/${projectUnits.length} units completed`
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all projects with their workflow status
router.get('/projects', (req, res) => {
  try {
    const { role } = req.user;
    const projects = db.projects.map(project => {
      const progress = workflow.getWorkflowProgress(project.PROJECT_CODE);
      const actions = workflow.getAvailableActions(project.PROJECT_CODE, role);
      const slaStatuses = slaService.getAllSLAStatuses(project.PROJECT_CODE);
      return {
        ...project,
        progress,
        availableActions: actions,
        slaStatuses
      };
    });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get SLA status for a specific project
router.get('/sla/:projectCode', (req, res) => {
  try {
    const { projectCode } = req.params;
    const slaStatuses = slaService.getAllSLAStatuses(projectCode);
    res.json(slaStatuses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all overdue tasks across all projects
router.get('/sla/overdue/all', (req, res) => {
  try {
    const overdueTasks = slaService.getAllOverdueTasks();
    res.json(overdueTasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
