import express from 'express';
import { createCRUDRoutes } from '../utils/routeFactory.js';
import { db } from '../db/index.js';

const templateColumns = ['LOCATION_ID', 'LOCATION_NAME', 'COMPANY_CODES'];

const router = createCRUDRoutes('locations', {
  templateColumns,
  entityName: 'Location'
});

// Get locations by company code
router.get('/by-company/:companyCode', (req, res) => {
  const { companyCode } = req.params;
  const locations = db.getAll('locations').filter(loc => {
    if (!loc.COMPANY_CODES) return false;
    const codes = loc.COMPANY_CODES.split(',').map(c => c.trim());
    return codes.includes(companyCode);
  });
  res.json(locations);
});

export default router;
