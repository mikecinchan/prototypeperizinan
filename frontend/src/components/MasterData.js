import React, { useState, useEffect } from 'react';
import { masterDataAPI } from '../services/api';
import DataTable from './DataTable';
import * as XLSX from 'xlsx';

const ENTITY_CONFIG = {
  companies: { name: 'Company', level: 1, parent: null, children: 'locations' },
  locations: { name: 'Location', level: 2, parent: 'companies', children: 'projects' },
  projects: { name: 'Project', level: 3, parent: 'locations', children: 'units', subEntities: ['pkkpr', 'hgb-induk', 'pbb-induk', 'pbg-induk'] },
  units: { name: 'Unit', level: 4, parent: 'projects', children: null, subEntities: ['hgb-pecahan', 'site-plan', 'pln'] },
  pkkpr: { name: 'PKKPR', level: 3.5, parent: 'projects' },
  'hgb-induk': { name: 'HGB Induk', level: 3.5, parent: 'projects' },
  'pbb-induk': { name: 'PBB Induk', level: 3.5, parent: 'projects' },
  'pbg-induk': { name: 'PBG Induk', level: 3.5, parent: 'projects' },
  'hgb-pecahan': { name: 'HGB Pecahan', level: 4.5, parent: 'units' },
  'site-plan': { name: 'Site Plan', level: 4.5, parent: 'units' },
  pln: { name: 'PLN', level: 4.5, parent: 'units' },
};

function MasterData({ user, onLogout }) {
  const [currentEntity, setCurrentEntity] = useState('companies');
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [selectedParent, setSelectedParent] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [currentEntity, selectedParent]);

  const loadData = async () => {
    setLoading(true);
    try {
      let response;
      if (selectedParent && ENTITY_CONFIG[currentEntity].parent) {
        // Load filtered data based on parent
        if (currentEntity === 'locations') {
          response = await masterDataAPI.getLocationsByCompany(selectedParent.COMPANY_CODE);
        } else if (currentEntity === 'projects') {
          response = await masterDataAPI.getProjectsByLocation(selectedParent.LOCATION_ID);
        } else if (currentEntity === 'units') {
          response = await masterDataAPI.getUnitsByProject(selectedParent.PROJECT_CODE);
        } else {
          response = await masterDataAPI.getAll(currentEntity);
        }
      } else {
        response = await masterDataAPI.getAll(currentEntity);
      }
      setData(response.data);
    } catch (error) {
      console.error('Failed to load data:', error);
      alert('Failed to load data: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (newItem) => {
    try {
      await masterDataAPI.create(currentEntity, newItem);
      loadData();
    } catch (error) {
      alert('Failed to create: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleUpdate = async (id, updatedItem) => {
    try {
      await masterDataAPI.update(currentEntity, id, updatedItem);
      loadData();
    } catch (error) {
      alert('Failed to update: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      await masterDataAPI.delete(currentEntity, id);
      loadData();
    } catch (error) {
      alert('Failed to delete: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleImport = async (file) => {
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const workbook = XLSX.read(e.target.result, { type: 'binary' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);

        await masterDataAPI.import(currentEntity, jsonData);
        loadData();
        alert('Import successful!');
      };
      reader.readAsBinaryString(file);
    } catch (error) {
      alert('Failed to import: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleExport = async () => {
    try {
      const response = await masterDataAPI.exportExcel(currentEntity);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${ENTITY_CONFIG[currentEntity].name}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Failed to export: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await masterDataAPI.downloadTemplate(currentEntity);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${ENTITY_CONFIG[currentEntity].name}_template.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Failed to download template: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDrillDown = (item) => {
    const config = ENTITY_CONFIG[currentEntity];
    if (config.children) {
      setBreadcrumbs([...breadcrumbs, { entity: currentEntity, item, name: ENTITY_CONFIG[currentEntity].name }]);
      setSelectedParent(item);
      setCurrentEntity(config.children);
    }
  };

  const handleSubEntity = (subEntity) => {
    setBreadcrumbs([...breadcrumbs, { entity: currentEntity, item: selectedParent, name: ENTITY_CONFIG[currentEntity].name }]);
    setCurrentEntity(subEntity);
  };

  const handleBreadcrumbClick = (index) => {
    const newBreadcrumbs = breadcrumbs.slice(0, index);
    setBreadcrumbs(newBreadcrumbs);

    if (index === 0) {
      setCurrentEntity('companies');
      setSelectedParent(null);
    } else {
      const parent = newBreadcrumbs[index - 1];
      setCurrentEntity(parent.entity);
      setSelectedParent(index > 1 ? newBreadcrumbs[index - 2].item : null);
    }
  };

  const handleBackToRoot = () => {
    setBreadcrumbs([]);
    setCurrentEntity('companies');
    setSelectedParent(null);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Master Data Management</h1>
        <div style={styles.userInfo}>
          <span>{user.username} ({user.role})</span>
          <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.breadcrumbContainer}>
        <button onClick={handleBackToRoot} style={styles.breadcrumbBtn}>Home</button>
        {breadcrumbs.map((bc, index) => (
          <React.Fragment key={index}>
            <span style={styles.breadcrumbSeparator}>/</span>
            <button onClick={() => handleBreadcrumbClick(index + 1)} style={styles.breadcrumbBtn}>
              {bc.name}
            </button>
          </React.Fragment>
        ))}
        {currentEntity && (
          <>
            <span style={styles.breadcrumbSeparator}>/</span>
            <span style={styles.breadcrumbCurrent}>{ENTITY_CONFIG[currentEntity].name}</span>
          </>
        )}
      </div>

      {ENTITY_CONFIG[currentEntity]?.subEntities && (
        <div style={styles.subEntitiesContainer}>
          <h3>Related Data:</h3>
          <div style={styles.subEntitiesButtons}>
            {ENTITY_CONFIG[currentEntity].subEntities.map((subEntity) => (
              <button
                key={subEntity}
                onClick={() => handleSubEntity(subEntity)}
                style={styles.subEntityBtn}
              >
                {ENTITY_CONFIG[subEntity].name}
              </button>
            ))}
          </div>
        </div>
      )}

      <DataTable
        data={data}
        entityName={ENTITY_CONFIG[currentEntity].name}
        loading={loading}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        onImport={handleImport}
        onExport={handleExport}
        onDownloadTemplate={handleDownloadTemplate}
        onDrillDown={ENTITY_CONFIG[currentEntity].children ? handleDrillDown : null}
      />
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  title: {
    margin: 0,
    color: '#333',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  logoutBtn: {
    padding: '8px 16px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  breadcrumbContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    marginBottom: '20px',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  breadcrumbBtn: {
    background: 'none',
    border: 'none',
    color: '#007bff',
    cursor: 'pointer',
    fontSize: '14px',
    textDecoration: 'underline',
  },
  breadcrumbSeparator: {
    color: '#6c757d',
  },
  breadcrumbCurrent: {
    color: '#333',
    fontWeight: '500',
  },
  subEntitiesContainer: {
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: '#e9ecef',
    borderRadius: '4px',
  },
  subEntitiesButtons: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginTop: '10px',
  },
  subEntityBtn: {
    padding: '8px 16px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

export default MasterData;
