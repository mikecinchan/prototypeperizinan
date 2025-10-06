import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = [
  'PERUSAHAAN',
  'LOKASI',
  'DESA / KELURAHAN',
  'KECAMATAN',
  'Nomor Surat Keputusan',
  'Luas M2',
  'Tanggal Terbit',
  'Masa Berlaku'
];

export default createCRUDRoutes('pkkpr', {
  templateColumns,
  entityName: 'PKKPR'
});
