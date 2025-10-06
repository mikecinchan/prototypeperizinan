import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = [
  'LOKASI',
  'DESA / KELURAHAN',
  'KECAMATAN',
  'Nomor Surat Keputusan',
  'Tanggal Surat Keputusan',
  'Luas M2',
  'Jml Unit',
  'Notes'
];

export default createCRUDRoutes('pbgInduk', {
  templateColumns,
  entityName: 'PBG Induk'
});
