const express = require('express');
const metadataController = require('../controllers/metadataController');

const router = express.Router();

router.get('/', metadataController.getMetadata);

module.exports = router;
