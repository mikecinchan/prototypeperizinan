import React, { useState } from 'react';

function DataTable({
  data,
  entityName,
  loading,
  onCreate,
  onUpdate,
  onDelete,
  onImport,
  onExport,
  onDownloadTemplate,
  onDrillDown,
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  const columns = data.length > 0 ? Object.keys(data[0]).filter(key => key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') : [];

  const handleInputChange = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  const handleCreate = () => {
    onCreate(formData);
    setFormData({});
    setShowCreateModal(false);
  };

  const handleUpdate = () => {
    onUpdate(editingItem.id, formData);
    setEditingItem(null);
    setFormData({});
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData(item);
  };

  const handleFileImport = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImport(file);
      e.target.value = '';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <h2>{entityName} Management</h2>
        <div style={styles.actions}>
          <button onClick={() => setShowCreateModal(true)} style={styles.btnPrimary}>
            + Create New
          </button>
          <button onClick={onDownloadTemplate} style={styles.btnSecondary}>
            Download Template
          </button>
          <label style={styles.btnSecondary}>
            Import Excel
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileImport}
              style={{ display: 'none' }}
            />
          </label>
          <button onClick={onExport} style={styles.btnSecondary}>
            Export Excel
          </button>
        </div>
      </div>

      {loading ? (
        <div style={styles.loading}>Loading...</div>
      ) : data.length === 0 ? (
        <div style={styles.empty}>No data available. Create new entries or import from Excel.</div>
      ) : (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col} style={styles.th}>{col}</th>
                ))}
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} style={styles.tr}>
                  {columns.map((col) => (
                    <td key={col} style={styles.td}>{item[col]}</td>
                  ))}
                  <td style={styles.td}>
                    <div style={styles.actionButtons}>
                      <button onClick={() => handleEdit(item)} style={styles.btnEdit}>
                        Edit
                      </button>
                      <button onClick={() => onDelete(item.id)} style={styles.btnDelete}>
                        Delete
                      </button>
                      {onDrillDown && (
                        <button onClick={() => onDrillDown(item)} style={styles.btnDrillDown}>
                          View Details
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(showCreateModal || editingItem) && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h3>{editingItem ? 'Edit' : 'Create'} {entityName}</h3>
            <div style={styles.form}>
              {columns.map((col) => (
                <div key={col} style={styles.formGroup}>
                  <label style={styles.label}>{col}</label>
                  <input
                    type="text"
                    value={formData[col] || ''}
                    onChange={(e) => handleInputChange(col, e.target.value)}
                    style={styles.input}
                  />
                </div>
              ))}
            </div>
            <div style={styles.modalActions}>
              <button
                onClick={editingItem ? handleUpdate : handleCreate}
                style={styles.btnPrimary}
              >
                {editingItem ? 'Update' : 'Create'}
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingItem(null);
                  setFormData({});
                }}
                style={styles.btnSecondary}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    padding: '20px',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  btnPrimary: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  btnSecondary: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    color: '#666',
  },
  empty: {
    textAlign: 'center',
    padding: '40px',
    color: '#999',
  },
  tableContainer: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    backgroundColor: '#f8f9fa',
    padding: '12px',
    textAlign: 'left',
    fontWeight: '600',
    color: '#333',
    borderBottom: '2px solid #dee2e6',
  },
  tr: {
    borderBottom: '1px solid #dee2e6',
  },
  td: {
    padding: '12px',
    color: '#666',
  },
  actionButtons: {
    display: 'flex',
    gap: '5px',
  },
  btnEdit: {
    padding: '5px 10px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  btnDelete: {
    padding: '5px 10px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  btnDrillDown: {
    padding: '5px 10px',
    backgroundColor: '#17a2b8',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '30px',
    maxWidth: '600px',
    width: '90%',
    maxHeight: '80vh',
    overflowY: 'auto',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginBottom: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '5px',
    fontWeight: '500',
    color: '#333',
  },
  input: {
    padding: '8px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
  },
  modalActions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
  },
};

export default DataTable;
