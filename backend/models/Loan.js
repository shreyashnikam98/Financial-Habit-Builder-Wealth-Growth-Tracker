const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    lender: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0 },
    interestRate: { type: Number, default: 0 },
    monthlyEMI: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Loan', loanSchema);
