import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import { patientsAPI, doctorsAPI, nursesAPI, paymentsAPI, visitsAPI } from '../services/api';
import PaymentForm from '../components/admin/PaymentForm';
import PatientForm from '../components/admin/PatientForm';
import DoctorForm from '../components/admin/DoctorForm';
import NurseForm from '../components/admin/NurseForm';
import TreatmentManager from '../components/treatments/TreatmentManager';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('patients');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [nurses, setNurses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentAggregates, setPaymentAggregates] = useState([]);
  const [aggregatesLoading, setAggregatesLoading] = useState(false);
  const [aggregatesError, setAggregatesError] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [showNurseForm, setShowNurseForm] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedNurse, setSelectedNurse] = useState(null);
  const [loading, setLoading] = useState(false);

  const formatAmount = (value) => {
    const num = typeof value === 'number' ? value : parseFloat(value);
    if (Number.isNaN(num)) {
      return value;
    }
    return `$${num.toFixed(2)}`;
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleCreatePayment = () => {
    setSelectedPayment(null);
    setShowPaymentForm(true);
  };

  const handleEditPayment = (payment) => {
    setSelectedPayment(payment);
    setShowPaymentForm(true);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentForm(false);
    setSelectedPayment(null);
    loadData();
  };

  const handlePatientSuccess = () => {
    setShowPatientForm(false);
    setSelectedPatient(null);
    loadData();
  };

  const handleDoctorSuccess = () => {
    setShowDoctorForm(false);
    setSelectedDoctor(null);
    loadData();
  };

  const handleNurseSuccess = () => {
    setShowNurseForm(false);
    setSelectedNurse(null);
    loadData();
  };

  const loadPaymentAggregates = async () => {
    setAggregatesLoading(true);
    setAggregatesError('');
    try {
      const res = await paymentsAPI.getAggregatedByVisit();
      setPaymentAggregates(res.data || []);
    } catch (error) {
      console.error('Error loading payment aggregates:', error);
      setAggregatesError(error.response?.data?.detail || 'Failed to load payment summary');
    } finally {
      setAggregatesLoading(false);
    }
  };

  const loadData = async () => {
    if (activeTab === 'treatments') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      switch (activeTab) {
        case 'patients': {
          const patientsRes = await patientsAPI.getAll();
          setPatients(patientsRes.data);
          break;
        }
        case 'doctors': {
          const doctorsRes = await doctorsAPI.getAll();
          setDoctors(doctorsRes.data);
          break;
        }
        case 'nurses': {
          const nursesRes = await nursesAPI.getAll();
          setNurses(nursesRes.data);
          break;
        }
        case 'payments': {
          const paymentsRes = await paymentsAPI.getAll();
          setPayments(paymentsRes.data);
          await loadPaymentAggregates();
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

  const tabs = [
    { id: 'patients', label: 'Patients' },
    { id: 'doctors', label: 'Doctors' },
    { id: 'nurses', label: 'Nurses' },
    { id: 'treatments', label: 'Treatments' },
    { id: 'payments', label: 'Payments' },
  ];

  return (
    <Layout>
      <h2 style={{ marginBottom: '1.5rem', color: '#000000' }}>Admin Dashboard</h2>
      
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

      {showPaymentForm ? (
        <PaymentForm
          payment={selectedPayment}
          onSuccess={handlePaymentSuccess}
          onCancel={() => {
            setShowPaymentForm(false);
            setSelectedPayment(null);
          }}
        />
      ) : showPatientForm ? (
        <PatientForm
          patient={selectedPatient}
          onSuccess={handlePatientSuccess}
          onCancel={() => {
            setShowPatientForm(false);
            setSelectedPatient(null);
          }}
        />
      ) : showDoctorForm ? (
        <DoctorForm
          doctor={selectedDoctor}
          onSuccess={handleDoctorSuccess}
          onCancel={() => {
            setShowDoctorForm(false);
            setSelectedDoctor(null);
          }}
        />
      ) : showNurseForm ? (
        <NurseForm
          nurse={selectedNurse}
          onSuccess={handleNurseSuccess}
          onCancel={() => {
            setShowNurseForm(false);
            setSelectedNurse(null);
          }}
        />
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
      ) : (
        <div>
          {activeTab === 'patients' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#000000' }}>Patients ({patients.length})</h3>
                <button
                  onClick={() => {
                    setSelectedPatient(null);
                    setShowPatientForm(true);
                  }}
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
                  + Add Patient
                </button>
              </div>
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
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#000000' }}>{patient.name}</h4>
                    <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                      Age: {patient.age} | Gender: {patient.gender}
                    </p>
                    {patient.phone && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>Phone: {patient.phone}</p>
                    )}
                    <button
                      onClick={() => {
                        setSelectedPatient(patient);
                        setShowPatientForm(true);
                      }}
                      style={{
                        marginTop: '0.5rem',
                        padding: '0.5rem 1rem',
                        backgroundColor: '#3498db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
                {patients.length === 0 && (
                  <div style={{
                    textAlign: 'center',
                    padding: '3rem',
                    color: '#999',
                    backgroundColor: 'white',
                    borderRadius: '8px'
                  }}>
                    No patients found. Add your first patient!
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'doctors' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#000000' }}>Doctors ({doctors.length})</h3>
                <button
                  onClick={() => {
                    setSelectedDoctor(null);
                    setShowDoctorForm(true);
                  }}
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
                  + Add Doctor
                </button>
              </div>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {doctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    style={{
                      backgroundColor: 'white',
                      padding: '1rem',
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#000000' }}>{doctor.name}</h4>
                    <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                      Specialization: {doctor.specialization}
                    </p>
                    {doctor.email && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>Email: {doctor.email}</p>
                    )}
                    <button
                      onClick={() => {
                        setSelectedDoctor(doctor);
                        setShowDoctorForm(true);
                      }}
                      style={{
                        marginTop: '0.5rem',
                        padding: '0.5rem 1rem',
                        backgroundColor: '#3498db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
                {doctors.length === 0 && (
                  <div style={{
                    textAlign: 'center',
                    padding: '3rem',
                    color: '#999',
                    backgroundColor: 'white',
                    borderRadius: '8px'
                  }}>
                    No doctors found. Add your first doctor!
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'nurses' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#000000' }}>Nurses ({nurses.length})</h3>
                <button
                  onClick={() => {
                    setSelectedNurse(null);
                    setShowNurseForm(true);
                  }}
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
                  + Add Nurse
                </button>
              </div>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {nurses.map((nurse) => (
                  <div
                    key={nurse.id}
                    style={{
                      backgroundColor: 'white',
                      padding: '1rem',
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#000000' }}>{nurse.name}</h4>
                    {nurse.email && (
                      <p style={{ margin: '0.25rem 0', color: '#000000' }}>Email: {nurse.email}</p>
                    )}
                    <button
                      onClick={() => {
                        setSelectedNurse(nurse);
                        setShowNurseForm(true);
                      }}
                      style={{
                        marginTop: '0.5rem',
                        padding: '0.5rem 1rem',
                        backgroundColor: '#3498db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
                {nurses.length === 0 && (
                  <div style={{
                    textAlign: 'center',
                    padding: '3rem',
                    color: '#999',
                    backgroundColor: 'white',
                    borderRadius: '8px'
                  }}>
                    No nurses found. Add your first nurse!
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'treatments' && (
            <div>
              <TreatmentManager />
            </div>
          )}

          {activeTab === 'payments' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#000000' }}>Payments ({payments.length})</h3>
                <button
                  onClick={handleCreatePayment}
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
                  + Create Payment
                </button>
              </div>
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
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#000000' }}>Payment #{payment.id}</h4>
                        {payment.patient && (
                          <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                            Patient: {payment.patient.name}
                          </p>
                        )}
                        <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                          Date: {new Date(payment.payment_date).toLocaleDateString()}
                        </p>
                        <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                          Amount: <strong style={{ color: '#27ae60', fontSize: '1.1rem' }}>${parseFloat(payment.amount).toFixed(2)}</strong>
                        </p>
                        <p style={{ margin: '0.25rem 0', color: '#000000' }}>
                          Status: <span style={{
                            padding: '0.25rem 0.5rem',
                            backgroundColor: payment.status === 'completed' ? '#27ae60' : payment.status === 'pending' ? '#f39c12' : '#e74c3c',
                            color: 'white',
                            borderRadius: '4px',
                            fontSize: '0.85rem'
                          }}>{payment.status}</span> | Method: {payment.payment_method}
                        </p>
                        {payment.notes && (
                          <p style={{ margin: '0.25rem 0', color: '#000000', fontStyle: 'italic' }}>
                            Notes: {payment.notes}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleEditPayment(payment)}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#3498db',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          marginLeft: '1rem'
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
                {payments.length === 0 && (
                  <div style={{
                    textAlign: 'center',
                    padding: '3rem',
                    color: '#999',
                    backgroundColor: 'white',
                    borderRadius: '8px'
                  }}>
                    No payments found. Create your first payment!
                  </div>
                )}
              </div>
              <div style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#000000' }}>Payment Summary by Visit</h3>
                {aggregatesLoading ? (
                  <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                    Loading summary...
                  </div>
                ) : aggregatesError ? (
                  <div style={{ backgroundColor: '#fdecea', color: '#c0392b', padding: '1rem', borderRadius: '8px' }}>
                    {aggregatesError}
                  </div>
                ) : paymentAggregates.length === 0 ? (
                  <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '8px', textAlign: 'center', color: '#000000' }}>
                    No aggregated payment data available yet.
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f0f4f7' }}>
                          <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid #e0e0e0', color: '#000000' }}>Visit</th>
                          <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid #e0e0e0', color: '#000000' }}>Patient</th>
                          <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid #e0e0e0', color: '#000000' }}>Visit Date</th>
                          <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid #e0e0e0', color: '#000000' }}>Total Amount</th>
                          <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid #e0e0e0', color: '#000000' }}>Payments</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentAggregates.map((row) => (
                          <tr key={`${row.patient_id}-${row.visit_id || 'none'}`} style={{ borderBottom: '1px solid #f0f0f0' }}>
                            <td style={{ padding: '0.75rem', color: '#000000' }}>
                              {row.visit_id ? `Visit #${row.visit_id}` : 'Unassigned Visit'}
                            </td>
                            <td style={{ padding: '0.75rem', color: '#000000' }}>{row.patient_name}</td>
                            <td style={{ padding: '0.75rem', color: '#000000' }}>
                              {row.visit_date ? new Date(row.visit_date).toLocaleDateString() : 'N/A'}
                            </td>
                            <td style={{ padding: '0.75rem', color: '#27ae60', fontWeight: 600 }}>
                              {formatAmount(row.total_amount)}
                            </td>
                            <td style={{ padding: '0.75rem', color: '#000000' }}>{row.payment_count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default AdminDashboard;

