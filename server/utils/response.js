// Every successful response has the same shape: { success, message, data }
exports.sendSuccess = (res, statusCode, message, data = null) =>
  res.status(statusCode).json({ success: true, message, data });
