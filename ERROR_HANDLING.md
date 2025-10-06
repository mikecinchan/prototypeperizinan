# Error Handling Guide

## Common Errors and Solutions

### 1. "localhost refused to connect" (ERR_CONNECTION_REFUSED)

**Error Screenshot:**
```
This site can't be reached
localhost refused to connect.
ERR_CONNECTION_REFUSED
```

**What This Means:**
The browser cannot connect to the server, which means either the frontend (port 3000) or backend (port 5000) server is not running.

**Root Cause:**
- Frontend server not started
- Backend server not started
- Server crashed due to compilation error
- Port already in use by another application

**Solution:**

**Step 1: Check if servers are running**

Open your terminal/command prompt and look for these processes:
- Frontend should show: "Compiled successfully!" and "webpack compiled successfully"
- Backend should show: "Server is running on port 5000"

**Step 2: Start the Backend Server**
```bash
cd "C:\Users\USER\Desktop\Projects\Perijinan (5 October)\backend"
npm run dev
```

**Expected Output:**
```
[nodemon] starting `node server.js`
🌱 Seeding database with Excel data...
✅ Loaded X companies
✅ Loaded X locations
...
[SLA Scheduler] Started - will run daily at 9:00 AM
Server is running on port 5000
[SLA Checker] Running SLA check at ...
```

**Step 3: Start the Frontend Server** (in a separate terminal)
```bash
cd "C:\Users\USER\Desktop\Projects\Perijinan (5 October)\frontend"
npm start
```

**Expected Output:**
```
Starting the development server...
Compiled successfully!

You can now view perijinan-frontend in the browser.
  http://localhost:3000

webpack compiled successfully
```

**Step 4: Access the Application**
- Open browser: http://localhost:3000
- Clear cache if needed (Ctrl + Shift + Delete)
- Try hard refresh (Ctrl + F5)

---

### 2. Frontend Compilation Errors

**Error:**
```
Failed to compile.

./src/components/SomeComponent.js
Module not found: Can't resolve '...'
```

**Root Cause:**
- Missing import statements
- Typos in file paths
- Missing dependencies

**Solution:**

**Check import statements:**
```javascript
// Make sure all imports are correct
import { notificationAPI } from '../services/api';  // ✓ Correct path
import { notificationAPI } from './services/api';   // ✗ Wrong path
```

**Check for missing exports:**
```javascript
// In api.js, make sure to export:
export const notificationAPI = { ... };
```

**Install missing dependencies:**
```bash
cd frontend
npm install
```

---

### 3. Backend Crashes on Startup

**Error:**
```
Error: Cannot find module './jobs/slaChecker.js'
```

**Root Cause:**
- Missing files
- Import path errors
- Syntax errors in new files

**Solution:**

**Check file exists:**
```bash
ls backend/jobs/slaChecker.js
```

**Check import statement:**
```javascript
// In server.js
import { startSLAScheduler } from './jobs/slaChecker.js';  // ✓ Correct
import { startSLAScheduler } from './jobs/slaChecker';     // ✗ Missing .js
```

**Check for syntax errors:**
- Look for missing brackets `}`
- Check for unclosed strings `"`
- Verify all imports have correct paths

---

### 4. "node-cron" Module Not Found

**Error:**
```
Error: Cannot find module 'node-cron'
```

**Root Cause:**
- Package not installed
- Package.json not updated

**Solution:**
```bash
cd backend
npm install node-cron
```

**Verify installation:**
```bash
# Check package.json
cat package.json | grep node-cron

# Should show:
"node-cron": "^3.0.3"
```

---

### 5. API Returns 404 Not Found

**Error in browser console:**
```
GET http://localhost:5000/api/permit-workflow/sla/PEI-GS 404 (Not Found)
```

**Root Cause:**
- Route not registered in server.js
- Typo in route path
- Middleware blocking request

**Solution:**

**Check route is registered:**
```javascript
// In server.js
import permitWorkflowRoutes from './routes/permit-workflow.js';
app.use('/api/permit-workflow', authenticateToken, permitWorkflowRoutes);
```

