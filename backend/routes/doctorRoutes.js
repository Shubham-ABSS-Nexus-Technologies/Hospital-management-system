const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  searchDoctors,
  getDoctorsByDepartment,
  getDoctorProfile
} = require('../controllers/doctorController');

router.use(protect);

router.route('/')
  .get(getDoctors)
  .post(authorize('Admin'), createDoctor);

router.route('/profile')
  .get(authorize('Doctor'), getDoctorProfile);

router.route('/search/:keyword')
  .get(searchDoctors);

router.route('/department/:department')
  .get(getDoctorsByDepartment);

router.route('/:id')
  .get(getDoctor)
  .put(authorize('Admin'), updateDoctor)
  .delete(authorize('Admin'), deleteDoctor);

module.exports = router;
