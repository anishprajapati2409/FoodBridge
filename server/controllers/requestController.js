const Donation = require('../models/Donation');
const Request = require('../models/Request');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { validateRequestInput } = require('../utils/validators');
const { ACTIVE_REQUEST_STATUS, REQUEST_STATUS } = require('../utils/constants');
const { expireOldDonations, syncDonationStatus } = require('../services/donationService');

const DONATION_FIELDS = 'foodName unit category pickupAddress donorContact donorName bestBefore status availableQuantity totalQuantity';

// ---------- Receiver: create a request ----------
exports.createRequest = asyncHandler(async (req, res) => {
  await expireOldDonations();
  const donation = await Donation.findById(req.params.id);
  if (!donation) throw new AppError('Donation not found', 404);
  if (donation.donorId === req.user.id) throw new AppError('You cannot request your own donation', 403);
  if (donation.status === 'Expired' || donation.bestBefore <= new Date()) throw new AppError('This donation has expired and cannot be requested', 400);
  if (['Completed', 'Accepted'].includes(donation.status) && donation.availableQuantity === 0) throw new AppError('This donation is fully allocated', 409);
  if (donation.availableQuantity <= 0) throw new AppError('No quantity left on this donation', 409);

  const { errors, values } = validateRequestInput(req.body);
  if (Object.keys(errors).length) throw new AppError('Validation failed', 400, errors);
  if (values.requestedQuantity > donation.availableQuantity) {
    throw new AppError(`Only ${donation.availableQuantity} ${donation.unit} available`, 400, {
      requestedQuantity: `Cannot exceed ${donation.availableQuantity} ${donation.unit}`,
    });
  }

  const duplicate = await Request.findOne({ donation: donation._id, receiverId: req.user.id, status: { $in: ACTIVE_REQUEST_STATUS } });
  if (duplicate) throw new AppError('You already have an active request for this donation', 409);

  const request = await Request.create({
    donation: donation._id,
    receiverId: req.user.id,
    receiverName: req.user.name,
    ...values,
  });
  await syncDonationStatus(donation._id);
  sendSuccess(res, 201, 'Request sent to the donor', request);
});

// ---------- Lists ----------
exports.listMyRequests = asyncHandler(async (req, res) => {
  await expireOldDonations();
  const requests = await Request.find({ receiverId: req.user.id }).populate('donation', DONATION_FIELDS).sort({ createdAt: -1 });
  sendSuccess(res, 200, 'Requests fetched', requests);
});

exports.listIncomingRequests = asyncHandler(async (req, res) => {
  await expireOldDonations();
  const ids = await Donation.find({ donorId: req.user.id }).distinct('_id');
  const filter = { donation: { $in: ids } };
  if (req.query.status) {
    if (!REQUEST_STATUS.includes(req.query.status)) throw new AppError('Invalid status filter', 400);
    filter.status = req.query.status;
  }
  const requests = await Request.find(filter).populate('donation', DONATION_FIELDS).sort({ createdAt: -1 }).limit(100);
  sendSuccess(res, 200, 'Incoming requests fetched', requests);
});

exports.listDonationRequests = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id);
  if (!donation) throw new AppError('Donation not found', 404);
  if (donation.donorId !== req.user.id && req.user.role !== 'admin') throw new AppError('Only the donor can see these requests', 403);
  const requests = await Request.find({ donation: donation._id }).sort({ createdAt: -1 });
  sendSuccess(res, 200, 'Requests fetched', requests);
});

exports.listAllRequests = asyncHandler(async (req, res) => {
  await expireOldDonations();
  const requests = await Request.find().populate('donation', DONATION_FIELDS).sort({ createdAt: -1 }).limit(100);
  sendSuccess(res, 200, 'All requests fetched', requests);
});

// Loads request + donation and checks the donor owns it
const loadForDonor = async (req) => {
  const request = await Request.findById(req.params.id);
  if (!request) throw new AppError('Request not found', 404);
  const donation = await Donation.findById(request.donation);
  if (!donation) throw new AppError('Donation not found', 404);
  if (donation.donorId !== req.user.id) throw new AppError('Only the donor of this donation can do this', 403);
  return { request, donation };
};

