import { createCRUDRoutes } from '../utils/routeFactory.js';

const templateColumns = ['COMPANY_CODE', 'Location'];

export default createCRUDRoutes('companies', {
  templateColumns,
  entityName: 'Company'
});
