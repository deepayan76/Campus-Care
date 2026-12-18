const { checkConnection } = require('../config/db');

async function getHealth(req, res) {
  try {
    const dbInfo = await checkConnection();
    res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      timestamp: dbInfo.current_time,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'error',
      database: 'disconnected',
      message: error.message,
    });
  }
}

module.exports = {
  getHealth,
};
