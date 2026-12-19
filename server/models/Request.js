const mongoose = require('mongoose');
const { REQUEST_STATUS, ACTIVE_REQUEST_STATUS } = require('../utils/constants');

const requestSchema = new mongoose.Schema(
  {
    donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true, index: true },
    receiverId: { type: String, required: true, trim: true, index: true }, // demo identity id
    receiverName: { type: String, required: true, trim: true },
    requestedQuantity: { type: Number, required: true, min: [1, 'Requested quantity must be at least 1'] },
    message: { type: String, trim: true, maxlength: 300, default: '' },
    status: { type: String, enum: REQUEST_STATUS, default: 'Pending' },
    donorConfirmed: { type: Boolean, default: false },
    receiverConfirmed: { type: Boolean, default: false },
    respondedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

// DB-level protection: one ACTIVE request per receiver per donation.
// (Partial unique index; needs MongoDB 6.0+, which Atlas provides.)
requestSchema.index(
  { donation: 1, receiverId: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ACTIVE_REQUEST_STATUS } } }
);

module.exports = mongoose.model('Request', requestSchema);
