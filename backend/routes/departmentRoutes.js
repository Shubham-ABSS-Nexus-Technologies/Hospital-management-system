const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentStats
} = require('../controllers/departmentController');

router.use(protect);

router.route('/')
  .get(getDepartments)
  .post(authorize('Admin'), createDepartment);

router.route('/stats/overview')
  .get(getDepartmentStats);

router.route('/:id')
  .get(getDepartment)
  .put(authorize('Admin'), updateDepartment)
  .delete(authorize('Admin'), deleteDepartment);

module.exports = router;
