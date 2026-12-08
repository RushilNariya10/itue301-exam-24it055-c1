import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { login, token, role: currentRole } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (isRegister) {
        const { response, data } = await apiRequest('/api/v1/auth/register', {
          method: 'POST',
          body: { name, email, password, phone },
        });

        if (!response.ok) {
          setError(data?.message || 'Registration failed. Please try again.');
          return;
        }

        if (data?.token) {
          const userRole = data.user?.role || data.role || 'patient';
          login({ user: data.user, token: data.token, role: userRole });
          navigate(userRole === 'doctor' ? '/doctor' : '/book');
          return;
        }

        setSuccessMessage('Registration successful. Please sign in.');
        setIsRegister(false);
        return;
      }

      const { response, data } = await apiRequest('/api/v1/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      if (!response.ok) {
        setError(data?.message || 'Invalid email or password.');
        return;
      }

      const userRole = data?.user?.role || data?.role || 'patient';
      login({
        user: data?.user || { email, role: userRole },
        token: data?.token,
        role: userRole,
      });

      navigate(userRole === 'doctor' ? '/doctor' : '/book');
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h1>{isRegister ? 'Patient Registration' : 'MediSlot Clinic Login'}</h1>
        <p className="subtitle">
          {isRegister
            ? 'Create a patient account to book clinic appointments'
            : 'Sign in to book or manage clinic appointments'}
        </p>

        {token && (
          <div className="info-banner">
            Currently logged in as <strong>{currentRole}</strong>.
          </div>
        )}

        {error && <div className="error-banner">{error}</div>}
        {successMessage && <div className="success-banner">{successMessage}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          {isRegister && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone (10 digits)</label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  pattern="[0-9]{10}"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@medislot.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <button
            type="button"
            className="btn-link"
            onClick={() => {
              setIsRegister((prev) => !prev);
              setError('');
              setSuccessMessage('');
            }}
          >
            {isRegister
              ? 'Already have an account? Sign In'
              : 'New patient? Register here'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
