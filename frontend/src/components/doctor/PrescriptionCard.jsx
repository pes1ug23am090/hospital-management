import { useState, useEffect } from 'react';
import { medicationsAPI } from '../../services/api';

const PrescriptionCard = ({ treatment }) => {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMedications();
  }, [treatment.id]);

  const loadMedications = async () => {
    try {
      const res = await medicationsAPI.getAll({ treatment_id: treatment.id });
      setMedications(res.data);
    } catch (err) {
      console.error('Error loading medications:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'white',
        padding: '1.5rem',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
        <div>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#2c3e50' }}>{treatment.treatment_name}</h4>
          <span style={{
            padding: '0.25rem 0.75rem',
            backgroundColor: treatment.status === 'completed' ? '#27ae60' : treatment.status === 'ongoing' ? '#f39c12' : '#3498db',
            color: 'white',
            borderRadius: '12px',
            fontSize: '0.85rem',
            fontWeight: '500'
          }}>
            {treatment.status}
          </span>
        </div>
      </div>
      
      {treatment.description && (
        <p style={{ margin: '0.5rem 0', color: '#666' }}>
          {treatment.description}
        </p>
      )}

      {loading ? (
        <p style={{ color: '#999', fontStyle: 'italic' }}>Loading medications...</p>
      ) : medications.length > 0 ? (
        <div style={{ marginTop: '1rem' }}>
          <h5 style={{ margin: '0 0 0.75rem 0', color: '#34495e' }}>Medications:</h5>
          {medications.map((med) => (
            <div
              key={med.id}
              style={{
                backgroundColor: '#f8f9fa',
                padding: '0.75rem',
                borderRadius: '4px',
                marginBottom: '0.5rem',
                borderLeft: '3px solid #3498db'
              }}
            >
              <strong style={{ color: '#2c3e50' }}>{med.medication_name}</strong>
              <div style={{ marginTop: '0.25rem', fontSize: '0.9rem', color: '#666' }}>
                {med.dosage && <span>Dosage: {med.dosage}</span>}
                {med.frequency && <span style={{ marginLeft: '1rem' }}>Frequency: {med.frequency}</span>}
                {med.duration && <span style={{ marginLeft: '1rem' }}>Duration: {med.duration}</span>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: '#999', fontStyle: 'italic', marginTop: '1rem' }}>No medications prescribed</p>
      )}
    </div>
  );
};

export default PrescriptionCard;

