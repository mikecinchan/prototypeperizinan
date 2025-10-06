import express from 'express';
import { createCRUDRoutes } from '../utils/routeFactory.js';
import { db } from '../db/index.js';

const templateColumns = ['LOT_NO', 'PROJECT_CODE', 'UNIT_TYPE', 'AVAILABILITY'];

const router = createCRUDRoutes('units', {
  templateColumns,
  entityName: 'Unit'
});

// Get units by project
router.get('/by-project/:projectCode', (req, res) => {
  const { projectCode } = req.params;
  const units = db.getAll('units').filter(u => u.PROJECT_CODE === projectCode);
  res.json(units);
});

export default router;