**Check route definition:**
```javascript
// In routes/permit-workflow.js
router.get('/sla/:projectCode', (req, res) => { ... });  // ✓ Correct
router.get('/SLA/:projectCode', (req, res) => { ... });  // ✗ Wrong case
```

**Check API call:**
```javascript
// In frontend
api.get(`/permit-workflow/sla/${projectCode}`)  // ✓ Correct
api.get(`/permit-workflow/SLA/${projectCode}`)  // ✗ Wrong case
```

---

### 6. SLA Tracking Not Working

**Symptom:**
- Tasks completed but no SLA tracking initialized
- No SLA badges showing on frontend

**Root Cause:**
- Prerequisites not met
- SLA service not imported
- Forgot to call `triggerSLAForAvailableTasks()`

**Solution:**

**Check import in routes:**
```javascript
// In routes/permit-workflow.js
import { SLAService } from '../services/slaService.js';
const slaService = new SLAService(db);
```

**Check SLA is triggered:**
```javascript
// After completing task
const status = workflow.updateWorkflowStatus(...);

// Don't forget this:
const triggeredTasks = slaService.triggerSLAForAvailableTasks(projectCode);
```

**Check prerequisites:**
```javascript
// For Site Plan, BOTH prerequisites must be met:
// 1. Master Plan completed
// 2. HGB Induk Status updated
```

---

### 7. Notifications Not Appearing

**Symptom:**
- SLA overdue but no notifications
- Notification count is 0

**Root Cause:**
- Scheduled job not running
- Task not actually overdue
- Notification already sent

**Solution:**

**Check scheduled job is running:**
```bash
# Look in backend console for:
[SLA Scheduler] Started - will run daily at 9:00 AM
[SLA Checker] Running SLA check at ...
```

**Manually trigger SLA check:**
```bash
curl -X POST http://localhost:5000/api/sla/check-now \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Check SLA status:**
```bash
curl -X GET http://localhost:5000/api/permit-workflow/sla/PEI-GS \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Look for:**
```json
{
  "masterPlan": {
    "status": "active",        // Must be 'active', not 'pending' or 'completed'
    "isOverdue": true,          // Must be true
    "dueDate": "2025-10-03...", // Must be in the past
    "notificationsSent": []     // Check if notification already sent
  }
}
```

---

### 8. SLA Badges Not Showing

**Symptom:**
- Workflow progress loads but no SLA badges visible

**Root Cause:**
- `slaStatuses` prop not passed to WorkflowProgress
- API call failing silently
- Task not in active status

**Solution:**

**Check component props:**
```javascript
// In PerizinanWorkflow.js
<WorkflowProgress
  progress={progress}
  slaStatuses={slaStatuses}  // ✓ Must include this
/>
```

**Check API call:**
```javascript
const [progressRes, actionsRes, slaRes] = await Promise.all([
  permitWorkflowAPI.getProgress(project.PROJECT_CODE),
  permitWorkflowAPI.getActions(project.PROJECT_CODE),
  permitWorkflowAPI.getSLA(project.PROJECT_CODE)  // ✓ Must include this
]);

setSlaStatuses(slaRes.data);  // ✓ Don't forget to set state
```

**Check browser console:**
- Open DevTools (F12)
- Look for API errors
- Check Network tab for failed requests

---

### 9. Port Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3000
```
or
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Root Cause:**
- Another instance of the server is running
- Another application using the same port

**Solution:**

**Windows:**
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or for port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Alternative: Change Port**

For Frontend (package.json):
```json
"scripts": {
  "start": "set PORT=3001 && react-scripts start"
}
```

For Backend (server.js):
```javascript
const PORT = process.env.PORT || 5001;  // Changed from 5000
```

---

### 10. CORS Errors

**Error in browser console:**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/...' from origin
'http://localhost:3000' has been blocked by CORS policy
```

**Root Cause:**
- CORS middleware not configured
- Wrong origin in CORS settings

