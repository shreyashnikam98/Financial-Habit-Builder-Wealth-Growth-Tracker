const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ['Stocks', 'Mutual Funds', 'Gold', 'Fixed Deposit', 'Cryptocurrency', 'Real Estate', 'Other']
    },
    amount: { type: Number, required: true, min: 0 },
    currentValue: { type: Number, required: true, min: 0 },
    dateInvested: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Investment', investmentSchema);
