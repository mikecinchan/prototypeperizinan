import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = [
  'PROJECT NAME',
  'LOT NO',
  'NO HGB/NIB',
  'KELURAHAN',
  'LUAS (M2)',
  'TGL. BERAKHIR HAK',
  'ASAL INDUK HGB',
  'NAMA PEMEGANG HAK',
  'TANGGAL JADI SERTIFIKAT'
];

export default createCRUDRoutes('hgbPecahan', {
  templateColumns,
  entityName: 'HGB Pecahan'
});
