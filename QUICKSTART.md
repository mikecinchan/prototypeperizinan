# Quick Start Guide

## Current Status
✅ Backend server running on: http://localhost:5000
✅ Frontend server running on: http://localhost:3000

## How to Access

1. **Open your browser** and go to: http://localhost:3000

2. **Login with admin credentials:**
   - Username: `admin`
   - Password: `admin123`

3. **Start managing master data:**
   - You'll see the Company management screen
   - Use the buttons to:
     - **Create New**: Add individual records
     - **Download Template**: Get Excel template
     - **Import Excel**: Upload filled template
     - **Export Excel**: Download all data
     - **View Details**: Navigate to child entities

## Navigation Flow

```
Companies (Level 1)
    ↓ (View Details on a company)
Locations (Level 2)
    ↓ (View Details on a location)
Projects (Level 3)
    ├── PKKPR
    ├── HGB Induk
    ├── PBB Induk
    └── PBG Induk
    ↓ (View Details on a project)
Units (Level 4)
    ├── HGB Pecahan
    ├── Site Plan
    └── PLN
```

## Excel Template Workflow

### For Companies:
1. Click "Download Template" → get `Company_template.xlsx`
2. Fill columns: `COMPANY_CODE`, `Location`
3. Click "Import Excel" → select the filled file

### For Locations:
1. Navigate to a company
2. Click "Download Template" → get `Location_template.xlsx`
3. Fill columns: `LOCATION_ID`, `LOCATION_NAME`, `COMPANY_CODES`
4. Click "Import Excel" → select the filled file

### For Projects:
1. Navigate to a location
2. Click "Download Template" → get `Project_template.xlsx`
3. Fill columns: `PROJECT_CODE`, `PROJECT_NAME`, `LOCATION_ID`
4. Click "Import Excel" → select the filled file

### For Units:
1. Navigate to a project
2. Click "Download Template" → get `Unit_template.xlsx`
3. Fill columns: `LOT_NO`, `PROJECT_CODE`, `UNIT_TYPE`, `AVAILABILITY`
4. Click "Import Excel" → select the filled file

## Important Notes

- **Relationships**: Make sure parent entities exist before creating child entities
  - Create Companies first
  - Then Locations (with valid COMPANY_CODES)
  - Then Projects (with valid LOCATION_ID)
  - Then Units (with valid PROJECT_CODE)

- **One Location can have multiple Company Codes**: Separate with commas in the `COMPANY_CODES` field

- **Data is stored in memory**: Restarting the server will clear all data (this is a prototype)

## Stop the Servers

When you're done:
1. Press `Ctrl+C` in the terminal running the backend
2. Press `Ctrl+C` in the terminal running the frontend

## Next Steps

To run the servers again later:

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```
