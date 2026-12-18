const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const metadataRoutes = require('./metadataRoutes');
const catalogueRoutes = require('./catalogueRoutes');
const requestRoutes = require('./requestRoutes');
const adminRoutes = require('./adminRoutes');
const teamRoutes = require('./teamRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/metadata', metadataRoutes);
router.use('/catalogue', catalogueRoutes);
router.use('/requests', requestRoutes);
router.use('/admin', adminRoutes);
router.use('/team', teamRoutes);

module.exports = router;
