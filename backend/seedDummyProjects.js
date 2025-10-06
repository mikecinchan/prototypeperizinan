import { db } from './db/index.js';

export function seedDummyProjects() {
  console.log('🌱 Adding dummy projects for PEI - Gading Serpong...');

  // Create PEI company if not exists
  if (!db.companies.find(c => c.COMPANY_CODE === 'PEI')) {
    db.companies.push({
      id: db.companies.length + 1,
      COMPANY_CODE: 'PEI',
      COMPANY_NAME: 'PT PARAMOUNT ENTERPRISE INTERNATIONAL',
      createdAt: new Date().toISOString()
    });
  }

  // Create Gading Serpong location if not exists
  let gadingSerpongLocation = db.locations.find(l => l.LOCATION_ID === 'Gading Serpong' || l.LOCATION_NAME === 'Gading Serpong');
  if (!gadingSerpongLocation) {
    db.locations.push({
      id: db.locations.length + 1,
      LOCATION_ID: 'Gading Serpong',
      LOCATION_NAME: 'Gading Serpong',
      COMPANY_CODES: 'PEI',
      createdAt: new Date().toISOString()
    });
  } else {
    // Update to include PEI if not already included
    const companyCodes = gadingSerpongLocation.COMPANY_CODES ? gadingSerpongLocation.COMPANY_CODES.split(',').map(c => c.trim()) : [];
    if (!companyCodes.includes('PEI')) {
      companyCodes.push('PEI');
      const index = db.locations.indexOf(gadingSerpongLocation);
      db.locations[index].COMPANY_CODES = companyCodes.join(', ');
    }
  }

  // Dummy projects for PEI - Gading Serpong
  const dummyProjects = [
    {
      PROJECT_CODE: 'PEI-GS-001',
      PROJECT_NAME: 'Paramount Residence Tower A',
      LOCATION_ID: 'Gading Serpong'
    },
    {
      PROJECT_CODE: 'PEI-GS-002',
      PROJECT_NAME: 'Paramount Residence Tower B',
      LOCATION_ID: 'Gading Serpong'
    },
    {
      PROJECT_CODE: 'PEI-GS-003',
      PROJECT_NAME: 'Gading Serpong Commercial Complex',
      LOCATION_ID: 'Gading Serpong'
    },
    {
      PROJECT_CODE: 'PEI-GS-004',
      PROJECT_NAME: 'Paramount Park Residences',
      LOCATION_ID: 'Gading Serpong'
    },
    {
      PROJECT_CODE: 'PEI-GS-005',
      PROJECT_NAME: 'Gading Serpong Office Tower',
      LOCATION_ID: 'Gading Serpong'
    }
  ];

  let addedCount = 0;
  dummyProjects.forEach((project) => {
    // Check if project already exists
    if (!db.projects.find(p => p.PROJECT_CODE === project.PROJECT_CODE)) {
      db.projects.push({
        id: db.projects.length + 1,
        ...project,
        createdAt: new Date().toISOString()
      });
      addedCount++;
    }
  });

  // Add dummy units for each project
  const dummyUnits = [
    { LOT_NO: 'A-101', UNIT_TYPE: 'Apartment 2BR', AVAILABILITY: 'Available' },
    { LOT_NO: 'A-102', UNIT_TYPE: 'Apartment 3BR', AVAILABILITY: 'Sold' },
    { LOT_NO: 'A-201', UNIT_TYPE: 'Apartment 2BR', AVAILABILITY: 'Available' },
    { LOT_NO: 'A-202', UNIT_TYPE: 'Apartment 3BR', AVAILABILITY: 'Reserved' },
  ];

  let unitsAdded = 0;
  dummyProjects.forEach((project) => {
    dummyUnits.forEach((unit) => {
      const unitCode = `${project.PROJECT_CODE}-${unit.LOT_NO}`;
      if (!db.units.find(u => u.LOT_NO === unitCode)) {
        db.units.push({
          id: db.units.length + 1,
          LOT_NO: unitCode,
          PROJECT_CODE: project.PROJECT_CODE,
          UNIT_TYPE: unit.UNIT_TYPE,
          AVAILABILITY: unit.AVAILABILITY,
          LOCATION_ID: 'Gading Serpong',
          PROJECT_NAME: project.PROJECT_NAME,
          createdAt: new Date().toISOString()
        });
        unitsAdded++;
      }
    });
  });

  console.log(`✅ Added ${addedCount} dummy projects for PEI - Gading Serpong`);
  console.log(`✅ Added ${unitsAdded} dummy units for the projects`);
}
