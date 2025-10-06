import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = [
  'LOKASI',
  'DESA / KELURAHAN',
  'KECAMATAN',
  'Nomor SK',
  'Tanggal SK',
  'Luas Saleable',
  'Sale %',
  'Luas Fasos/Fasum',
  'FF %',
  'Total',
  'Jml Unit'
];

export default createCRUDRoutes('sitePlan', {
  templateColumns,
  entityName: 'Site Plan'
});
