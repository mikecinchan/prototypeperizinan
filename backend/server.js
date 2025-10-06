import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import authRoutes from './routes/auth.js';
import companyRoutes from './routes/company.js';
import locationRoutes from './routes/location.js';
import projectRoutes from './routes/project.js';
import unitRoutes from './routes/unit.js';
import pkkprRoutes from './routes/pkkpr.js';
import hgbIndukRoutes from './routes/hgb-induk.js';
import pbbIndukRoutes from './routes/pbb-induk.js';
import pbgIndukRoutes from './routes/pbg-induk.js';
import hgbPecahanRoutes from './routes/hgb-pecahan.js';
import sitePlanRoutes from './routes/site-plan.js';
import plnRoutes from './routes/pln.js';
import permitWorkflowRoutes from './routes/permit-workflow.js';
import notificationRoutes from './routes/notifications.js';
import { authenticateToken } from './middleware/auth.js';
import { seedDatabase } from './seedData.js';
import { seedDummyProjects } from './seedDummyProjects.js';
import { startSLAScheduler, runManualSLACheck } from './jobs/slaChecker.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Seed database with Excel data on startup
seedDatabase();

// Seed dummy projects for PEI - Gading Serpong
seedDummyProjects();

// Start SLA scheduler
startSLAScheduler();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/companies', authenticateToken, companyRoutes);
app.use('/api/locations', authenticateToken, locationRoutes);
app.use('/api/projects', authenticateToken, projectRoutes);
app.use('/api/units', authenticateToken, unitRoutes);
app.use('/api/pkkpr', authenticateToken, pkkprRoutes);
app.use('/api/hgb-induk', authenticateToken, hgbIndukRoutes);
app.use('/api/pbb-induk', authenticateToken, pbbIndukRoutes);
app.use('/api/pbg-induk', authenticateToken, pbgIndukRoutes);
app.use('/api/hgb-pecahan', authenticateToken, hgbPecahanRoutes);
app.use('/api/site-plan', authenticateToken, sitePlanRoutes);
app.use('/api/pln', authenticateToken, plnRoutes);
app.use('/api/permit-workflow', authenticateToken, permitWorkflowRoutes);
app.use('/api/notifications', authenticateToken, notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Manual SLA check trigger (for testing)
app.post('/api/sla/check-now', authenticateToken, (req, res) => {
  try {
    runManualSLACheck();
    res.json({ message: 'SLA check triggered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
