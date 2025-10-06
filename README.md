# Permit Management System - Master Data Module

A web-based master data management system for permit tracking with hierarchical data structure.

## Features

### Master Data Hierarchy
1. **Level 1: Company Code** (company code, company name)
2. **Level 2: Location** (linked to one or more company codes)
3. **Level 3: Project** (linked to one location)
   - Associated Data: PKKPR, HGB Induk, PBB Induk, PBG Induk
4. **Level 4: Unit** (linked to one project)
   - Associated Data: HGB Pecahan, Site Plan, PLN

### Admin Features
- **CRUD Operations**: Create, Read, Update, Delete data
- **Import Data**: Upload Excel files to bulk import data
- **Export Data**: Download all data as Excel files
- **Template Download**: Get Excel templates for data import
- **Hierarchical Navigation**: Navigate through Company → Location → Project → Unit

## Technology Stack

**Frontend:**
- React 18
- Axios for API calls
- XLSX for Excel operations

**Backend:**
- Node.js with Express
- JWT authentication
- In-memory database (prototype)

## Installation

### Backend Setup
```bash
cd backend
npm install
npm start
```
Server runs on: http://localhost:5000

### Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend runs on: http://localhost:3000

## Usage

### Login
- Username: `admin`
- Password: `admin123`

### Master Data Management

#### 1. Company Management
- Start at Company level
- Create/Update/Delete company codes
- Import companies from Excel
- Export company data

#### 2. Navigate to Locations
- Click "View Details" on any company
- Manage locations for that company
- Multiple companies can share locations

#### 3. Navigate to Projects
- Click "View Details" on any location
- Manage projects for that location
- Access project-related data (PKKPR, HGB Induk, PBB Induk, PBG Induk)

#### 4. Navigate to Units
- Click "View Details" on any project
- Manage units for that project
- Access unit-related data (HGB Pecahan, Site Plan, PLN)

### Import Data

1. **Download Template**
   - Click "Download Template" button
   - Fill the Excel file with your data

2. **Import Data**
   - Click "Import Excel" button
   - Select your filled Excel file
   - Data will be imported and displayed

### Export Data
- Click "Export Excel" to download all current data
- File will be downloaded automatically

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register new user

### Master Data (requires authentication)
All entities support:
- `GET /api/{entity}` - Get all
- `GET /api/{entity}/:id` - Get by ID
- `POST /api/{entity}` - Create
- `PUT /api/{entity}/:id` - Update
- `DELETE /api/{entity}/:id` - Delete
- `POST /api/{entity}/import` - Import from Excel
- `GET /api/{entity}/export/excel` - Export to Excel
- `GET /api/{entity}/template/download` - Download template

Entities:
- companies
- locations
- projects
- units
- pkkpr
- hgb-induk
- pbb-induk
- pbg-induk
- hgb-pecahan
- site-plan
- pln

### Hierarchical Queries
- `GET /api/locations/by-company/:companyCode`
- `GET /api/projects/by-location/:locationId`
- `GET /api/units/by-project/:projectCode`

## Data Relationships

- **One Location** can belong to **multiple Company Codes**
- **One Project** belongs to **one Location**
- **One Unit** belongs to **one Project**

## Future Enhancements
- Real database integration (PostgreSQL/MongoDB)
- Multi-role support beyond admin
- File attachment support
- Advanced filtering and search
- Audit trail
- Data validation rules
