import express from 'express';
import XLSX from 'xlsx';
import { db } from '../db/index.js';

export function createCRUDRoutes(tableName, options = {}) {
  const router = express.Router();
  const { templateColumns = [], entityName = tableName } = options;

  // Get all
  router.get('/', (req, res) => {
    const data = db.getAll(tableName);
    res.json(data);
  });

  // Get by ID
  router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const item = db.getById(tableName, id);

    if (!item) {
      return res.status(404).json({ error: `${entityName} not found` });
    }

    res.json(item);
  });

  // Create
  router.post('/', (req, res) => {
    try {
      const newItem = db.create(tableName, req.body);
      res.status(201).json(newItem);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update
  router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const updated = db.update(tableName, id, req.body);

    if (!updated) {
      return res.status(404).json({ error: `${entityName} not found` });
    }

    res.json(updated);
  });

  // Delete
  router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const deleted = db.delete(tableName, id);

    if (!deleted) {
      return res.status(404).json({ error: `${entityName} not found` });
    }

    res.json({ message: `${entityName} deleted successfully` });
  });

  // Import from Excel
  router.post('/import', async (req, res) => {
    try {
      const { data } = req.body;

      if (!data || !Array.isArray(data)) {
        return res.status(400).json({ error: 'Invalid data format' });
      }

      // Clear existing data
      db.clear(tableName);

      // Import new data
      const imported = db.bulkCreate(tableName, data);

      res.json({
        message: `Successfully imported ${imported.length} records`,
        count: imported.length
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  // Export to Excel
  router.get('/export/excel', (req, res) => {
    try {
      const data = db.getAll(tableName);

      // Remove id, createdAt, updatedAt for export
      const exportData = data.map(item => {
        const { id, createdAt, updatedAt, ...rest } = item;
        return rest;
      });

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, entityName);

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      res.setHeader('Content-Disposition', `attachment; filename="${entityName}.xlsx"`);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.send(buffer);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Download template
  router.get('/template/download', (req, res) => {
    try {
      const sampleData = templateColumns.reduce((obj, col) => {
        obj[col] = '';
        return obj;
      }, {});

      const worksheet = XLSX.utils.json_to_sheet([sampleData]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, entityName);

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      res.setHeader('Content-Disposition', `attachment; filename="${entityName}_template.xlsx"`);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.send(buffer);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
