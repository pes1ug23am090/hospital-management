import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import { doctorsAPI, patientsAPI, visitsAPI } from '../services/api';

const NurseDashboard = () => {
  const [doctor, setDoctor] = useState(null);
  const [patients, setPatients] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Get assigned doctor (first doctor for now, in real app would get from nurse's assigned_doctor_id)
      const doctorsRes = await doctorsAPI.getAll();
      if (doctorsRes.data.length > 0) {
        setDoctor(doctorsRes.data[0]);
        // Get patients and visits for this doctor
        const patientsRes = await patientsAPI.getAll();
        setPatients(patientsRes.data);
        const visitsRes = await visitsAPI.getAll({ doctor_id: doctorsRes.data[0].id });
        setVisits(visitsRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h2 style={{ marginBottom: '1.5rem', color: '#000000' }}>Nurse Dashboard</h2>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
      ) : (
        <div>
          {doctor && (
            <div
              style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                marginBottom: '2rem',
              }}
            >
              <h3 style={{ marginBottom: '1rem' }}>Assigned Doctor</h3>
              <p style={{ margin: '0.5rem 0', fontSize: '1.1rem', fontWeight: '500' }}>
                {doctor.name}
              </p>
              <p style={{ margin: '0.5rem 0', color: '#000000' }}>
                Specialization: {doctor.specialization}
              </p>
            </div>
          )}

          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Patients ({patients.length})</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {patients.map((patient) => (
                <div
                  key={patient.id}
                  style={{
                    backgroundColor: 'white',
                    padding: '1rem',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  }}
                >
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{patient.name}</h4>
                  <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                    Age: {patient.age} | Gender: {patient.gender}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: '1rem' }}>Recent Visits ({visits.length})</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {visits.slice(0, 5).map((visit) => (
                <div
                  key={visit.id}
                  style={{
                    backgroundColor: 'white',
                    padding: '1rem',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  }}
                >
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>
                    {new Date(visit.visit_date).toLocaleDateString()}
                  </h4>
                  {visit.patient && (
                    <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                      Patient: {visit.patient.name}
                    </p>
                  )}
                  {visit.diagnosis && (
                    <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                      Diagnosis: {visit.diagnosis}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default NurseDashboard;

