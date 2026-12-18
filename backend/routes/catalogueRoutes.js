const express = require('express');
const catalogueController = require('../controllers/catalogueController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/', catalogueController.listServices);
router.post('/', requireAuth, requireRole(ROLES.DEPT_ADMIN), catalogueController.createService);

module.exports = router;
