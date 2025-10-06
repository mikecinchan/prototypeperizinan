# Deployment Guide - Render.com

## Prerequisites

1. **GitHub Account** - Create at https://github.com
2. **Render Account** - Sign up at https://render.com (free tier available)
3. **Git installed** - Check with `git --version`

---

## Step 1: Push Code to GitHub

### 1.1 Initialize Git Repository

Open terminal in project root and run:

```bash
cd "C:\Users\USER\Desktop\Projects\Perijinan (5 October)"
git init
git add .
git commit -m "Initial commit - Permit Management System with SLA"
```

### 1.2 Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `permit-management-system`
3. Description: `Permit Management System with SLA Tracking`
4. Make it **Public** (required for free Render deployment)
5. **Do NOT** initialize with README (we already have code)
6. Click "Create repository"

### 1.3 Push to GitHub

Copy the commands from GitHub (they look like this):

```bash
git remote add origin https://github.com/YOUR_USERNAME/permit-management-system.git
git branch -M main
git push -u origin main
```

**Replace YOUR_USERNAME** with your actual GitHub username.

---

## Step 2: Deploy Backend to Render

### 2.1 Login to Render

1. Go to https://dashboard.render.com
2. Sign up/Login (you can use your GitHub account)

### 2.2 Create New Web Service

1. Click **"New +"** button → **"Web Service"**
2. Click **"Connect a repository"**
3. If asked, authorize Render to access your GitHub
4. Select your repository: `permit-management-system`
5. Click **"Connect"**

### 2.3 Configure Backend Service

Fill in these settings:

**Basic Settings:**
- **Name**: `permit-backend` (or any name you like)
- **Region**: Choose closest to you
- **Branch**: `main`
- **Root Directory**: `backend`
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`

**Environment Variables:**
Click **"Advanced"** → **"Add Environment Variable"**

Add:
- **Key**: `NODE_ENV`
- **Value**: `production`

### 2.4 Select Plan

- Choose **"Free"** plan
- Click **"Create Web Service"**

### 2.5 Wait for Deployment

- Render will build and deploy your backend
- This takes 3-5 minutes
- You'll see build logs in real-time
- Wait for: ✅ **"Live"** status (green)

### 2.6 Copy Backend URL

Once deployed, copy the URL:
- Example: `https://permit-backend.onrender.com`
- **Save this URL** - you'll need it for frontend!

---

## Step 3: Deploy Frontend to Render

### 3.1 Create Another Web Service

1. Click **"New +"** → **"Web Service"**
2. Select same repository: `permit-management-system`
3. Click **"Connect"**

### 3.2 Configure Frontend Service

**Basic Settings:**
- **Name**: `permit-frontend`
- **Region**: Same as backend
- **Branch**: `main`
- **Root Directory**: `frontend`
- **Runtime**: `Node`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npx serve -s build -p $PORT`

**Environment Variables:**
Click **"Advanced"** → **"Add Environment Variable"**

Add:
- **Key**: `REACT_APP_API_URL`
- **Value**: `https://permit-backend.onrender.com/api`

  ⚠️ **Important**: Replace with YOUR actual backend URL from Step 2.6
  ⚠️ **Must end with `/api`**

### 3.3 Select Plan & Deploy

- Choose **"Free"** plan
- Click **"Create Web Service"**
- Wait 3-5 minutes for build
- Wait for: ✅ **"Live"** status

### 3.4 Get Frontend URL

Once deployed:
- Example: `https://permit-frontend.onrender.com`
- This is your live app URL!

---

## Step 4: Update Backend CORS

### 4.1 Add Frontend URL to Backend

1. Go to Render Dashboard
2. Click on your **backend** service (`permit-backend`)
3. Go to **"Environment"** tab
4. Click **"Add Environment Variable"**

Add:
- **Key**: `FRONTEND_URL`
- **Value**: `https://permit-frontend.onrender.com`

  ⚠️ Replace with YOUR actual frontend URL

5. Click **"Save Changes"**
6. Backend will automatically redeploy (30 seconds)

---

## Step 5: Test Your Deployment

### 5.1 Open Your App

Visit your frontend URL: `https://permit-frontend.onrender.com`

### 5.2 Test Login

Try logging in:
- Username: `perizinan`
- Password: `perizinan123`

### 5.3 Test Workflow

1. Navigate to Permit Workflow
2. Select a project
3. Complete PKKPR
4. Check SLA badges appear

