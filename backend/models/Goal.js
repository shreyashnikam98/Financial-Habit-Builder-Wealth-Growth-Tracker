const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    goalName: { type: String, required: true, trim: true },
    targetAmount: { type: Number, required: true, min: 1 },
    savedAmount: { type: Number, default: 0, min: 0 },
    deadline: { type: Date, required: true },
    category: { type: String, default: 'General' },
    status: { type: String, enum: ['In Progress', 'Completed'], default: 'In Progress' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Goal', goalSchema);
