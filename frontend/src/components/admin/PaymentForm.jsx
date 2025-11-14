import { useState, useEffect } from 'react';
import { paymentsAPI, patientsAPI, visitsAPI } from '../../services/api';

const PaymentForm = ({ payment, onSuccess, onCancel }) => {
  const [patients, setPatients] = useState([]);
  const [visits, setVisits] = useState([]);
  const [patientId, setPatientId] = useState(payment?.patient_id || '');
  const [visitId, setVisitId] = useState(payment?.visit_id || '');
  const [amount, setAmount] = useState(payment?.amount || '');
  const [paymentMethod, setPaymentMethod] = useState(payment?.payment_method || 'cash');
  const [status, setStatus] = useState(payment?.status || 'pending');
  const [notes, setNotes] = useState(payment?.notes || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (patientId) {
      loadVisits(patientId);
    } else {
      setVisits([]);
    }
  }, [patientId]);

  const loadPatients = async () => {
    try {
      const res = await patientsAPI.getAll();
      setPatients(res.data);
    } catch (err) {
      console.error('Error loading patients:', err);
    }
  };

  const loadVisits = async (pid) => {
    try {
      const res = await visitsAPI.getAll({ patient_id: pid });
      setVisits(res.data);
    } catch (err) {
      console.error('Error loading visits:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = {
        patient_id: parseInt(patientId),
        visit_id: visitId ? parseInt(visitId) : null,
        amount: parseFloat(amount),
        payment_method: paymentMethod,
        status: status,
        payment_date: new Date().toISOString(),
        notes: notes
      };

      if (payment) {
        await paymentsAPI.update(payment.id, data);
      } else {
        await paymentsAPI.create(data);
      }

      onSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '2rem',
      borderRadius: '8px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      maxWidth: '600px',
      margin: '0 auto'
    }}>
      <h3 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>
        {payment ? 'Edit Payment' : 'Create Payment'}
      </h3>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Patient *
          </label>
          <select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
          >
            <option value="">Select Patient</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Visit (Optional)
          </label>
          <select
            value={visitId}
            onChange={(e) => setVisitId(e.target.value)}
            disabled={!patientId}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              boxSizing: 'border-box',
              opacity: patientId ? 1 : 0.6
            }}
          >
            <option value="">Select Visit (Optional)</option>
            {visits.map((v) => (
              <option key={v.id} value={v.id}>
                {new Date(v.visit_date).toLocaleDateString()} - {v.diagnosis || 'No diagnosis'}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Amount ($) *
          </label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
            placeholder="0.00"
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Payment Method *
          </label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="insurance">Insurance</option>
            <option value="online">Online</option>
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Status *
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
          >
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              minHeight: '80px',
              boxSizing: 'border-box'
            }}
            placeholder="Payment notes..."
          />
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fee',
            color: '#c33',
            padding: '0.75rem',
            borderRadius: '4px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#95a5a6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Saving...' : (payment ? 'Update Payment' : 'Create Payment')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm;

