import React, { useState, useEffect } from 'react';
import { permitWorkflowAPI, masterDataAPI } from '../services/api';
import WorkflowProgress from './WorkflowProgress';

function SertifikasiWorkflow({ project, onBack, onUpdate }) {
  const [progress, setProgress] = useState(null);
  const [actions, setActions] = useState([]);
  const [slaStatuses, setSlaStatuses] = useState(null);
  const [hgbIndukList, setHgbIndukList] = useState([]);
  const [hgbPecahanList, setHgbPecahanList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [statusValue, setStatusValue] = useState('');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadWorkflowData();
    loadHGBData();
  }, [project]);

  const loadWorkflowData = async () => {
    try {
      const [progressRes, actionsRes, slaRes] = await Promise.all([
        permitWorkflowAPI.getProgress(project.PROJECT_CODE),
        permitWorkflowAPI.getActions(project.PROJECT_CODE),
        permitWorkflowAPI.getSLA(project.PROJECT_CODE)
      ]);
      setProgress(progressRes.data);
      setActions(actionsRes.data);
      setSlaStatuses(slaRes.data);
    } catch (error) {
      console.error('Failed to load workflow data:', error);
    }
  };

  const loadHGBData = async () => {
    try {
      const [induk, pecahan] = await Promise.all([
        masterDataAPI.getAll('hgb-induk'),
        masterDataAPI.getAll('hgb-pecahan')
      ]);
      setHgbIndukList(induk.data);
      setHgbPecahanList(pecahan.data);
    } catch (error) {
      console.error('Failed to load HGB data:', error);
    }
  };

  const handleAction = (action) => {
    setCurrentAction(action);
    setSelectedId('');
    setStatusValue('');
    setFormData({});
    setShowModal(true);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      switch (currentAction.action) {
        case 'hgbIndukStatus':
          await permitWorkflowAPI.updateHGBIndukStatus(project.PROJECT_CODE, parseInt(selectedId), statusValue);
          break;
        case 'hgbPecahanStatus':
          await permitWorkflowAPI.updateHGBPecahanStatus(project.PROJECT_CODE, parseInt(selectedId), statusValue);
          break;
        case 'penggabunganSertifikat':
          await permitWorkflowAPI.updatePenggabunganSertifikat(project.PROJECT_CODE, formData);
          break;
        default:
          throw new Error('Unknown action');
      }

      alert('Action completed successfully!');
      setShowModal(false);
      loadWorkflowData();
      loadHGBData();
      onUpdate();
    } catch (error) {
      alert('Failed to complete action: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => {
    if (!currentAction) return null;

    if (currentAction.action === 'hgbIndukStatus') {
      return (
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select HGB Induk</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={styles.input}
              required
            >
              <option value="">-- Select HGB Induk --</option>
              {hgbIndukList.map((hgb) => (
                <option key={hgb.id} value={hgb.id}>
                  {hgb['NO. SHGB']} - {hgb['NAMA PEMEGANG HAK']}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Status</label>
            <select
              value={statusValue}
              onChange={(e) => setStatusValue(e.target.value)}
              style={styles.input}
              required
            >
              <option value="">-- Select Status --</option>
              <option value="COMPLETED">Completed</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>
        </div>
      );
    }

    if (currentAction.action === 'hgbPecahanStatus') {
      return (
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select HGB Pecahan</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={styles.input}
              required
            >
              <option value="">-- Select HGB Pecahan --</option>
              {hgbPecahanList.map((hgb) => (
                <option key={hgb.id} value={hgb.id}>
                  {hgb['LOT NO']} - {hgb['PROJECT NAME']}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Status</label>
            <select
              value={statusValue}
              onChange={(e) => setStatusValue(e.target.value)}
              style={styles.input}
              required
            >
              <option value="">-- Select Status --</option>
              <option value="COMPLETED">Completed</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>
        </div>
      );
    }

    if (currentAction.action === 'penggabunganSertifikat') {
      return (
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Nomor Penggabungan</label>
            <input
              type="text"
              value={formData.NOMOR_PENGGABUNGAN || ''}
              onChange={(e) => setFormData({ ...formData, NOMOR_PENGGABUNGAN: e.target.value })}
              style={styles.input}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Tanggal Penggabungan</label>
            <input
              type="date"
              value={formData.TANGGAL_PENGGABUNGAN || ''}
              onChange={(e) => setFormData({ ...formData, TANGGAL_PENGGABUNGAN: e.target.value })}
              style={styles.input}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Keterangan</label>
            <textarea
              value={formData.KETERANGAN || ''}
              onChange={(e) => setFormData({ ...formData, KETERANGAN: e.target.value })}
              style={{ ...styles.input, minHeight: '80px' }}
            />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={onBack} style={styles.backBtn}>← Back to Projects</button>
        <h2>{project.PROJECT_NAME}</h2>
        <p style={styles.projectCode}>Project Code: {project.PROJECT_CODE}</p>
      </div>

      {progress && <WorkflowProgress progress={progress} slaStatuses={slaStatuses} />}

      <div style={styles.actionsSection}>
        <h3>Available Actions</h3>
        {actions.length === 0 ? (
          <div style={styles.noActions}>
            All Sertifikasi tasks are completed for this project!
          </div>
        ) : (
          <div style={styles.actionsList}>
            {actions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleAction(action)}
                style={styles.actionBtn}
                disabled={!action.enabled}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h3>{currentAction?.label}</h3>
            {renderForm()}
            <div style={styles.modalActions}>
              <button onClick={handleSubmit} style={styles.btnPrimary} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit'}
              </button>
              <button onClick={() => setShowModal(false)} style={styles.btnSecondary} disabled={loading}>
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
  container: { padding: '20px', maxWidth: '1200px', margin: '0 auto' },
  header: { marginBottom: '30px' },
  backBtn: {
    padding: '8px 16px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginBottom: '15px',
  },
  projectCode: { color: '#666', margin: '5px 0' },
  actionsSection: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  noActions: {
    textAlign: 'center',
    padding: '40px',
    color: '#28a745',
    fontSize: '16px',
    fontWeight: '500',
  },
  actionsList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '15px',
  },
  actionBtn: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s',
    boxShadow: '0 4px 12px rgba(30, 58, 138, 0.3)',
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
  formGroup: { display: 'flex', flexDirection: 'column' },
  label: { marginBottom: '5px', fontWeight: '500', color: '#333' },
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
  btnPrimary: {
    padding: '10px 20px',
    backgroundColor: '#17a2b8',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  btnSecondary: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

export default SertifikasiWorkflow;
