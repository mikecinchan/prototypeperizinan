import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = [
  'Nama Project',
  'Lot No',
  'Rencana BAST',
  'Nama Konsumen',
  'TANGGAL TERPASANG',
  'ID PEL/NO. METER',
  'NIDI',
  'Nomor Sertifikat',
  'Nomor Registrasi',
  'Daya',
  'Type'
];

export default createCRUDRoutes('pln', {
  templateColumns,
  entityName: 'PLN'
});
