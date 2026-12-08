const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

function normalizeUtcMidnight(dateValue) {
  const d = new Date(dateValue);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

// POST /api/v1/appointments
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot } = req.body;
      const visitType = req.body.visitType || 'in-person';

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Doctor does not exist or is currently unavailable',
        });
      }

      const normalizedDate = normalizeUtcMidnight(date);

      const clash = await Appointment.findOne({
        doctorId,
        date: normalizedDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (clash) {
        return res.status(409).json({
          success: false,
          message: 'This doctor and time slot is already booked',
        });
      }

      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointmentNo = `MS-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId,
        date: normalizedDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      return res.status(201).json({
        success: true,
        appointment,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/appointments/my
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointment',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked appointments can be cancelled',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/status
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found',
        });
      }

      const currentIndex = STATUS_FLOW.indexOf(appointment.status);
      if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
        return res.status(400).json({
          success: false,
          message: `Cannot advance appointment from status '${appointment.status}'`,
        });
      }

      const nextStatus = STATUS_FLOW[currentIndex + 1];
      if (req.body?.status && req.body.status !== nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition. Next allowed status is '${nextStatus}'`,
        });
      }

      appointment.status = nextStatus;
      await appointment.save();

      return res.status(200).json({
        success: true,
        appointment,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
