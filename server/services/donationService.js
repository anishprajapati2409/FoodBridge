const Donation = require('../models/Donation');
const Request = require('../models/Request');

// Marks Available/Requested donations whose best-before time has passed as Expired,
// and cancels their still-pending requests. Called before reads so data is always fresh.
// (Accepted donations are left alone: the pickup was already agreed.)
exports.expireOldDonations = async () => {
  const now = new Date();
  const filter = { status: { $in: ['Available', 'Requested'] }, bestBefore: { $lte: now } };
  const expired = await Donation.find(filter).select('_id');
  if (!expired.length) return;
  const ids = expired.map((d) => d._id);
  await Donation.updateMany({ _id: { $in: ids }, ...filter }, { $set: { status: 'Expired' } });
  await Request.updateMany({ donation: { $in: ids }, status: 'Pending' }, { $set: { status: 'Cancelled', respondedAt: now } });
};

// Recalculates a donation's status from its requests + remaining quantity.
//   any Accepted/Collected request            -> Accepted
//   nothing left & some Completed request     -> Completed
//   any Pending request                       -> Requested
//   otherwise                                 -> Available
exports.syncDonationStatus = async (donationId) => {
  const donation = await Donation.findById(donationId);
  if (!donation || ['Completed', 'Expired'].includes(donation.status)) return donation;

  const grouped = await Request.aggregate([
    { $match: { donation: donation._id } },
    { $group: { _id: '$status', n: { $sum: 1 } } },
  ]);
  const c = Object.fromEntries(grouped.map((g) => [g._id, g.n]));

  let status = 'Available';
  if ((c.Accepted || 0) + (c.Collected || 0) > 0) status = 'Accepted';
  else if (donation.availableQuantity === 0 && (c.Completed || 0) > 0) status = 'Completed';
  else if ((c.Pending || 0) > 0) status = 'Requested';

  if (status !== donation.status) {
    return Donation.findOneAndUpdate({ _id: donation._id }, { $set: { status } }, { new: true });
  }
  return donation;
};
