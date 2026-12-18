const requestService = require('../services/requestService');

async function createRequest(req, res, next) {
  try {
    const request = await requestService.createMaintenanceRequest(req.body || {}, req.user);
    res.status(201).json({
      success: true,
      message: `Maintenance request ${request.request_code} submitted successfully.`,
      data: { request },
    });
  } catch (error) {
    next(error);
  }
}

async function trackRequest(req, res, next) {
  try {
    const request = await requestService.trackRequestByCode(req.params.requestCode);
    res.status(200).json({
      success: true,
      data: { request },
    });
  } catch (error) {
    next(error);
  }
}

async function getMyRequests(req, res, next) {
  try {
    const requests = await requestService.getMyRequests(req.user.id, req.query || {});
    res.status(200).json({
      success: true,
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createRequest,
  trackRequest,
  getMyRequests,
};
