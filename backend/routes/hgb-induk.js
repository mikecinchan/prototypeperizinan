import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = [
  'ID_SHGB/NIB',
  'NIB',
  'NAMA PEMEGANG HAK',
  'DESA',
  'Kecamatan',
  'NO. SHGB',
  'LUAS AWAL (m²)',
  'LUAS (m²) UPDATE',
  'JANGKA WAKTU',
  'DURASI JATOH TEMPO',
  'POSISI DOKUMEN',
  'UPDATE'
];

export default createCRUDRoutes('hgbInduk', {
  templateColumns,
  entityName: 'HGB Induk'
});
