import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const [activeLogin, setActiveLogin] = useState(null); // 'admin' or 'doctor'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, authLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(username, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }
  };

  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f5f7fa',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem',
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          padding: '3rem',
          width: '100%',
          maxWidth: '500px',
        }}
      >
        <h1
          style={{
            textAlign: 'center',
            marginBottom: '0.5rem',
            color: '#000000',
            fontSize: '2rem',
          }}
        >
          🏥 Hospital Management System
        </h1>
        <p style={{ textAlign: 'center', color: '#7f8c8d', marginBottom: '2rem' }}>
          Select your role to continue
        </p>

        {!activeLogin ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button
              onClick={() => setActiveLogin('admin')}
              style={{
                padding: '1.5rem',
                backgroundColor: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1.1rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 2px 8px rgba(52, 152, 219, 0.3)',
              }}
              onMouseOver={(e) => (e.target.style.backgroundColor = '#2980b9')}
              onMouseOut={(e) => (e.target.style.backgroundColor = '#3498db')}
            >
              👨‍💼 Admin Login
              <div style={{ fontSize: '0.9rem', fontWeight: '400', marginTop: '0.5rem' }}>
                Manage patients, doctors, nurses & payments
              </div>
            </button>

            <button
              onClick={() => setActiveLogin('doctor')}
              style={{
                padding: '1.5rem',
                backgroundColor: '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1.1rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 2px 8px rgba(39, 174, 96, 0.3)',
              }}
              onMouseOver={(e) => (e.target.style.backgroundColor = '#229954')}
              onMouseOut={(e) => (e.target.style.backgroundColor = '#27ae60')}
            >
              👨‍⚕️ Doctor Login
              <div style={{ fontSize: '0.9rem', fontWeight: '400', marginTop: '0.5rem' }}>
                Add patients, create visits & write prescriptions
              </div>
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>
                {activeLogin === 'admin' ? '👨‍💼 Admin Login' : '👨‍⚕️ Doctor Login'}
              </h2>
              <button
                onClick={() => {
                  setActiveLogin(null);
                  setUsername('');
                  setPassword('');
                  setError('');
                }}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Back
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    color: '#000000',
                    fontWeight: '500',
                  }}
                >
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                  }}
                  placeholder={activeLogin === 'admin' ? 'admin' : 'doctor'}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    color: '#000000',
                    fontWeight: '500',
                  }}
                >
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                  }}
                  placeholder="Enter password"
                />
              </div>
              {error && (
                <div
                  style={{
                    backgroundColor: '#fee',
                    color: '#c33',
                    padding: '0.75rem',
                    borderRadius: '4px',
                    marginBottom: '1rem',
                    fontSize: '0.9rem',
                  }}
                >
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: activeLogin === 'admin' ? '#3498db' : '#27ae60',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  fontWeight: '500',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                }}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: '#ecf0f1', borderRadius: '4px', fontSize: '0.85rem', color: '#555' }}>
              <strong>Demo Credentials:</strong>
              <br />
              {activeLogin === 'admin' ? (
                <>
                  Username: <code>admin</code>
                  <br />
                  Password: <code>admin123</code>
                </>
              ) : (
                <>
                  Username: <code>doctor</code>
                  <br />
                  Password: <code>doctor123</code>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Landing;

