const AppError = require('../utils/AppError');

// Rejects malformed MongoDB ObjectIds with a clean 400 instead of a crash
module.exports = (param = 'id') => (req, res, next) =>
  /^[a-f\d]{24}$/i.test(req.params[param]) ? next() : next(new AppError('Invalid ID format', 400));
