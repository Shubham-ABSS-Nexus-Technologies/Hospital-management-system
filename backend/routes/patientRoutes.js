const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  searchPatients
} = require('../controllers/patientController');

router.use(protect);

router.route('/')
  .get(getPatients)
  .post(authorize('Admin', 'Receptionist', 'Doctor', 'Nurse'), createPatient);

router.route('/search/:keyword')
  .get(searchPatients);

router.route('/:id')
  .get(getPatient)
  .put(authorize('Admin', 'Receptionist', 'Doctor', 'Nurse'), updatePatient)
  .delete(authorize('Admin'), deletePatient);

module.exports = router;
