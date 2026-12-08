import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

const INITIAL_APPOINTMENTS = [
  {
    appointmentNo: 'MS-1001',
    doctorName: 'Dr. Aisha Mehta',
    date: '2026-12-09',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    appointmentNo: 'MS-1002',
    doctorName: 'Dr. Rohan Patel',
    date: '2026-12-08',
    timeSlot: '10:30',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 700,
  },
  {
    appointmentNo: 'MS-1003',
    doctorName: 'Dr. Priya Nair',
    date: '2026-12-07',
    timeSlot: '11:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 400,
  },
];

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((appt) =>
        appt.appointmentNo === appointmentNo
          ? { ...appt, status: 'cancelled' }
          : appt
      )
    );
  };

  return (
    <div className="page-container">
      <h1>My Appointments</h1>
      <p className="subtitle">View and manage your scheduled clinic visits</p>

      <div className="appointments-grid">
        {appointments.map((appt) => (
          <AppointmentCard
            key={appt.appointmentNo}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorName}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}

export default MyAppointmentsPage;
