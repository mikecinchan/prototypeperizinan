import React from 'react';

function WorkflowProgress({ progress, slaStatuses }) {
  if (!progress) return null;

  const getSLABadge = (taskKey, completed) => {
    if (!slaStatuses || completed) return null;

    const sla = slaStatuses[taskKey];
    if (!sla || sla.status !== 'active') return null;

    let badgeStyle = styles.slaBadgeOnTime;
    let badgeText = `${sla.daysRemaining}d left`;

    if (sla.isOverdue) {
      badgeStyle = styles.slaBadgeOverdue;
      badgeText = `${sla.daysOverdue}d overdue`;
    } else if (sla.daysRemaining <= 1) {
      badgeStyle = styles.slaBadgeDueSoon;
      badgeText = sla.daysRemaining === 0 ? 'Due today' : '1d left';
    }

    return <span style={badgeStyle}>{badgeText}</span>;
  };

  const getTaskKey = (stepName) => {
    const mapping = {
      'Master Plan': 'masterPlan',
      'Site Plan': 'sitePlan',
      'PBG Induk': 'pbgInduk',
      'PBG Pecahan': 'pbgPecahan',
      'SLF': 'slf',
      'HGB Induk Status': 'hgbIndukStatus',
      'HGB Pecahan Status': 'hgbPecahanStatus',
      'Penggabungan Sertifikat': 'penggabunganSertifikat',
      'PBB Induk Status': 'pbbIndukStatus',
      'NOP PBB Unit': 'nopPbbUnit'
    };
    return mapping[stepName];
  };

  const renderSteps = (steps, title) => (
    <div style={styles.section}>
      <h4 style={styles.sectionTitle}>{title}</h4>
      <div style={styles.stepList}>
        {steps.map((step, index) => {
          const taskKey = getTaskKey(step.name);
          return (
            <div key={index} style={styles.step}>
              <div style={step.completed ? styles.stepIconCompleted : styles.stepIconPending}>
                {step.completed ? '✓' : index + 1}
              </div>
              <div style={styles.stepContent}>
                <div style={styles.stepNameRow}>
                  <span style={styles.stepName}>
                    {step.name}
                    {step.optional && <span style={styles.optional}> (Optional)</span>}
                  </span>
                  {getSLABadge(taskKey, step.completed)}
                </div>
                {step.completedAt && (
                  <span style={styles.completedTime}>
                    {new Date(step.completedAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3>Workflow Progress</h3>
        <div style={styles.overallProgress}>
          <div style={styles.progressBar}>
            <div
              style={{
                ...styles.progressFill,
                width: `${progress.overallProgress.percentage}%`
              }}
            />
          </div>
          <span style={styles.progressText}>
            {progress.overallProgress.percentage}% Complete
            ({progress.overallProgress.completed}/{progress.overallProgress.total})
          </span>
        </div>
      </div>

      <div style={styles.sectionsContainer}>
        {renderSteps(progress.perizinan, 'Perizinan Steps')}
        {renderSteps(progress.sertifikasi, 'Sertifikasi Steps')}
        {renderSteps(progress.pbb, 'PBB Steps')}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
    borderRadius: '12px',
    padding: '25px',
    marginBottom: '25px',
    boxShadow: '0 8px 24px rgba(30, 58, 138, 0.12)',
    border: '1px solid rgba(14, 165, 233, 0.2)',
  },
  header: {
    marginBottom: '20px',
  },
  overallProgress: {
    marginTop: '10px',
  },
  progressBar: {
    width: '100%',
    height: '10px',
    backgroundColor: '#e0e0e0',
    borderRadius: '5px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #1e3a8a 0%, #0ea5e9 100%)',
    transition: 'width 0.3s',
    borderRadius: '5px',
    boxShadow: '0 2px 8px rgba(14, 165, 233, 0.4)',
  },
  progressText: {
    display: 'block',
    marginTop: '5px',
    fontSize: '14px',
    color: '#666',
  },
  sectionsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '18px',
    boxShadow: '0 2px 8px rgba(30, 58, 138, 0.08)',
    border: '1px solid rgba(14, 165, 233, 0.1)',
  },
  sectionTitle: {
    margin: '0 0 15px 0',
    fontSize: '16px',
    fontWeight: '700',
    color: '#1e3a8a',
  },
  stepList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  step: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
  },
  stepIconCompleted: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    fontWeight: 'bold',
    flexShrink: 0,
    boxShadow: '0 2px 6px rgba(14, 165, 233, 0.4)',
  },
  stepIconPending: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: '#e0e0e0',
    color: '#666',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    flexShrink: 0,
  },
  stepContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  stepNameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  stepName: {
    fontSize: '14px',
    color: '#333',
    fontWeight: '500',
  },
  optional: {
    fontSize: '12px',
    color: '#999',
    fontStyle: 'italic',
  },
  completedTime: {
    fontSize: '11px',
    color: '#999',
    marginTop: '2px',
  },
  slaBadgeOnTime: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '4px',
    backgroundColor: '#d1fae5',
    color: '#065f46',
    fontWeight: '600',
  },
  slaBadgeDueSoon: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '4px',
    backgroundColor: '#fef3c7',
    color: '#92400e',
    fontWeight: '600',
  },
  slaBadgeOverdue: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '4px',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    fontWeight: '600',
  },
};

export default WorkflowProgress;
