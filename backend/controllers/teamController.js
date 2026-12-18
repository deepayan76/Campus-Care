const teamService = require('../services/teamService');

async function listAssignedRequests(req, res, next) {
  try {
    const data = await teamService.getTeamRequests(req.user, req.query || {});
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function addProgressUpdate(req, res, next) {
  try {
    const request = await teamService.addTeamProgressUpdate(
      req.params.id,
      req.body || {},
      req.user
    );
    res.status(200).json({
      success: true,
      message: `Progress update recorded for ${request.request_code}.`,
      data: { request },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listAssignedRequests,
  addProgressUpdate,
};
