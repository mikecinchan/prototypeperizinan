import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = [
  'Tahun',
  'Desa',
  'Nama Pemegang Hak',
  'NOP1',
  'NOP2',
  'NOP3',
  'NOP4',
  'LUAS (M2)',
  'NJOP / M2',
  'TOTAL NJOP',
  'JUMLAH BAYAR',
  'BIAYA ADMIN',
  'TOTAL BAYAR'
];

export default createCRUDRoutes('pbbInduk', {
  templateColumns,
  entityName: 'PBB Induk'
});
