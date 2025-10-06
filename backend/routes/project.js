import express from 'express';
import { createCRUDRoutes } from '../utils/routeFactory.js';
import { db } from '../db/index.js';

const templateColumns = ['PROJECT_CODE', 'PROJECT_NAME', 'LOCATION_ID'];

const router = createCRUDRoutes('projects', {
  templateColumns,
  entityName: 'Project'
});

// Get projects by location
router.get('/by-location/:locationId', (req, res) => {
  const { locationId } = req.params;
  const projects = db.getAll('projects').filter(p => p.LOCATION_ID === locationId);
  res.json(projects);
});

export default router;
