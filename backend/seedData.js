import XLSX from 'xlsx';
import { db } from './db/index.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readExcelFile(filePath) {
  try {
    const workbook = XLSX.readFile(filePath);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    return XLSX.utils.sheet_to_json(firstSheet);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return [];
  }
}

export function seedDatabase() {
  console.log('🌱 Seeding database with Excel data...');

  // 1. Load Company data
  const companyFile = path.join(__dirname, '../Data/Company Code.xlsx');
  const companyData = readExcelFile(companyFile);

  // Process company data - extract unique companies
  const companiesMap = new Map();
  companyData.forEach(row => {
    if (row.COMPANY_CODE && !companiesMap.has(row.COMPANY_CODE)) {
      companiesMap.set(row.COMPANY_CODE, {
        COMPANY_CODE: row.COMPANY_CODE,
        COMPANY_NAME: row.COMPANY_CODE // Using code as name since we don't have separate name field
      });
    }
  });

  db.companies = Array.from(companiesMap.values()).map((item, idx) => ({
    id: idx + 1,
    ...item,
    createdAt: new Date().toISOString()
  }));

  console.log(`✅ Loaded ${db.companies.length} companies`);

  // 2. Load Location data from Company Code file
  const locationsMap = new Map();
  companyData.forEach(row => {
    if (row.Location && !locationsMap.has(row.Location)) {
      // Find all company codes that have this location
      const companyCodes = companyData
        .filter(r => r.Location === row.Location)
        .map(r => r.COMPANY_CODE)
        .filter((v, i, a) => a.indexOf(v) === i); // unique values

      locationsMap.set(row.Location, {
        LOCATION_ID: row.Location,
        LOCATION_NAME: row.Location,
        COMPANY_CODES: companyCodes.join(', ')
      });
    }
  });

  db.locations = Array.from(locationsMap.values()).map((item, idx) => ({
    id: idx + 1,
    ...item,
    createdAt: new Date().toISOString()
  }));

  console.log(`✅ Loaded ${db.locations.length} locations`);

  // 3. Load Project data
  const projectFile = path.join(__dirname, '../Data/Project.xlsx');
  const projectData = readExcelFile(projectFile);

  db.projects = projectData
    .filter(row => row['Project Code']) // Filter out empty rows
    .map((row, idx) => ({
      id: idx + 1,
      PROJECT_CODE: row['Project Code'],
      PROJECT_NAME: row['Project Name'],
      LOCATION_ID: row['Location ID'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.projects.length} projects`);

  // 4. Load Unit data
  const unitFile = path.join(__dirname, '../Data/Project.xlsx'); // Units are in the same file
  const unitData = readExcelFile(unitFile);

  db.units = unitData
    .filter(row => row['LOT_NO']) // Filter rows with lot numbers
    .map((row, idx) => ({
      id: idx + 1,
      LOT_NO: row['LOT_NO'],
      PROJECT_CODE: row['Project Code'],
      UNIT_TYPE: row['Unit Type']?.trim() || '',
      AVAILABILITY: row['Availability'] || '',
      LOCATION_ID: row['Location ID'],
      PROJECT_NAME: row['Project Name'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.units.length} units`);

  // 5. Load PKKPR data
  const pkkprFile = path.join(__dirname, '../Data/PKKPR (with attachment).xlsx');
  const pkkprData = readExcelFile(pkkprFile);

  db.pkkpr = pkkprData
    .filter(row => row['Nomor Surat Keputusan'])
    .map((row, idx) => ({
      id: idx + 1,
      PERUSAHAAN: row['PERUSAHAAN'],
      LOKASI: row['LOKASI'],
      'DESA / KELURAHAN': row['DESA / KELURAHAN'],
      KECAMATAN: row['KECAMATAN'],
      'Nomor Surat Keputusan': row['Nomor Surat Keputusan'],
      'Luas M2': row['Luas M2'],
      'Tanggal Terbit': row['Tanggal Terbit'],
      'Masa Berlaku': row['Masa Berlaku'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.pkkpr.length} PKKPR records`);

  // 6. Load HGB Induk data
  const hgbIndukFile = path.join(__dirname, '../Data/HGB Induk (with attachment).xlsx');
  const hgbIndukData = readExcelFile(hgbIndukFile);

  db.hgbInduk = hgbIndukData
    .filter(row => row['NO. SHGB'])
    .map((row, idx) => ({
      id: idx + 1,
      'ID_SHGB/NIB': row['ID_SHGB/NIB'],
      'NIB': row['NIB '],
      'NAMA PEMEGANG HAK': row['NAMA PEMEGANG HAK'],
      DESA: row['DESA'],
      Kecamatan: row['Kecamatan'],
      'NO. SHGB': row['NO. SHGB'],
      'LUAS AWAL (m²)': row[' LUAS AWAL\r\n(m²) '],
      'LUAS (m²) UPDATE': row[' LUAS (m²)\r\nUPDATE '],
      'JANGKA WAKTU': row['JANGKA WAKTU'],
      'DURASI JATOH TEMPO': row['DURASI JATOH TEMPO'],
      'POSISI DOKUMEN': row['POSISI DOKUMEN'],
      UPDATE: row['UPDATE'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.hgbInduk.length} HGB Induk records`);

  // 7. Load PBB Induk data
  const pbbIndukFile = path.join(__dirname, '../Data/PBB Induk (with attachment).xlsx');
  const pbbIndukData = readExcelFile(pbbIndukFile);

  db.pbbInduk = pbbIndukData
    .filter(row => row['NOP1'])
    .map((row, idx) => ({
      id: idx + 1,
      Tahun: row['Tahun'],
      Desa: row['Desa'],
      'Nama Pemegang Hak': row['Nama Pemegang Hak'],
      NOP1: row['NOP1'],
      NOP2: row['NOP2'],
      NOP3: row['NOP3'],
      NOP4: row['NOP4'],
      'LUAS (M2)': row['LUAS (M2)'],
      'NJOP / M2': row['NJOP / M2'],
      'TOTAL NJOP': row['TOTAL NJOP'],
      'JUMLAH BAYAR': row['JUMLAH BAYAR'],
      'BIAYA ADMIN': row['BIAYA ADMIN'],
      'TOTAL BAYAR': row['TOTAL BAYAR'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.pbbInduk.length} PBB Induk records`);

  // 8. Load PBG Induk data
  const pbgIndukFile = path.join(__dirname, '../Data/PBG INDUK (with attachment).xlsx');
  const pbgIndukData = readExcelFile(pbgIndukFile);

  db.pbgInduk = pbgIndukData
    .filter(row => row['Nomor Surat Keputusan'])
    .map((row, idx) => ({
      id: idx + 1,
      LOKASI: row['LOKASI'],
      'DESA / KELURAHAN': row['DESA / KELURAHAN'],
      KECAMATAN: row['KECAMATAN'],
      'Nomor Surat Keputusan': row['Nomor Surat Keputusan'],
      'Tanggal Surat Keputusan': row['Tanggal Surat Keputusan'],
      'Luas M2': row['Luas M2'],
      'Jml Unit': row['Jml Unit'],
      Notes: row['Notes'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.pbgInduk.length} PBG Induk records`);

  // 9. Load HGB Pecahan data
  const hgbPecahanFile = path.join(__dirname, '../Data/HGB Pecahan (with attachment).xlsx');
  const hgbPecahanData = readExcelFile(hgbPecahanFile);

  db.hgbPecahan = hgbPecahanData
    .filter(row => row['LOT NO'])
    .map((row, idx) => ({
      id: idx + 1,
      'PROJECT NAME': row['PROJECT NAME '],
      'LOT NO': row['LOT NO'],
      'NO HGB/NIB': row['NO HGB/NIB'],
      KELURAHAN: row['KELURAHAN'],
      'LUAS (M2)': row['LUAS (M2)'],
      'TGL. BERAKHIR HAK': row['TGL. BERAKHIR HAK'],
      'ASAL INDUK HGB': row['ASAL INDUK HGB'],
      'NAMA PEMEGANG HAK': row['NAMA PEMEGANG HAK'],
      'TANGGAL JADI SERTIFIKAT': row['TANGGAL JADI SERTIFIKAT'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.hgbPecahan.length} HGB Pecahan records`);

  // 10. Load Site Plan data
  const sitePlanFile = path.join(__dirname, '../Data/Site Plan (with attachment).xlsx');
  const sitePlanData = readExcelFile(sitePlanFile);

  db.sitePlan = sitePlanData
    .filter(row => row['Nomor SK'])
    .map((row, idx) => ({
      id: idx + 1,
      LOKASI: row['LOKASI'],
      'DESA / KELURAHAN': row['DESA / KELURAHAN'],
      KECAMATAN: row['KECAMATAN'],
      'Nomor SK': row['Nomor SK'],
      'Tanggal SK': row['Tanggal SK'],
      'Luas Saleable': row['Luas Saleable'],
      'Sale %': row['Sale %'],
      'Luas Fasos/Fasum': row['Luas Fasos/Fasum'],
      'FF %': row['FF %'],
      Total: row['Total'],
      'Jml Unit': row['Jml Unit'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.sitePlan.length} Site Plan records`);

  // 11. Load PLN data
  const plnFile = path.join(__dirname, '../Data/PLN.xlsx');
  const plnData = readExcelFile(plnFile);

  db.pln = plnData
    .filter(row => row['ID PEL/NO. METER'])
    .map((row, idx) => ({
      id: idx + 1,
      'Nama Project': row['Nama Project'],
      'Lot No': row['Lot No'],
      'Rencana BAST': row['Rencana BAST'],
      'Nama Konsumen': row['Nama Konsumen'],
      'TANGGAL TERPASANG': row['TANGGAL TERPASANG'],
      'ID PEL/NO. METER': row['ID PEL/NO. METER'],
      NIDI: row['NIDI'],
      'Nomor Sertifikat': row['Nomor Sertifikat'],
      'Nomor Registrasi': row['Nomor Registrasi'],
      Daya: row['Daya'],
      Type: row['Type'],
      createdAt: new Date().toISOString()
    }));

  console.log(`✅ Loaded ${db.pln.length} PLN records`);

  console.log('\n🎉 Database seeding completed successfully!');
  console.log(`📊 Total records loaded: ${
    db.companies.length + db.locations.length + db.projects.length + db.units.length +
    db.pkkpr.length + db.hgbInduk.length + db.pbbInduk.length + db.pbgInduk.length +
    db.hgbPecahan.length + db.sitePlan.length + db.pln.length
  }`);
}
