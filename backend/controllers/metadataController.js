const metadataService = require('../services/metadataService');

async function getMetadata(req, res, next) {
  try {
    const data = await metadataService.getMetadata();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMetadata,
};
