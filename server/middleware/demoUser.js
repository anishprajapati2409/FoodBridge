const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');

/*
 * DEMO IDENTITY ONLY — this is NOT real authentication.
 * The React app sends three headers chosen on the "Choose role" screen.
 * Anyone can fake them. Real login (JWT) is listed under Future Scope in the README.
 */
exports.identify = (req, res, next) => {
  const id = (req.header('x-demo-user-id') || '').trim();
  let name = req.header('x-demo-user-name') || '';
  const role = (req.header('x-demo-role') || '').trim();
  try { name = decodeURIComponent(name).trim(); } catch { name = ''; }

  if (!id || !name || !ROLES.includes(role)) {
    return next(new AppError('Demo identity missing. Choose a role first.', 401));
  }
  req.user = { id: id.slice(0, 60), name: name.slice(0, 60), role };
  next();
};

exports.requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : next(new AppError(`Only ${roles.join(' / ')} can do this`, 403));
