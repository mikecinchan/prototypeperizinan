# Permit Management Workflow Guide

## User Roles & Credentials

### Admin
- **Username**: `admin`
- **Password**: `admin123`
- **Access**: Master Data Management

### Perizinan
- **Username**: `perizinan`
- **Password**: `perizinan123`
- **Access**: Permit Workflow Management

### Sertifikasi
- **Username**: `sertifikasi`
- **Password**: `sertifikasi123`
- **Access**: Certificate Status Management

### PBB (Pajak Bumi dan Bangunan)
- **Username**: `pbb`
- **Password**: `pbb123`
- **Access**: PBB Tax Management

## Workflow Process

### Perizinan Role Workflow

1. **Input PKKPR**
   - First step in the workflow
   - Required fields: Perusahaan, Lokasi, Desa/Kelurahan, Kecamatan, Nomor SK, Luas M2, Tanggal Terbit, Masa Berlaku
   - No prerequisites

2. **Input Master Plan**
   - **Prerequisite**: PKKPR must be completed
   - Upload master plan documents
   - Required fields: File Name, Description, Upload Date

3. **Input Site Plan**
   - **Prerequisites**:
     - Master Plan completed
     - HGB Induk status updated by Sertifikasi
   - Required fields: Lokasi, Desa/Kelurahan, Kecamatan, Nomor SK, Tanggal SK, Luas Saleable, Sale %, Luas Fasos/Fasum, Jml Unit

4. **Input PBG Induk**
   - **Prerequisite**: Site Plan completed
   - Building permit for main structure
   - Required fields: Lokasi, Desa/Kelurahan, Kecamatan, Nomor SK, Tanggal SK, Luas M2, Jml Unit, Notes

5. **Input PBG Pecahan**
   - **Prerequisite**: PBG Induk completed
   - Building permit for individual units
   - Required fields: Lot No, Desa/Kelurahan, Kecamatan, Nomor SK, Tanggal SK, Luas M2

6. **Input SLF (Optional)**
   - Certificate of Building Worthiness
   - No prerequisites
   - Required fields: Nomor SLF, Tanggal Terbit, Masa Berlaku, Keterangan

### Sertifikasi Role Workflow

1. **Update Status HGB Induk**
   - **Prerequisite**: PKKPR completed by Perizinan
   - Update certificate status for main land title
   - Select HGB Induk record and set status (Completed/In Progress/Pending)

2. **Update Status HGB Pecahan**
   - **Prerequisite**: Site Plan completed by Perizinan
   - Update certificate status for subdivided land titles
   - Select HGB Pecahan record and set status (Completed/In Progress/Pending)

3. **Update Penggabungan Sertifikat (Optional)**
   - Certificate consolidation
   - No prerequisites
   - Required fields: Nomor Penggabungan, Tanggal Penggabungan, Keterangan

### PBB Role Workflow

1. **Update Status PBB Induk**
   - **Prerequisite**: HGB Induk status updated by Sertifikasi
   - Update main land tax status
   - Select PBB Induk record and set status (Paid/Unpaid/In Progress)

2. **Update NOP PBB per Unit**
   - **Prerequisite**: Site Plan completed by Perizinan
   - Assign tax identification number to each unit
   - Required fields: Select Unit, NOP1, NOP2, NOP3, NOP4
   - Progress tracked: X/Y units completed

## Workflow Progress Tracking

Each project displays:
- **Overall Progress**: Percentage complete (required steps only)
- **Perizinan Steps**: 6 steps (5 required + 1 optional)
- **Sertifikasi Steps**: 3 steps (2 required + 1 optional)
- **PBB Steps**: 2 steps (both required)

### Progress Indicators:
- ✓ Green checkmark = Completed
- Number in gray = Pending
- Timestamp shown for completed steps

## How to Use

### 1. Select Your Role
- Login with appropriate credentials
- System automatically routes to correct interface

### 2. View Projects
- See all projects with progress indicators
- Blue badge shows available actions count

### 3. Select Project
- Click on project card to open workflow

### 4. Complete Actions
- Available actions shown based on:
  - Your role
  - Prerequisites met
  - Current workflow state
- Click action button → Fill form → Submit

### 5. Track Progress
- Visual progress bar shows overall completion
- Three sections show role-specific steps
- Prerequisites automatically enforced

## Important Notes

- **Prerequisites are enforced**: System will prevent actions if prerequisites not met
- **Sequential workflow**: Some steps must be done in order
- **Multi-role coordination**: Different roles work on same project
- **Optional steps**: SLF and Penggabungan Sertifikat are optional
- **Real-time updates**: Progress updates immediately across all roles
- **Data persistence**: All workflow data stored with master data

## API Endpoints

### Workflow Status
- `GET /api/permit-workflow/status/:projectCode` - Get workflow status
- `GET /api/permit-workflow/progress/:projectCode` - Get progress summary
- `GET /api/permit-workflow/actions/:projectCode` - Get available actions
- `GET /api/permit-workflow/projects` - Get all projects with workflow status

### Perizinan Actions
- `POST /api/permit-workflow/complete/pkkpr`
- `POST /api/permit-workflow/complete/master-plan`
- `POST /api/permit-workflow/complete/site-plan`
- `POST /api/permit-workflow/complete/pbg-induk`
- `POST /api/permit-workflow/complete/pbg-pecahan`
- `POST /api/permit-workflow/complete/slf`

### Sertifikasi Actions
- `POST /api/permit-workflow/update/hgb-induk-status`
- `POST /api/permit-workflow/update/hgb-pecahan-status`
- `POST /api/permit-workflow/update/penggabungan-sertifikat`

### PBB Actions
- `POST /api/permit-workflow/update/pbb-induk-status`
- `POST /api/permit-workflow/update/nop-pbb-unit`

## Testing Workflow

1. **Login as Perizinan** → Complete PKKPR
2. **Login as Perizinan** → Complete Master Plan
3. **Login as Sertifikasi** → Update HGB Induk status
4. **Login as Perizinan** → Complete Site Plan
5. **Login as Sertifikasi** → Update HGB Pecahan status
6. **Login as PBB** → Update PBB Induk status
7. **Login as Perizinan** → Complete PBG Induk
8. **Login as Perizinan** → Complete PBG Pecahan
9. **Login as PBB** → Update NOP for all units

## Troubleshooting

**Action button disabled?**
- Check prerequisites are met
- Verify correct role logged in

**Can't see projects?**
- Ensure master data has projects loaded
- Check backend connection

**Form submission fails?**
- Verify all required fields filled
- Check network connection
- Review error message for details
