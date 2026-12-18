const express = require('express');
const teamController = require('../controllers/teamController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.TEAM_MEMBER));

router.get('/requests', teamController.listAssignedRequests);
router.post('/requests/:id/updates', teamController.addProgressUpdate);

module.exports = router;
