import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import { visitsAPI, treatmentsAPI, medicationsAPI } from '../services/api';
import PrescriptionForm from '../components/doctor/PrescriptionForm';
import PrescriptionCard from '../components/doctor/PrescriptionCard';
import VisitForm from '../components/doctor/VisitForm';
import CompletePatientForm from '../components/doctor/CompletePatientForm';
import TreatmentManager from '../components/treatments/TreatmentManager';

const DoctorDashboard = () => {
  const [activeTab, setActiveTab] = useState('visits');
  const [visits, setVisits] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [showCompletePatientForm, setShowCompletePatientForm] = useState(false);
  const [selectedVisitId, setSelectedVisitId] = useState(null);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    if (activeTab === 'treatment-catalog') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      switch (activeTab) {
        case 'visits': {
          const visitsRes = await visitsAPI.getAll();
          setVisits(visitsRes.data);
          break;
        }
        case 'prescriptions': {
          const treatmentsRes = await treatmentsAPI.getAll();
          setTreatments(treatmentsRes.data);
          break;
        }
        default:
          break;
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePrescription = (visitId) => {
    setSelectedVisitId(visitId);
    setShowPrescriptionForm(true);
  };

  const handlePrescriptionSuccess = () => {
    setShowPrescriptionForm(false);
    setSelectedVisitId(null);
    loadData();
  };

  const handleCreateVisit = () => {
    setSelectedVisit(null);
    setShowVisitForm(true);
  };

  const handleVisitSuccess = () => {
    setShowVisitForm(false);
    setSelectedVisit(null);
    loadData();
  };

  const handleCompletePatientSuccess = () => {
    setShowCompletePatientForm(false);
    loadData();
  };

  const tabs = [
    { id: 'add-patient', label: 'Add Patient' },
    { id: 'visits', label: 'My Visits' },
    { id: 'treatment-catalog', label: 'Treatment Catalog' },
    { id: 'prescriptions', label: 'Prescriptions' },
  ];

  return (
    <Layout>
      <h2 style={{ marginBottom: '1.5rem', color: '#000000' }}>Doctor Dashboard</h2>
      
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid #ddd' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.75rem 1.5rem',
              border: 'none',
              backgroundColor: activeTab === tab.id ? '#3498db' : 'transparent',
              color: activeTab === tab.id ? 'white' : '#000000',
              cursor: 'pointer',
              borderBottom: activeTab === tab.id ? '3px solid #2980b9' : '3px solid transparent',
              fontWeight: activeTab === tab.id ? '600' : '400',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {showCompletePatientForm ? (
        <CompletePatientForm
          onSuccess={handleCompletePatientSuccess}
          onCancel={() => setShowCompletePatientForm(false)}
        />
      ) : showVisitForm ? (
        <VisitForm
          visit={selectedVisit}
          onSuccess={handleVisitSuccess}
          onCancel={() => {
            setShowVisitForm(false);
            setSelectedVisit(null);
          }}
        />
      ) : showPrescriptionForm ? (
        <PrescriptionForm
          visitId={selectedVisitId}
          onSuccess={handlePrescriptionSuccess}
          onCancel={() => {
            setShowPrescriptionForm(false);
            setSelectedVisitId(null);
          }}
        />
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
      ) : (
        <div>
          {activeTab === 'add-patient' && (
            <div>
              <CompletePatientForm
                onSuccess={handleCompletePatientSuccess}
                onCancel={() => setShowCompletePatientForm(false)}
              />
            </div>
          )}

          {activeTab === 'visits' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#000000' }}>Visits ({visits.length})</h3>
                <button
                  onClick={handleCreateVisit}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#27ae60',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  + Create Visit
                </button>
              </div>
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#000000' }}>
                          Visit on {new Date(visit.visit_date).toLocaleDateString()}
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
                        {visit.symptoms && (
                          <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                            Symptoms: {visit.symptoms}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleCreatePrescription(visit.id)}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#27ae60',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          whiteSpace: 'nowrap',
                          marginLeft: '1rem'
                        }}
                      >
                        Write Prescription
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'treatment-catalog' && (
            <TreatmentManager />
          )}

          {activeTab === 'prescriptions' && (
            <div>
              <h3 style={{ marginBottom: '1rem', color: '#000000' }}>Prescriptions ({treatments.length})</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {treatments.map((treatment) => (
                  <PrescriptionCard key={treatment.id} treatment={treatment} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default DoctorDashboard;

