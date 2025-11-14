import { useEffect, useMemo, useState } from 'react';
import { treatmentsAPI, patientsAPI, visitsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const statusOptions = [
  { value: 'prescribed', label: 'Prescribed' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const cardStyle = {
  backgroundColor: 'white',
  padding: '1.25rem',
  borderRadius: '8px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
  border: '1px solid #eaeaea',
};

const TreatmentManager = () => {
  const { user } = useAuth();
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [patients, setPatients] = useState([]);
  const [visits, setVisits] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [formData, setFormData] = useState({
    visit_id: '',
    treatment_name: '',
    description: '',
    status: 'prescribed',
  });
  const [submitting, setSubmitting] = useState(false);
  const isAdmin = useMemo(() => user?.role === 'admin', [user]);

  const loadTreatments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await treatmentsAPI.getAll();
      setTreatments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load treatments');
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    try {
      const res = await patientsAPI.getAll();
      setPatients(res.data || []);
    } catch (err) {
      console.error('Failed to load patients', err);
    }
  };

  const loadVisits = async (patientId = null) => {
    try {
      const params = patientId ? { patient_id: patientId } : undefined;
      const res = await visitsAPI.getAll(params);
      setVisits(res.data || []);
    } catch (err) {
      console.error('Failed to load visits', err);
    }
  };

  useEffect(() => {
    loadTreatments();
  }, []);

  useEffect(() => {
    if (showForm) {
      if (isAdmin) {
        loadPatients();
      } else {
        loadVisits();
      }
    }
  }, [showForm, isAdmin]);

  useEffect(() => {
    if (showForm && isAdmin && selectedPatientId) {
      loadVisits(selectedPatientId);
    }
  }, [selectedPatientId, showForm, isAdmin]);

  const resetForm = () => {
    setFormData({
      visit_id: '',
      treatment_name: '',
      description: '',
      status: 'prescribed',
    });
    setSelectedPatientId('');
    setVisits([]);
    setError('');
  };

  const handleOpenForm = () => {
    resetForm();
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.visit_id || !formData.treatment_name) {
      setError('Visit and treatment name are required');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await treatmentsAPI.create({
        visit_id: parseInt(formData.visit_id, 10),
        treatment_name: formData.treatment_name,
        description: formData.description || null,
        status: formData.status,
      });
      handleCloseForm();
      await loadTreatments();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create treatment');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusBadge = (status) => {
    const colors = {
      prescribed: '#2980b9',
      ongoing: '#f39c12',
      completed: '#27ae60',
      cancelled: '#c0392b',
    };
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '0.25rem 0.75rem',
          borderRadius: '999px',
          backgroundColor: `${colors[status] || '#7f8c8d'}20`,
          color: colors[status] || '#7f8c8d',
          fontSize: '0.85rem',
          fontWeight: 500,
        }}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ margin: 0, color: '#000000' }}>Treatment Catalog</h3>
          <p style={{ margin: '0.25rem 0', color: '#000000' }}>
            View all treatments across the hospital and add new ones.
          </p>
        </div>
        <button
          onClick={handleOpenForm}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          + Add Treatment
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading treatments...</div>
      ) : treatments.length === 0 ? (
        <div style={{ ...cardStyle, textAlign: 'center', color: '#000000' }}>
          No treatments recorded yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {treatments.map((treatment) => {
            const visit = treatment.visit || {};
            const patient = visit.patient || {};
            const doctor = visit.doctor || {};
            return (
              <div key={treatment.id} style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#000000' }}>
                      {treatment.treatment_name}
                    </h4>
                    <div style={{ color: '#000000', fontSize: '0.95rem' }}>
                      <p style={{ margin: '0.25rem 0' }}>
                        <strong>Patient:</strong> {patient.name || 'N/A'}
                      </p>
                      <p style={{ margin: '0.25rem 0' }}>
                        <strong>Doctor:</strong> {doctor.name || 'N/A'}
                      </p>
                      <p style={{ margin: '0.25rem 0' }}>
                        <strong>Visit Date:</strong>{' '}
                        {visit.visit_date ? new Date(visit.visit_date).toLocaleString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                  {renderStatusBadge(treatment.status)}
                </div>
                {treatment.description && (
                  <p style={{ marginTop: '0.75rem', color: '#000000' }}>
                    {treatment.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.45)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '1rem',
            zIndex: 1000,
          }}
        >
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', width: '100%', maxWidth: '550px' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#000000' }}>Add New Treatment</h3>
            <form onSubmit={handleSubmit}>
              {isAdmin && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#000000' }}>
                    Patient *
                  </label>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => {
                      setSelectedPatientId(e.target.value);
                      setFormData((prev) => ({ ...prev, visit_id: '' }));
                    }}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: 'white',
                      color: '#000000',
                    }}
                  >
                    <option value="">Select a patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name} (#{patient.id})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#000000' }}>
                  Visit *
                </label>
                <select
                  value={formData.visit_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, visit_id: e.target.value }))}
                  required
                  disabled={visits.length === 0}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    color: '#000000',
                  }}
                >
                  <option value="">{visits.length ? 'Select a visit' : 'No visits available'}</option>
                  {visits.map((visit) => (
                    <option key={visit.id} value={visit.id}>
                      {new Date(visit.visit_date).toLocaleString()} - {visit.patient?.name || `Visit #${visit.id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#000000' }}>
                  Treatment Name *
                </label>
                <input
                  type="text"
                  value={formData.treatment_name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, treatment_name: e.target.value }))}
                  required
                  placeholder="e.g., Cardiac Rehabilitation"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    color: '#000000',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#000000' }}>
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Optional details about this treatment"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    minHeight: '90px',
                    backgroundColor: 'white',
                    color: '#000000',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#000000' }}>
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    color: '#000000',
                  }}
                >
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <div style={{ backgroundColor: '#fdecea', color: '#c0392b', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#7f8c8d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#27ae60',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {submitting ? 'Saving...' : 'Save Treatment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TreatmentManager;


