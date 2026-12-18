const catalogueService = require('../services/catalogueService');

async function listServices(req, res, next) {
  try {
    const services = await catalogueService.listCatalogueServices();
    res.status(200).json({
      success: true,
      services,
    });
  } catch (error) {
    next(error);
  }
}

async function createService(req, res, next) {
  try {
    const service = await catalogueService.addCatalogueService(req.body || {});
    res.status(201).json({
      success: true,
      message: 'Maintenance service added successfully.',
      service,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listServices,
  createService,
};
