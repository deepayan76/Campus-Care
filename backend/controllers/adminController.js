const adminService = require('../services/adminService');

async function listRequests(req, res, next) {
  try {
    const data = await adminService.getAdminRequestsAndStats(req.query || {});
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function classifyAndAssign(req, res, next) {
  try {
    const request = await adminService.classifyAndAssignRequest(
      req.params.id,
      req.body || {},
      req.user
    );
    res.status(200).json({
      success: true,
      message: `Request ${request.request_code} updated successfully.`,
      data: { request },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listRequests,
  classifyAndAssign,
};
