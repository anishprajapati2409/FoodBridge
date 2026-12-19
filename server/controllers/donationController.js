const Donation = require('../models/Donation');
const Request = require('../models/Request');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { validateDonationInput } = require('../utils/validators');
const { CATEGORIES, DONATION_STATUS, ACTIVE_REQUEST_STATUS } = require('../utils/constants');
const { expireOldDonations } = require('../services/donationService');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Shared by "all donations" and "my donations"
const buildList = async (req, res, forcedFilter = {}) => {
  await expireOldDonations();
  const { search, category, status } = req.query;
  for (const v of [search, category, status]) {
    if (v !== undefined && typeof v !== 'string') throw new AppError('Invalid query parameter', 400);
  }
  const filter = { ...forcedFilter };

  if (category) {
    if (!CATEGORIES.includes(category)) throw new AppError('Invalid category filter', 400);
    filter.category = category;
  }
  if (status === 'open') {
    // "open" = can still be requested
    filter.status = { $in: ['Available', 'Requested'] };
    filter.availableQuantity = { $gt: 0 };
    filter.bestBefore = { $gt: new Date() };
  } else if (status) {
    if (!DONATION_STATUS.includes(status)) throw new AppError('Invalid status filter', 400);
    filter.status = status;
  }
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim().slice(0, 60)), 'i');
    filter.$or = [{ foodName: rx }, { pickupAddress: rx }, { description: rx }];
  }
  const donations = await Donation.find(filter).sort({ createdAt: -1 }).limit(100);
  return sendSuccess(res, 200, 'Donations fetched', donations);
};

exports.listDonations = asyncHandler((req, res) => buildList(req, res));
exports.listMyDonations = asyncHandler((req, res) => buildList(req, res, { donorId: req.user.id }));

exports.createDonation = asyncHandler(async (req, res) => {
  const { errors, values } = validateDonationInput(req.body);
  if (Object.keys(errors).length) throw new AppError('Validation failed', 400, errors);
  const donation = await Donation.create({
    ...values,
    availableQuantity: values.totalQuantity,
    donorId: req.user.id,
    donorName: req.user.name,
    status: 'Available',
  });
  sendSuccess(res, 201, 'Donation created', donation);
});

exports.getDonation = asyncHandler(async (req, res) => {
  await expireOldDonations();
  const donation = await Donation.findById(req.params.id);
  if (!donation) throw new AppError('Donation not found', 404);

  const isOwner = donation.donorId === req.user.id;
  let requests = [];
  let myRequest = null;
  if (isOwner || req.user.role === 'admin') {
    requests = await Request.find({ donation: donation._id }).sort({ createdAt: -1 });
  } else {
    myRequest = await Request.findOne({ donation: donation._id, receiverId: req.user.id }).sort({ createdAt: -1 });
  }
  sendSuccess(res, 200, 'Donation fetched', { donation, requests, myRequest, isOwner });
});

exports.updateDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id);
  if (!donation) throw new AppError('Donation not found', 404);
  if (donation.donorId !== req.user.id) throw new AppError('You can only edit your own donations', 403);
  if (['Completed', 'Expired'].includes(donation.status)) throw new AppError(`A ${donation.status} donation cannot be edited`, 409);

  const active = await Request.countDocuments({ donation: donation._id, status: { $in: ACTIVE_REQUEST_STATUS } });
  if (active > 0) throw new AppError('Resolve the active requests before editing this donation', 409);

  const { errors, values } = validateDonationInput(req.body);
  if (Object.keys(errors).length) throw new AppError('Validation failed', 400, errors);

  const allocated = donation.totalQuantity - donation.availableQuantity; // already given away
  if (values.totalQuantity <= allocated) {
    throw new AppError(`Quantity must be more than the ${allocated} ${donation.unit} already allocated`, 400, {
      quantity: `Must be greater than ${allocated}`,
    });
  }
  donation.set({ ...values, availableQuantity: values.totalQuantity - allocated });
  await donation.save();
  sendSuccess(res, 200, 'Donation updated', donation);
});

exports.deleteDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id);
  if (!donation) throw new AppError('Donation not found', 404);
  if (donation.donorId !== req.user.id) throw new AppError('You can only delete your own donations', 403);

  const blocking = await Request.countDocuments({
    donation: donation._id,
    status: { $in: [...ACTIVE_REQUEST_STATUS, 'Completed'] },
  });
  if (blocking > 0) throw new AppError('This donation has active or completed requests and cannot be deleted', 409);

  await Request.deleteMany({ donation: donation._id }); // only Rejected/Cancelled remain
  await donation.deleteOne();
  sendSuccess(res, 200, 'Donation deleted', { _id: donation._id });
});
