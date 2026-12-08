function DoctorPanel() {
  return (
    <div className="page-container">
      <div className="card">
        <h1>Doctor Panel</h1>
        <p className="subtitle">
          Manage patient check-ins, consultations, and appointment status updates.
        </p>
        <div className="info-banner">
          Appointment status workflow: booked → checked-in → in-consultation → completed
        </div>
      </div>
    </div>
  );
}

export default DoctorPanel;
