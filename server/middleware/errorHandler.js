const AppError = require('../utils/AppError');

exports.notFound = (req, res, next) => next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));

// One place that turns every error into a consistent JSON response
exports.errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let errors = err.errors;

  if (err.name === 'ValidationError') {
    status = 400;
    errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    message = 'Validation failed';
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = 'You already have an active request for this donation';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON in request body';
  } else if (err.name === 'MongooseServerSelectionError' || /buffering timed out/i.test(err.message || '')) {
    status = 503;
    message = 'Database is unavailable right now. Please try again shortly.';
  }

  if (status >= 500) console.error('✖', err);
  res.status(status).json({ success: false, message: status >= 500 && !err.isOperational && status !== 503 ? 'Internal server error' : message, errors });
};
