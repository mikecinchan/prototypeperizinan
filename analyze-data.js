const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'Data');

const files = [
  'Company Code.xlsx',
  'Project.xlsx',
  'Unit.xlsx',
  'PKKPR (with attachment).xlsx',
  'HGB Induk (with attachment).xlsx',
  'PBB Induk (with attachment).xlsx',
  'PBG INDUK (with attachment).xlsx',
  'HGB Pecahan (with attachment).xlsx',
  'Site Plan (with attachment).xlsx',
  'PLN.xlsx'
];

console.log('=== DATA STRUCTURE ANALYSIS ===\n');

files.forEach(fileName => {
  const filePath = path.join(dataDir, fileName);

  if (!fs.existsSync(filePath)) {
    console.log(`${fileName}: FILE NOT FOUND\n`);
    return;
  }

  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    console.log(`\n${fileName}:`);
    console.log(`  Sheets: ${workbook.SheetNames.join(', ')}`);
    console.log(`  Rows: ${jsonData.length}`);

    if (jsonData.length > 0) {
      console.log(`  Columns: ${Object.keys(jsonData[0]).join(', ')}`);
      console.log(`  Sample row:`, JSON.stringify(jsonData[0], null, 2));
    }
  } catch (error) {
    console.log(`  Error: ${error.message}`);
  }
});
