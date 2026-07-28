const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    month: { type: String, required: true }, // Format: YYYY-MM
    narrativeText: { type: String, required: true },
    generatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

insightSchema.index({ userId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Insight', insightSchema);
