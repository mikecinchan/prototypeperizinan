import React, { useState, useEffect } from 'react';
import { permitWorkflowAPI, masterDataAPI } from '../services/api';
import WorkflowProgress from './WorkflowProgress';

function PBBWorkflow({ project, onBack, onUpdate }) {
  const [progress, setProgress] = useState(null);
  const [actions, setActions] = useState([]);
  const [slaStatuses, setSlaStatuses] = useState(null);
  const [pbbIndukList, setPBBIndukList] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [statusValue, setStatusValue] = useState('');
  const [nopData, setNopData] = useState({});

  useEffect(() => {
    loadWorkflowData();
    loadPBBData();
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

  const loadPBBData = async () => {
    try {
      const [pbb, unitsRes] = await Promise.all([
        masterDataAPI.getAll('pbb-induk'),
        masterDataAPI.getUnitsByProject(project.PROJECT_CODE)
      ]);
      setPBBIndukList(pbb.data);
      setUnits(unitsRes.data);
    } catch (error) {
      console.error('Failed to load PBB data:', error);
    }
  };

  const handleAction = (action) => {
    setCurrentAction(action);
    setSelectedId('');
    setStatusValue('');
    setNopData({});
    setShowModal(true);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      switch (currentAction.action) {
        case 'pbbIndukStatus':
          await permitWorkflowAPI.updatePBBIndukStatus(project.PROJECT_CODE, parseInt(selectedId), statusValue);
          break;
        case 'nopPbbUnit':
          await permitWorkflowAPI.updateNOPPBBUnit(project.PROJECT_CODE, parseInt(selectedId), nopData);
          break;
        default:
          throw new Error('Unknown action');
      }

      alert('Action completed successfully!');
      setShowModal(false);
      loadWorkflowData();
      loadPBBData();
      onUpdate();
    } catch (error) {
      alert('Failed to complete action: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => {
    if (!currentAction) return null;

    if (currentAction.action === 'pbbIndukStatus') {
      return (
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select PBB Induk</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={styles.input}
              required
            >
              <option value="">-- Select PBB Induk --</option>
              {pbbIndukList.map((pbb) => (
                <option key={pbb.id} value={pbb.id}>
                  {pbb.NOP1} - {pbb['Nama Pemegang Hak']}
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
              <option value="PAID">Paid</option>
              <option value="UNPAID">Unpaid</option>
              <option value="IN_PROGRESS">In Progress</option>
            </select>
          </div>
        </div>
      );
    }

    if (currentAction.action === 'nopPbbUnit') {
      return (
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select Unit</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={styles.input}
              required
            >
              <option value="">-- Select Unit --</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.LOT_NO} - {unit.UNIT_TYPE}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>NOP 1</label>
            <input
              type="text"
              value={nopData.NOP1 || ''}
              onChange={(e) => setNopData({ ...nopData, NOP1: e.target.value })}
              style={styles.input}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>NOP 2</label>
            <input
              type="text"
              value={nopData.NOP2 || ''}
              onChange={(e) => setNopData({ ...nopData, NOP2: e.target.value })}
              style={styles.input}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>NOP 3</label>
            <input
              type="text"
              value={nopData.NOP3 || ''}
              onChange={(e) => setNopData({ ...nopData, NOP3: e.target.value })}
              style={styles.input}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>NOP 4</label>
            <input
              type="text"
              value={nopData.NOP4 || ''}
              onChange={(e) => setNopData({ ...nopData, NOP4: e.target.value })}
              style={styles.input}
              required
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
            All PBB tasks are completed for this project!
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
    backgroundColor: '#ffc107',
    color: '#333',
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

export default PBBWorkflow;
