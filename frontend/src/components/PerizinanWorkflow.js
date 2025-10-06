import React, { useState, useEffect } from 'react';
import { permitWorkflowAPI } from '../services/api';
import WorkflowProgress from './WorkflowProgress';

function PerizinanWorkflow({ project, onBack, onUpdate }) {
  const [progress, setProgress] = useState(null);
  const [actions, setActions] = useState([]);
  const [slaStatuses, setSlaStatuses] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadWorkflowData();
  }, [project]);

  const loadWorkflowData = async () => {
    setLoading(true);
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
      alert('Failed to load workflow data');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (action) => {
    setCurrentAction(action);
    setFormData({});
    setShowModal(true);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      switch (currentAction.action) {
        case 'pkkpr':
          await permitWorkflowAPI.completePKKPR(project.PROJECT_CODE, formData);
          break;
        case 'masterPlan':
          await permitWorkflowAPI.completeMasterPlan(project.PROJECT_CODE, formData);
          break;
        case 'sitePlan':
          await permitWorkflowAPI.completeSitePlan(project.PROJECT_CODE, formData);
          break;
        case 'pbgInduk':
          await permitWorkflowAPI.completePBGInduk(project.PROJECT_CODE, formData);
          break;
        case 'pbgPecahan':
          await permitWorkflowAPI.completePBGPecahan(project.PROJECT_CODE, [formData]);
          break;
        case 'slf':
          await permitWorkflowAPI.completeSLF(project.PROJECT_CODE, formData);
          break;
        default:
          throw new Error('Unknown action');
      }

      alert('Action completed successfully!');
      setShowModal(false);
      loadWorkflowData();
      onUpdate();
    } catch (error) {
      alert('Failed to complete action: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => {
    if (!currentAction) return null;

    const fields = getFieldsForAction(currentAction.action);

    return (
      <div style={styles.form}>
        {fields.map((field) => (
          <div key={field.name} style={styles.formGroup}>
            <label style={styles.label}>{field.label}</label>
            {field.type === 'textarea' ? (
              <textarea
                value={formData[field.name] || ''}
                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                style={{ ...styles.input, minHeight: '80px' }}
                required={field.required}
              />
            ) : field.type === 'date' ? (
              <input
                type="date"
                value={formData[field.name] || ''}
                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                style={styles.input}
                required={field.required}
              />
            ) : (
              <input
                type={field.type || 'text'}
                value={formData[field.name] || ''}
                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                style={styles.input}
                required={field.required}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  const getFieldsForAction = (action) => {
    const commonFields = {
      pkkpr: [
        { name: 'PERUSAHAAN', label: 'Perusahaan', required: true },
        { name: 'LOKASI', label: 'Lokasi', required: true },
        { name: 'DESA_KELURAHAN', label: 'Desa/Kelurahan', required: true },
        { name: 'KECAMATAN', label: 'Kecamatan', required: true },
        { name: 'Nomor_Surat_Keputusan', label: 'Nomor Surat Keputusan', required: true },
        { name: 'Luas_M2', label: 'Luas M2', type: 'number', required: true },
        { name: 'Tanggal_Terbit', label: 'Tanggal Terbit', type: 'date', required: true },
        { name: 'Masa_Berlaku', label: 'Masa Berlaku', type: 'date', required: true },
      ],
      masterPlan: [
        { name: 'FILE_NAME', label: 'File Name', required: true },
        { name: 'DESCRIPTION', label: 'Description', type: 'textarea', required: true },
        { name: 'UPLOAD_DATE', label: 'Upload Date', type: 'date', required: true },
      ],
      sitePlan: [
        { name: 'LOKASI', label: 'Lokasi', required: true },
        { name: 'DESA_KELURAHAN', label: 'Desa/Kelurahan', required: true },
        { name: 'KECAMATAN', label: 'Kecamatan', required: true },
        { name: 'Nomor_SK', label: 'Nomor SK', required: true },
        { name: 'Tanggal_SK', label: 'Tanggal SK', type: 'date', required: true },
        { name: 'Luas_Saleable', label: 'Luas Saleable', type: 'number', required: true },
        { name: 'Sale_Percent', label: 'Sale %', type: 'number', step: '0.01', required: true },
        { name: 'Luas_Fasos_Fasum', label: 'Luas Fasos/Fasum', type: 'number', required: true },
        { name: 'Jml_Unit', label: 'Jumlah Unit', type: 'number', required: true },
      ],
      pbgInduk: [
        { name: 'LOKASI', label: 'Lokasi', required: true },
        { name: 'DESA_KELURAHAN', label: 'Desa/Kelurahan', required: true },
        { name: 'KECAMATAN', label: 'Kecamatan', required: true },
        { name: 'Nomor_Surat_Keputusan', label: 'Nomor Surat Keputusan', required: true },
        { name: 'Tanggal_Surat_Keputusan', label: 'Tanggal Surat Keputusan', type: 'date', required: true },
        { name: 'Luas_M2', label: 'Luas M2', type: 'number', required: true },
        { name: 'Jml_Unit', label: 'Jumlah Unit', type: 'number', required: true },
        { name: 'Notes', label: 'Notes', type: 'textarea' },
      ],
      pbgPecahan: [
        { name: 'LOT_NO', label: 'Lot No', required: true },
        { name: 'DESA_KELURAHAN', label: 'Desa/Kelurahan', required: true },
        { name: 'KECAMATAN', label: 'Kecamatan', required: true },
        { name: 'Nomor_Surat_Keputusan', label: 'Nomor Surat Keputusan', required: true },
        { name: 'Tanggal_Surat_Keputusan', label: 'Tanggal Surat Keputusan', type: 'date', required: true },
        { name: 'Luas_M2', label: 'Luas M2', type: 'number', required: true },
      ],
      slf: [
        { name: 'NOMOR_SLF', label: 'Nomor SLF', required: true },
        { name: 'TANGGAL_TERBIT', label: 'Tanggal Terbit', type: 'date', required: true },
        { name: 'MASA_BERLAKU', label: 'Masa Berlaku', type: 'date', required: true },
        { name: 'KETERANGAN', label: 'Keterangan', type: 'textarea' },
      ],
    };

    return commonFields[action] || [];
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={onBack} style={styles.backBtn}>← Back to Projects</button>
        <h2>{project.PROJECT_NAME}</h2>
        <p style={styles.projectCode}>Project Code: {project.PROJECT_CODE}</p>
      </div>

      {loading && <div style={styles.loading}>Loading...</div>}

      {progress && <WorkflowProgress progress={progress} slaStatuses={slaStatuses} />}

      <div style={styles.actionsSection}>
        <h3>Available Actions</h3>
        {actions.length === 0 ? (
          <div style={styles.noActions}>
            All Perizinan tasks are completed for this project!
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
    padding: '10px 20px',
    backgroundColor: '#64748b',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '15px',
    fontWeight: '600',
    transition: 'all 0.3s',
    boxShadow: '0 2px 6px rgba(100, 116, 139, 0.3)',
  },
  projectCode: { color: '#666', margin: '5px 0' },
  loading: { textAlign: 'center', padding: '40px', color: '#666' },
  actionsSection: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '25px',
    boxShadow: '0 8px 24px rgba(30, 58, 138, 0.12)',
    border: '1px solid rgba(14, 165, 233, 0.1)',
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
    borderRadius: '16px',
    padding: '35px',
    maxWidth: '600px',
    width: '90%',
    maxHeight: '80vh',
    overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(30, 58, 138, 0.3)',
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
    padding: '10px 12px',
    border: '2px solid #e1e8ed',
    borderRadius: '6px',
    fontSize: '14px',
    transition: 'all 0.3s',
    outline: 'none',
  },
  modalActions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
  },
  btnPrimary: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.3s',
    boxShadow: '0 4px 12px rgba(30, 58, 138, 0.3)',
  },
  btnSecondary: {
    padding: '12px 24px',
    backgroundColor: '#64748b',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.3s',
  },
};

export default PerizinanWorkflow;
