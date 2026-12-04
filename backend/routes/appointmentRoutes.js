const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  getAppointmentsByDate,
  getAppointmentsByStatus
} = require('../controllers/appointmentController');

router.use(protect);

router.route('/')
  .get(getAppointments)
  .post(authorize('Admin', 'Receptionist', 'Doctor', 'Patient'), createAppointment);

router.route('/date/:date')
  .get(getAppointmentsByDate);

router.route('/status/:status')
  .get(getAppointmentsByStatus);

router.route('/:id')
  .get(getAppointment)
  .put(authorize('Admin', 'Receptionist', 'Doctor', 'Patient'), updateAppointment)
  .delete(authorize('Admin', 'Receptionist'), deleteAppointment);

module.exports = router;
