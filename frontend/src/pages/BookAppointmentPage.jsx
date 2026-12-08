import { useState } from 'react';

const DOCTORS = [
  { id: 'doc-1', name: 'Dr. Aisha Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
  { id: 'doc-2', name: 'Dr. Rohan Patel', specialization: 'Orthopedics', consultationFee: 700, isAvailable: true },
  { id: 'doc-3', name: 'Dr. Priya Nair', specialization: 'Dermatology', consultationFee: 400, isAvailable: true },
];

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
  const [doctorId, setDoctorId] = useState(DOCTORS[0].id);
  const [date, setDate] = useState('2026-12-09');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [confirmation, setConfirmation] = useState('');

  // Derived during render (not stored in separate state)
  const selectedDoctor = DOCTORS.find((doc) => doc.id === doctorId) || DOCTORS[0];
  const payableFee =
    visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    setConfirmation(
      `Appointment requested with ${selectedDoctor.name} on ${date} at ${timeSlot} (${visitType}) — Payable fee: ₹${payableFee}`
    );
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h1>Book an Appointment</h1>
        <p className="subtitle">Select your doctor, preferred slot, and visit type</p>

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="doctor">Doctor</label>
            <select
              id="doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
            >
              {DOCTORS.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                </option>
              ))}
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

          <button type="submit" className="btn btn-primary">
            Book Appointment
          </button>
        </form>

        {confirmation && <div className="success-banner">{confirmation}</div>}
      </div>
    </div>
  );
}

export default BookAppointmentPage;
