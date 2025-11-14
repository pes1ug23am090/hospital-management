import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import { visitsAPI, treatmentsAPI, medicationsAPI, paymentsAPI } from '../services/api';

const PatientDashboard = () => {
  const [activeTab, setActiveTab] = useState('visits');
  const [visits, setVisits] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [medications, setMedications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'visits':
          const visitsRes = await visitsAPI.getAll();
          setVisits(visitsRes.data);
          break;
        case 'treatments':
          const treatmentsRes = await treatmentsAPI.getAll();
          setTreatments(treatmentsRes.data);
          break;
        case 'medications':
          const medicationsRes = await medicationsAPI.getAll();
          setMedications(medicationsRes.data);
          break;
        case 'payments':
          const paymentsRes = await paymentsAPI.getAll();
          setPayments(paymentsRes.data);
          break;
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'visits', label: 'My Visits' },
    { id: 'treatments', label: 'Treatments' },
    { id: 'medications', label: 'Medications' },
    { id: 'payments', label: 'Payments' },
  ];

  return (
    <Layout>
      <h2 style={{ marginBottom: '1.5rem', color: '#000000' }}>Patient Dashboard</h2>
      
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid #ddd' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.75rem 1.5rem',
              border: 'none',
              backgroundColor: activeTab === tab.id ? '#3498db' : 'transparent',
              color: activeTab === tab.id ? 'white' : '#555',
              cursor: 'pointer',
              borderBottom: activeTab === tab.id ? '3px solid #2980b9' : '3px solid transparent',
              fontWeight: activeTab === tab.id ? '600' : '400',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
      ) : (
        <div>
          {activeTab === 'visits' && (
            <div>
              <h3 style={{ marginBottom: '1rem' }}>My Visits ({visits.length})</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {visits.map((visit) => (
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
                      Visit on {new Date(visit.visit_date).toLocaleDateString()}
                    </h4>
                    {visit.doctor && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                        Doctor: {visit.doctor.name} ({visit.doctor.specialization})
                      </p>
                    )}
                    {visit.diagnosis && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                        Diagnosis: {visit.diagnosis}
                      </p>
                    )}
                    {visit.symptoms && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                        Symptoms: {visit.symptoms}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'treatments' && (
            <div>
              <h3 style={{ marginBottom: '1rem' }}>Treatments ({treatments.length})</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {treatments.map((treatment) => (
                  <div
                    key={treatment.id}
                    style={{
                      backgroundColor: 'white',
                      padding: '1rem',
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>{treatment.treatment_name}</h4>
                    <p style={{ margin: '0.25rem 0', color: '#666' }}>
                      Status: {treatment.status}
                    </p>
                    {treatment.description && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                        {treatment.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'medications' && (
            <div>
              <h3 style={{ marginBottom: '1rem' }}>Medications ({medications.length})</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {medications.map((medication) => (
                  <div
                    key={medication.id}
                    style={{
                      backgroundColor: 'white',
                      padding: '1rem',
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>{medication.medication_name}</h4>
                    {medication.dosage && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                        Dosage: {medication.dosage}
                      </p>
                    )}
                    {medication.frequency && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                        Frequency: {medication.frequency}
                      </p>
                    )}
                    {medication.duration && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                        Duration: {medication.duration}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div>
              <h3 style={{ marginBottom: '1rem' }}>Payments ({payments.length})</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {payments.map((payment) => (
                  <div
                    key={payment.id}
                    style={{
                      backgroundColor: 'white',
                      padding: '1rem',
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ margin: '0 0 0.5rem 0' }}>Payment #{payment.id}</h4>
                        <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                          Date: {new Date(payment.payment_date).toLocaleDateString()}
                        </p>
                        <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                          Status: {payment.status} | Method: {payment.payment_method}
                        </p>
                      </div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60' }}>
                        ${parseFloat(payment.amount).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default PatientDashboard;

