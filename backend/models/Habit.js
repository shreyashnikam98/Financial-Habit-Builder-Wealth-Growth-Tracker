const mongoose = require('mongoose');

const completionLogSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    completed: { type: Boolean, default: false }
  },
  { _id: false }
);

const habitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    habitName: { type: String, required: true, trim: true },
    target: { type: String, default: '' },
    frequency: { type: String, enum: ['Daily', 'Weekly', 'Monthly'], default: 'Daily' },
    status: { type: String, enum: ['Active', 'Paused', 'Archived'], default: 'Active' },
    completionLog: [completionLogSchema],
    streak: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Habit', habitSchema);