**Solution:**

**Check CORS middleware in backend:**
```javascript
// In server.js
import cors from 'cors';

app.use(cors());  // ✓ This allows all origins (development)

// OR for production:
app.use(cors({
  origin: 'http://localhost:3000'
}));
```

**Verify CORS is installed:**
```bash
cd backend
npm list cors
```

**If not installed:**
```bash
npm install cors
```

---

### 11. Authentication Errors

**Error:**
```
401 Unauthorized
```

**Root Cause:**
- Token expired
- Token not sent with request
- Invalid token

**Solution:**

**Check token in localStorage:**
```javascript
// In browser console (F12)
localStorage.getItem('token')
```

**Re-login:**
- Go to login page
- Enter credentials again
- New token will be generated

**Check API interceptor:**
```javascript
// In services/api.js
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;  // ✓ Correct format
  }
  return config;
});
```

---

### 12. Database State Issues

**Symptom:**
- Completed tasks showing as incomplete
- Data not persisting
- Strange behavior after server restart

**Root Cause:**
- Using in-memory database (resets on restart)
- Browser cache issues

**Solution:**

**Clear browser cache:**
- Press Ctrl + Shift + Delete
- Clear cached data
- Refresh page

**Restart servers:**
```bash
# Stop both servers (Ctrl + C)
# Then restart:
cd backend && npm run dev
cd frontend && npm start
```

**Note:**
This application uses an in-memory database that resets when the backend server restarts. All workflow data will be lost on restart. This is by design for the prototype.

---

## General Debugging Tips

### 1. Check Browser Console (F12)
- Look for red error messages
- Check Network tab for failed API calls
- Look at Console tab for JavaScript errors

### 2. Check Backend Console
- Look for error messages in terminal
- Check for stack traces
- Verify API endpoints being hit

### 3. Verify File Paths
- Use absolute paths when possible
- Check for typos in imports
- Verify file extensions (.js)

### 4. Check Package Installations
```bash
# Frontend
cd frontend
npm install

# Backend
cd backend
npm install
```

### 5. Clear Node Modules (Nuclear Option)
```bash
# If nothing else works:
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json
npm install
```

---

## Quick Troubleshooting Checklist

When encountering errors, go through this checklist:

- [ ] Is the backend server running? (Check terminal)
- [ ] Is the frontend server running? (Check terminal)
- [ ] Any red errors in backend console?
- [ ] Any red errors in frontend console?
- [ ] Any errors in browser console (F12)?
- [ ] Are all dependencies installed? (npm install)
- [ ] Did I restart the server after changes?
- [ ] Did I clear browser cache?
- [ ] Are the ports 3000 and 5000 available?
- [ ] Am I logged in? (Check localStorage for token)

---

## Getting Help

If you encounter an error not listed here:

1. **Copy the full error message** (including stack trace)
2. **Note what action triggered it** (e.g., "clicked submit button")
3. **Check both browser and terminal consoles**
4. **Take a screenshot if needed**
5. **Share with the development team**

---

## Testing After Fixes

After fixing an error, verify:

1. **Backend starts without errors:**
   ```bash
   cd backend
   npm run dev
   # Should see: "Server is running on port 5000"
   ```

2. **Frontend compiles successfully:**
   ```bash
   cd frontend
   npm start
   # Should see: "Compiled successfully!"
   ```

3. **Can access http://localhost:3000**

4. **Can login successfully**

5. **Can complete workflow actions**

6. **SLA badges appear**

7. **Notifications work (if tested)**

---

## Prevention Tips

**Before making changes:**
- [ ] Backup working code
- [ ] Test on a separate branch
- [ ] Keep servers running during development
- [ ] Restart servers after major changes

**After making changes:**
- [ ] Check for syntax errors
- [ ] Verify imports/exports
- [ ] Test in browser before committing
- [ ] Check both frontend and backend consoles

**Best Practices:**
- Use version control (git)
- Commit working code frequently
- Document changes
- Test before deploying
