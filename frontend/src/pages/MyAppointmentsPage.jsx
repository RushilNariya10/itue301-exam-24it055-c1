import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function fetchAppointments() {
      setLoading(true);
      setError('');

      try {
        const { response, data } = await apiRequest('/api/v1/appointments/my', {
          token,
        });

        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!response.ok) {
          throw new Error(data?.message || 'Failed to load appointments');
        }

        const list = Array.isArray(data) ? data : data?.appointments || [];
        if (active) {
          setAppointments(list);
        }
      } catch {
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setCancelError('');
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    const id = target._id || target.id;
    try {
      const { response, data } = await apiRequest(
        `/api/v1/appointments/${id}/cancel`,
        {
          method: 'PATCH',
          token,
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!response.ok) {
        setCancelError(data?.message || 'Unable to cancel appointment.');
        return;
      }

      const updated = data?.appointment || data;
      setAppointments((prev) =>
        prev.map((appt) => {
          const apptId = appt._id || appt.id;
          if (apptId !== id) return appt;
          return {
            ...appt,
            ...updated,
            doctorId: updated?.doctorId?.name ? updated.doctorId : appt.doctorId,
          };
        })
      );
    } catch {
      setCancelError('Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <div className="page-container">
      <h1>My Appointments</h1>
      <p className="subtitle">View and manage your scheduled clinic visits</p>

      <div className="filters-bar card">
        <div className="form-group">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="visitTypeFilter">Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="info-banner">Loading your appointments...</div>}
      {error && <div className="error-banner">{error}</div>}
      {cancelError && <div className="error-banner">{cancelError}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="info-banner">No appointments match the selected filters.</div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