---

## Troubleshooting

### Backend Won't Start

**Check build logs:**
1. Go to backend service in Render
2. Click "Logs" tab
3. Look for errors

**Common issues:**
- Missing dependencies: Check package.json
- Port issues: Render provides PORT automatically
- Build failed: Check "Deploy" tab for errors

### Frontend Shows API Errors

**Check:**
1. Backend is "Live" (green status)
2. REACT_APP_API_URL is correct
3. REACT_APP_API_URL ends with `/api`
4. No typos in URL

**Fix:**
1. Go to frontend service
2. Environment tab
3. Edit REACT_APP_API_URL
4. Save (will trigger redeploy)

### CORS Errors

**Check:**
1. Backend has FRONTEND_URL environment variable
2. Frontend URL is correct (no trailing slash)
3. Backend redeployed after adding FRONTEND_URL

### App is Slow

**This is normal on free tier:**
- Free tier sleeps after 15 minutes of inactivity
- First request takes 30-60 seconds to wake up
- Subsequent requests are fast

**Solutions:**
- Upgrade to paid tier ($7/month per service)
- Use a uptime monitoring service to ping your app

---

## Updating Your Deployment

When you make code changes:

```bash
# Commit changes
git add .
git commit -m "Description of changes"

# Push to GitHub
git push origin main
```

Render will automatically:
- Detect the push
- Build and deploy new version
- Takes 3-5 minutes

---

## Cost Summary

**Free Tier Includes:**
- ✅ 750 hours/month per service (enough for 1 service 24/7)
- ✅ Automatic SSL certificates
- ✅ Auto-deploy from GitHub
- ✅ Build minutes: 500/month (shared)

**Limitations:**
- Services sleep after 15 minutes of inactivity
- Slower build times
- Limited to 512MB RAM per service

**Paid Tier ($7/month per service):**
- No sleep
- Faster builds
- More RAM
- Better performance

---

## Environment Variables Reference

### Backend Service

| Variable | Value | Purpose |
|----------|-------|---------|
| `NODE_ENV` | `production` | Set environment mode |
| `FRONTEND_URL` | `https://permit-frontend.onrender.com` | CORS configuration |

### Frontend Service

| Variable | Value | Purpose |
|----------|-------|---------|
| `REACT_APP_API_URL` | `https://permit-backend.onrender.com/api` | API endpoint |

---

## Your Deployment URLs

After deployment, save these:

| Service | URL |
|---------|-----|
| Backend | `https://permit-backend.onrender.com` |
| Frontend | `https://permit-frontend.onrender.com` |
| API | `https://permit-backend.onrender.com/api` |

---

## Testing the Live App

### Default Users

**Admin:**
- Username: `admin`
- Password: `admin123`

**Perizinan:**
- Username: `perizinan`
- Password: `perizinan123`

**Sertifikasi:**
- Username: `sertifikasi`
- Password: `sertifikasi123`

**PBB:**
- Username: `pbb`
- Password: `pbb123`

---

## Important Notes

⚠️ **Data Persistence:**
- This app uses in-memory database
- **Data will be lost** when backend restarts
- Render free tier restarts after sleep
- For production, use a real database (PostgreSQL, MongoDB)

⚠️ **Free Tier Sleep:**
- Backend sleeps after 15 min of inactivity
- First request after sleep takes 30-60 seconds
- Warn your client about this before demo

⚠️ **SSL Certificates:**
- Render provides free HTTPS automatically
- Both URLs will be `https://`

---

## Share with Client

Send your client:
- **App URL**: `https://permit-frontend.onrender.com`
- **Login credentials** (from above)
- **Note about cold start**: "First load may take 30-60 seconds"

---

## Next Steps (Optional)

### Add Custom Domain
1. Buy domain (e.g., GoDaddy, Namecheap)
2. In Render → Frontend service → Settings → Custom Domain
3. Add your domain
4. Update DNS settings as instructed

### Add Database
1. Render Dashboard → New → PostgreSQL
2. Free tier available
3. Update backend to use database instead of in-memory

### Monitor Uptime
Use services like:
- UptimeRobot (free)
- Better Uptime
- Pingdom

To prevent sleep, ping your backend every 10 minutes.

---

## Support

If deployment fails:
1. Check Render logs
2. Check this guide again
3. Verify all URLs are correct
4. Check GitHub repository is public
5. Contact Render support (very responsive!)