// ---------- Donor: accept (race-condition safe) ----------
exports.acceptRequest = asyncHandler(async (req, res) => {
  const { request, donation } = await loadForDonor(req);
  if (request.status !== 'Pending') throw new AppError(`Request is already ${request.status}`, 409);
  if (donation.bestBefore <= new Date()) throw new AppError('This donation has expired', 409);

  // STEP 1: atomically claim the request (only one accept can win: Pending -> Accepted)
  const claimed = await Request.findOneAndUpdate(
    { _id: request._id, status: 'Pending' },
    { $set: { status: 'Accepted', respondedAt: new Date() } },
    { new: true }
  );
  if (!claimed) throw new AppError('This request was just updated. Refresh and try again.', 409);

  // STEP 2: atomically take the quantity. The filter itself checks there is enough left,
  // so two simultaneous accepts can never allocate more than what is available.
  const updated = await Donation.findOneAndUpdate(
    {
      _id: donation._id,
      availableQuantity: { $gte: claimed.requestedQuantity },
      bestBefore: { $gt: new Date() },
      status: { $nin: ['Completed', 'Expired'] },
    },
    { $inc: { availableQuantity: -claimed.requestedQuantity } },
    { new: true }
  );
  if (!updated) {
    // Not enough quantity left -> undo step 1
    await Request.updateOne({ _id: claimed._id, status: 'Accepted' }, { $set: { status: 'Pending' }, $unset: { respondedAt: 1 } });
    throw new AppError('Not enough quantity left to accept this request', 409);
  }

  // Nothing left? Reject the other pending requests automatically.
  if (updated.availableQuantity === 0) {
    await Request.updateMany({ donation: donation._id, status: 'Pending' }, { $set: { status: 'Rejected', respondedAt: new Date() } });
  }
  await syncDonationStatus(donation._id);
  sendSuccess(res, 200, 'Request accepted', claimed);
});

// ---------- Donor: reject ----------
exports.rejectRequest = asyncHandler(async (req, res) => {
  const { request, donation } = await loadForDonor(req);
  const updated = await Request.findOneAndUpdate(
    { _id: request._id, status: 'Pending' },
    { $set: { status: 'Rejected', respondedAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new AppError(`Only pending requests can be rejected (this one is ${request.status})`, 409);
  await syncDonationStatus(donation._id);
  sendSuccess(res, 200, 'Request rejected', updated);
});

// ---------- Receiver: cancel own pending request ----------
exports.cancelRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) throw new AppError('Request not found', 404);
  if (request.receiverId !== req.user.id) throw new AppError('You can only cancel your own requests', 403);
  const updated = await Request.findOneAndUpdate(
    { _id: request._id, status: 'Pending' },
    { $set: { status: 'Cancelled', respondedAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new AppError(`Only pending requests can be cancelled (this one is ${request.status})`, 409);
  await syncDonationStatus(request.donation);
  sendSuccess(res, 200, 'Request cancelled', updated);
});

// ---------- Both sides: confirm collection ----------
// receiver confirms -> status "Collected"; once donor ALSO confirms -> "Completed"
exports.confirmRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) throw new AppError('Request not found', 404);
  const donation = await Donation.findById(request.donation);
  if (!donation) throw new AppError('Donation not found', 404);

  let flag;
  if (request.receiverId === req.user.id) flag = 'receiverConfirmed';
  else if (donation.donorId === req.user.id) flag = 'donorConfirmed';
  else throw new AppError('Only the donor or the receiver of this request can confirm', 403);

  const updated = await Request.findOneAndUpdate(
    { _id: request._id, status: { $in: ['Accepted', 'Collected'] } },
    { $set: { [flag]: true } },
    { new: true }
  );
  if (!updated) throw new AppError(`Only accepted requests can be confirmed (this one is ${request.status})`, 409);

  let next = updated.status;
  if (updated.donorConfirmed && updated.receiverConfirmed) next = 'Completed';
  else if (updated.receiverConfirmed) next = 'Collected';
  if (next !== updated.status) {
    updated.status = next;
    if (next === 'Completed') updated.completedAt = new Date();
    await updated.save();
  }
  await syncDonationStatus(donation._id);
  sendSuccess(res, 200, next === 'Completed' ? 'Collection confirmed by both sides. Completed!' : 'Your confirmation is saved', updated);
});
