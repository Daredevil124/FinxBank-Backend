const express = require('express');
const {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord
} = require('../controllers/financialRecordController');
const auth = require('../middlewares/auth');
const roleGuard = require('../middlewares/roleGuard');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

// Viewers, Analysts, and Admins can read records
router.get('/', roleGuard(['Viewer', 'Analyst', 'Admin']), getRecords);
router.get('/:id', roleGuard(['Viewer', 'Analyst', 'Admin']), getRecord);

// Only Analysts and Admins can create, update, or delete records
router.post('/', roleGuard(['Analyst', 'Admin']), createRecord);
router.put('/:id', roleGuard(['Analyst', 'Admin']), updateRecord);
router.delete('/:id', roleGuard(['Analyst', 'Admin']), deleteRecord);

module.exports = router;
