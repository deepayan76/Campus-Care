const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.DEPT_ADMIN));

router.get('/requests', adminController.listRequests);
router.patch('/requests/:id/classify-assign', adminController.classifyAndAssign);

module.exports = router;
