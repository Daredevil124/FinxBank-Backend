const express = require('express');
const { getSummary } = require('../controllers/dashboardController');
const auth = require('../middlewares/auth');
const roleGuard = require('../middlewares/roleGuard');

const router = express.Router();

// Apply auth middleware to all routes in this router
router.use(auth);

// Dashboard summary route (Accessible by all roles, data scoping handled in controller)
router.get('/summary', roleGuard(['Viewer', 'Analyst', 'Admin']), getSummary);

module.exports = router;
