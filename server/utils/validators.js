const { CATEGORIES, UNITS } = require('./constants');

const isValidDate = (d) => d instanceof Date && !Number.isNaN(d.getTime());
const PHONE_RE = /^[+\d][\d\s()-]{6,18}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validates + cleans the body of create/update donation. Returns { errors, values }.
exports.validateDonationInput = (body = {}) => {
  const errors = {};
  const str = (v) => (typeof v === 'string' ? v.trim() : '');

  const foodName = str(body.foodName);
  if (foodName.length < 2 || foodName.length > 100) errors.foodName = 'Food name must be 2-100 characters';

  const category = str(body.category);
  if (!CATEGORIES.includes(category)) errors.category = `Category must be one of: ${CATEGORIES.join(', ')}`;

  const quantity = Number(body.quantity);
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 100000)
    errors.quantity = 'Quantity must be a positive whole number (max 100000)';

  const unit = str(body.unit);
  if (!UNITS.includes(unit)) errors.unit = `Unit must be one of: ${UNITS.join(', ')}`;

  const preparedAt = new Date(body.preparedAt);
  if (!body.preparedAt || !isValidDate(preparedAt)) errors.preparedAt = 'Preparation time is required and must be a valid date';

  const bestBefore = new Date(body.bestBefore);
  if (!body.bestBefore || !isValidDate(bestBefore)) errors.bestBefore = 'Best-before time is required and must be a valid date';

  if (!errors.preparedAt && !errors.bestBefore) {
    if (bestBefore <= preparedAt) errors.bestBefore = 'Best-before time must be after the preparation time';
    else if (bestBefore <= new Date()) errors.bestBefore = 'Best-before time must be in the future (expired food cannot be donated)';
  }

  const pickupAddress = str(body.pickupAddress);
  if (pickupAddress.length < 5 || pickupAddress.length > 250) errors.pickupAddress = 'Pickup address must be 5-250 characters';

  const donorContact = str(body.donorContact);
  if (!PHONE_RE.test(donorContact) && !EMAIL_RE.test(donorContact))
    errors.donorContact = 'Enter a valid phone number or email address';

  const description = str(body.description);
  if (description.length > 500) errors.description = 'Description can be at most 500 characters';

  return {
    errors,
    values: { foodName, category, totalQuantity: quantity, unit, preparedAt, bestBefore, pickupAddress, donorContact, description },
  };
};

exports.validateRequestInput = (body = {}) => {
  const errors = {};
  const requestedQuantity = Number(body.requestedQuantity);
  if (!Number.isInteger(requestedQuantity) || requestedQuantity <= 0)
    errors.requestedQuantity = 'Requested quantity must be a positive whole number';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (message.length > 300) errors.message = 'Message can be at most 300 characters';
  return { errors, values: { requestedQuantity, message } };
};
