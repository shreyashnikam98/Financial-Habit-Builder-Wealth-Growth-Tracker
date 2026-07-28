const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['budget', 'habit', 'goal', 'system', 'streak_nudge'], default: 'system' },
    isRead: { type: Boolean, default: false },
    actionableData: {
      habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit' },
      habitName: { type: String },
      streakCount: { type: Number },
      suggestedAmount: { type: Number },
      status: { type: String, enum: ['pending', 'completed', 'dismissed'], default: 'pending' },
      allocatedAt: { type: Date }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
