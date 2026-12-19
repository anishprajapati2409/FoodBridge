const mongoose = require('mongoose');
const { CATEGORIES, UNITS, DONATION_STATUS } = require('../utils/constants');

const donationSchema = new mongoose.Schema(
  {
    donorId: { type: String, required: true, trim: true, index: true }, // demo identity id
    donorName: { type: String, required: true, trim: true },
    foodName: { type: String, required: [true, 'Food name is required'], trim: true, minlength: 2, maxlength: 100 },
    category: { type: String, required: true, enum: { values: CATEGORIES, message: 'Invalid category' } },
    totalQuantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
    // availableQuantity goes DOWN when the donor accepts a request (done atomically)
    availableQuantity: { type: Number, required: true, min: [0, 'Available quantity cannot be negative'] },
    unit: { type: String, required: true, enum: { values: UNITS, message: 'Invalid unit' } },
    preparedAt: { type: Date, required: [true, 'Preparation time is required'] },
    bestBefore: { type: Date, required: [true, 'Best-before time is required'] },
    pickupAddress: { type: String, required: true, trim: true, minlength: 5, maxlength: 250 },
    donorContact: { type: String, required: true, trim: true },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: DONATION_STATUS, default: 'Available' },
  },
  { timestamps: true } // createdAt, updatedAt = audit timestamps
);

donationSchema.pre('validate', function () {
  if (this.preparedAt && this.bestBefore && this.bestBefore <= this.preparedAt) {
    this.invalidate('bestBefore', 'Best-before time must be after the preparation time');
  }
  if (this.availableQuantity > this.totalQuantity) {
    this.invalidate('availableQuantity', 'Available quantity cannot exceed total quantity');
  }
});

donationSchema.index({ status: 1, bestBefore: 1 }); // used by browse + auto-expiry
donationSchema.index({ category: 1 });
donationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Donation', donationSchema);
