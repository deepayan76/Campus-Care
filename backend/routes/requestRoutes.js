const express = require('express');
const requestController = require('../controllers/requestController');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', optionalAuth, requestController.createRequest);
router.get('/track/:requestCode', requestController.trackRequest);
router.get('/my', requireAuth, requestController.getMyRequests);

module.exports = router;
