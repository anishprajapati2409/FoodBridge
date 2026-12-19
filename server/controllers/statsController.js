const Donation = require('../models/Donation');
const Request = require('../models/Request');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { DONATION_STATUS, REQUEST_STATUS } = require('../utils/constants');
const { expireOldDonations } = require('../services/donationService');

const zeroed = (keys) => Object.fromEntries(keys.map((k) => [k, 0]));
const fill = (base, grouped) => { grouped.forEach((g) => { base[g._id] = g.count; }); return base; };

// All numbers below are calculated from MongoDB on every call (nothing hardcoded)
exports.donorStats = asyncHandler(async (req, res) => {
  await expireOldDonations();
  const grouped = await Donation.aggregate([
    { $match: { donorId: req.user.id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = fill(zeroed(DONATION_STATUS), grouped);
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const ids = await Donation.find({ donorId: req.user.id }).distinct('_id');
  const pendingRequests = await Request.countDocuments({ donation: { $in: ids }, status: 'Pending' });
  sendSuccess(res, 200, 'Stats fetched', { total, byStatus, pendingRequests });
});

exports.adminStats = asyncHandler(async (req, res) => {
  await expireOldDonations();
  const [dg, rg, donors, receivers] = await Promise.all([
    Donation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Request.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Donation.distinct('donorId'),
    Request.distinct('receiverId'),
  ]);
  const donationsByStatus = fill(zeroed(DONATION_STATUS), dg);
  const requestsByStatus = fill(zeroed(REQUEST_STATUS), rg);
  sendSuccess(res, 200, 'Stats fetched', {
    totalDonations: Object.values(donationsByStatus).reduce((a, b) => a + b, 0),
    totalRequests: Object.values(requestsByStatus).reduce((a, b) => a + b, 0),
    donationsByStatus,
    requestsByStatus,
    activeDonors: donors.length,
    activeReceivers: receivers.length,
  });
});
