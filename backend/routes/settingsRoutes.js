const express = require('express');
const router = express.Router();
const {
  getPublicHospitalInfo,
  getSettings,
  updateSettings,
  updateHospitalInfo,
  backupDatabase,
  getActivityLogs
} = require('../controllers/settingsController');

const { protect, authorize } = require('../middleware/auth');

// Protected for all authenticated users (for invoices/branding)
router.use(protect);
router.get('/public', getPublicHospitalInfo);

// Admin-only routes
router.use(authorize('Admin'));

router.get('/', getSettings);
router.put('/', updateSettings);
router.put('/hospital-info', updateHospitalInfo);
router.post('/backup', backupDatabase);
router.get('/activity-logs', getActivityLogs);

module.exports = router;
