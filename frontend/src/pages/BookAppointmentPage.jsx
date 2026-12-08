import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const { response, data } = await apiRequest('/api/v1/doctors');
        if (!response.ok) {
          throw new Error(data?.message || 'Failed to load doctors');
        }
        const list = Array.isArray(data) ? data : data?.doctors || [];
        if (active) {
          setDoctors(list);
          if (list.length > 0) {
            setDoctorId(list[0]._id || list[0].id);
          }
        }
      } catch (err) {
        if (active) {
          setDoctorsError(err.message || 'Unable to load doctors.');
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render (not stored in separate state)
  const selectedDoctor = doctors.find((doc) => (doc._id || doc.id) === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookedAppointmentNo('');

    if (!doctorId) {
      setBookingError('Please select a doctor.');
      return;
    }

    setSubmitting(true);
    try {
      const { response, data } = await apiRequest('/api/v1/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!response.ok) {
        setBookingError(data?.message || 'Could not book appointment.');
        return;
      }

      const apptNo =
        data?.appointment?.appointmentNo || data?.appointmentNo || 'Confirmed';
      setBookedAppointmentNo(apptNo);
    } catch {
      setBookingError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h1>Book an Appointment</h1>
        <p className="subtitle">Select your doctor, preferred slot, and visit type</p>

        {loadingDoctors && <div className="info-banner">Loading doctors...</div>}
        {doctorsError && <div className="error-banner">{doctorsError}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="doctor">Doctor</label>
            <select
              id="doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={loadingDoctors || doctors.length === 0}
            >
              {doctors.map((doc) => {
                const id = doc._id || doc.id;
                return (
                  <option key={id} value={id}>
                    {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                    {doc.isAvailable === false ? ' [Unavailable]' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot">Time Slot</label>
            <select
              id="timeSlot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visitType">Visit Type</label>
            <select
              id="visitType"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video (20% off)</option>
            </select>
          </div>

          <div className="fee-display">
            Payable fee: ₹{payableFee}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || loadingDoctors || doctors.length === 0}
          >
            {submitting ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>

        {bookingError && <div className="error-banner" style={{ marginTop: '1rem' }}>{bookingError}</div>}
        {bookedAppointmentNo && (
          <div className="success-banner">
            Appointment booked! Your appointment number is{' '}
            <strong>{bookedAppointmentNo}</strong>.
          </div>
        )}
      </div>
    </div>
  );
}

export default BookAppointmentPage;
