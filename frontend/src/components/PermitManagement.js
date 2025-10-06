import React, { useState, useEffect } from 'react';
import { permitWorkflowAPI, masterDataAPI } from '../services/api';
import WorkflowProgress from './WorkflowProgress';
import PerizinanWorkflow from './PerizinanWorkflow';
import SertifikasiWorkflow from './SertifikasiWorkflow';
import PBBWorkflow from './PBBWorkflow';

function PermitManagement({ user, onLogout }) {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(false);

  // For Perizinan role - hierarchical selection
  const [companies, setCompanies] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [filteredProjects, setFilteredProjects] = useState([]);

  // Allowed locations for prototype
  const ALLOWED_LOCATIONS = ['Semarang', 'Gading Serpong', 'Manado'];

  useEffect(() => {
    if (user.role === 'perizinan' || user.role === 'sertifikasi' || user.role === 'pbb') {
      loadCompanies();
    } else {
      loadProjects();
    }
  }, [user.role]);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const response = await masterDataAPI.getAll('companies');
      setCompanies(response.data);
    } catch (error) {
      console.error('Failed to load companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLocations = async (companyCode) => {
    setLoading(true);
    try {
      const response = await masterDataAPI.getLocationsByCompany(companyCode);
      // Filter to only allowed locations
      const filtered = response.data.filter(loc =>
        ALLOWED_LOCATIONS.includes(loc.LOCATION_ID) || ALLOWED_LOCATIONS.includes(loc.LOCATION_NAME)
      );
      setLocations(filtered);
    } catch (error) {
      console.error('Failed to load locations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProjectsByLocation = async (locationId) => {
    setLoading(true);
    try {
      const response = await masterDataAPI.getProjectsByLocation(locationId);
      // Get workflow info for each project
      const projectsWithWorkflow = await Promise.all(
        response.data.map(async (project) => {
          try {
            const [progressRes, actionsRes] = await Promise.all([
              permitWorkflowAPI.getProgress(project.PROJECT_CODE),
              permitWorkflowAPI.getActions(project.PROJECT_CODE)
            ]);
            return {
              ...project,
              progress: progressRes.data,
              availableActions: actionsRes.data
            };
          } catch (err) {
            return project;
          }
        })
      );
      setFilteredProjects(projectsWithWorkflow);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    setLoading(true);
    try {
      const response = await permitWorkflowAPI.getProjects();
      setProjects(response.data);
    } catch (error) {
      console.error('Failed to load projects:', error);
      alert('Failed to load projects: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyChange = (companyCode) => {
    setSelectedCompany(companyCode);
    setSelectedLocation('');
    setFilteredProjects([]);
    if (companyCode) {
      loadLocations(companyCode);
    } else {
      setLocations([]);
    }
  };

  const handleLocationChange = (locationId) => {
    setSelectedLocation(locationId);
    setFilteredProjects([]);
    if (locationId) {
      loadProjectsByLocation(locationId);
    }
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
  };

  const handleBackToList = () => {
    setSelectedProject(null);
    if ((user.role === 'perizinan' || user.role === 'sertifikasi' || user.role === 'pbb') && selectedLocation) {
      loadProjectsByLocation(selectedLocation);
    } else {
      loadProjects();
    }
  };

  const renderWorkflowComponent = () => {
    if (!selectedProject) return null;

    const props = {
      project: selectedProject,
      onBack: handleBackToList,
      onUpdate: handleBackToList
    };

    switch (user.role) {
      case 'perizinan':
        return <PerizinanWorkflow {...props} />;
      case 'sertifikasi':
        return <SertifikasiWorkflow {...props} />;
      case 'pbb':
        return <PBBWorkflow {...props} />;
      default:
        return <div>Unknown role</div>;
    }
  };

  if (selectedProject) {
    return renderWorkflowComponent();
  }

  // Perizinan, Sertifikasi, and PBB roles - hierarchical selection
  if (user.role === 'perizinan' || user.role === 'sertifikasi' || user.role === 'pbb') {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Permit Management - {user.role.toUpperCase()} Role</h1>
          <div style={styles.userInfo}>
            <span>{user.username} ({user.role})</span>
            <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
          </div>
        </div>

        <div style={styles.content}>
          <div style={styles.selectionPanel}>
            <h2>Select Project Location</h2>

            <div style={styles.selectionFlow}>
              <div style={styles.selectionStep}>
                <label style={styles.stepLabel}>1. Select Company Code</label>
                <select
                  value={selectedCompany}
                  onChange={(e) => handleCompanyChange(e.target.value)}
                  style={styles.select}
                >
                  <option value="">-- Select Company --</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.COMPANY_CODE}>
                      {company.COMPANY_CODE} - {company.COMPANY_NAME}
                    </option>
                  ))}
                </select>
              </div>

              {selectedCompany && (
                <div style={styles.selectionStep}>
                  <label style={styles.stepLabel}>2. Select Location</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => handleLocationChange(e.target.value)}
                    style={styles.select}
                  >
                    <option value="">-- Select Location --</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.LOCATION_ID}>
                        {location.LOCATION_NAME || location.LOCATION_ID}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedLocation && (
                <div style={styles.selectionStep}>
                  <label style={styles.stepLabel}>3. Select Project</label>
                  {loading ? (
                    <div style={styles.loading}>Loading projects...</div>
                  ) : filteredProjects.length === 0 ? (
                    <div style={styles.noProjects}>No projects found for this location</div>
                  ) : (
                    <div style={styles.projectList}>
                      {filteredProjects.map((project) => (
                        <div
                          key={project.id}
                          style={styles.projectItem}
                          onClick={() => handleProjectSelect(project)}
                        >
                          <h4 style={styles.projectItemName}>{project.PROJECT_NAME}</h4>
                          <p style={styles.projectItemCode}>Code: {project.PROJECT_CODE}</p>
                          {project.progress && (
                            <div style={styles.progressMini}>
                              <div style={styles.progressBarMini}>
                                <div
                                  style={{
                                    ...styles.progressFillMini,
                                    width: `${project.progress.overallProgress.percentage}%`
                                  }}
                                />
                              </div>
                              <span style={styles.progressTextMini}>
                                {project.progress.overallProgress.percentage}%
                              </span>
                            </div>
                          )}
                          {project.availableActions && project.availableActions.length > 0 && (
                            <span style={styles.actionsBadgeSmall}>
                              {project.availableActions.length} action(s) available
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // All other roles - show error or default message
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Permit Management - {user.role.toUpperCase()} Role</h1>
        <div style={styles.userInfo}>
          <span>{user.username} ({user.role})</span>
          <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.empty}>
          <h2>Unknown Role</h2>
          <p>The role "{user.role}" is not configured for permit management.</p>
        </div>
      </div>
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
    marginBottom: '30px',
    paddingBottom: '20px',
    borderBottom: '3px solid #1e3a8a',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 100%)',
    padding: '20px 30px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(30, 58, 138, 0.2)',
  },
  title: {
    margin: 0,
    color: '#ffffff',
    fontSize: '28px',
    fontWeight: '700',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    color: '#ffffff',
    fontSize: '14px',
  },
  logoutBtn: {
    padding: '10px 20px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.3s',
    boxShadow: '0 2px 6px rgba(220, 53, 69, 0.3)',
  },
  content: {
    padding: '20px 0',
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
  projectGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  projectCard: {
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    ':hover': {
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    }
  },
  projectName: {
    margin: '0 0 10px 0',
    color: '#333',
    fontSize: '18px',
  },
  projectCode: {
    margin: '5px 0',
    color: '#666',
    fontSize: '14px',
  },
  projectLocation: {
    margin: '5px 0',
    color: '#666',
    fontSize: '14px',
  },
  progressContainer: {
    marginTop: '15px',
  },
  progressBar: {
    width: '100%',
    height: '8px',
    backgroundColor: '#e0e0e0',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#28a745',
    transition: 'width 0.3s',
  },
  progressText: {
    margin: '5px 0 0 0',
    fontSize: '12px',
    color: '#666',
  },
  actionsAvailable: {
    marginTop: '15px',
    paddingTop: '15px',
    borderTop: '1px solid #e0e0e0',
  },
  actionsBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    backgroundColor: '#007bff',
    color: 'white',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
  },
  selectionPanel: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '35px',
    boxShadow: '0 8px 24px rgba(30, 58, 138, 0.12)',
    border: '1px solid rgba(14, 165, 233, 0.1)',
  },
  selectionFlow: {
    marginTop: '20px',
  },
  selectionStep: {
    marginBottom: '25px',
  },
  stepLabel: {
    display: 'block',
    marginBottom: '10px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#1e3a8a',
  },
  select: {
    width: '100%',
    maxWidth: '500px',
    padding: '12px 16px',
    fontSize: '14px',
    border: '2px solid #0ea5e9',
    borderRadius: '8px',
    backgroundColor: 'white',
    cursor: 'pointer',
    transition: 'all 0.3s',
    outline: 'none',
  },
  noProjects: {
    padding: '20px',
    textAlign: 'center',
    color: '#999',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  projectList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '15px',
    marginTop: '15px',
  },
  projectItem: {
    backgroundColor: 'white',
    border: '2px solid #e1e8ed',
    borderRadius: '10px',
    padding: '18px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    boxShadow: '0 2px 8px rgba(30, 58, 138, 0.08)',
  },
  projectItemName: {
    margin: '0 0 8px 0',
    fontSize: '16px',
    color: '#1e3a8a',
    fontWeight: '600',
  },
  projectItemCode: {
    margin: '0 0 10px 0',
    fontSize: '13px',
    color: '#64748b',
  },
  progressMini: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: '10px',
  },
  progressBarMini: {
    flex: 1,
    height: '6px',
    backgroundColor: '#e0e0e0',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFillMini: {
    height: '100%',
    background: 'linear-gradient(90deg, #1e3a8a 0%, #0ea5e9 100%)',
    transition: 'width 0.3s',
    borderRadius: '3px',
  },
  progressTextMini: {
    fontSize: '12px',
    color: '#666',
    minWidth: '35px',
  },
  actionsBadgeSmall: {
    display: 'inline-block',
    marginTop: '10px',
    padding: '4px 12px',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 100%)',
    color: 'white',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600',
    boxShadow: '0 2px 6px rgba(30, 58, 138, 0.3)',
  },
};

export default PermitManagement;
