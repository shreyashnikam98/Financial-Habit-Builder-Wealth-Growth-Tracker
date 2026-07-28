const Notification = require('../models/Notification');
const Investment = require('../models/Investment');

// @desc    Get user notifications
// @route   GET /api/notifications
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    res.json({
      notifications,
      unreadCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark single notification as read
// @route   PUT /api/notifications/:id/read
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true } });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Execute streak investment allocation ("Allocate Now")
// @route   POST /api/notifications/:id/allocate
const allocateStreakInvestment = async (req, res) => {
  try {
    const { amount, investmentName, investmentType } = req.body;
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    const allocateAmount = Number(amount) || notification.actionableData?.suggestedAmount || 1000;
    const name = investmentName || `Streak Auto-Allocation (${notification.actionableData?.habitName || 'Savings'})`;
    const type = investmentType || 'Mutual Funds';

    // Create Investment Entry
    const investment = await Investment.create({
      userId: req.user._id,
      name,
      type,
      amount: allocateAmount,
      currentValue: allocateAmount
    });

    // Update Notification Status
    if (!notification.actionableData) {
      notification.actionableData = {};
    }
    notification.actionableData.status = 'completed';
    notification.actionableData.allocatedAt = new Date();
    notification.isRead = true;
    await notification.save();

    res.json({
      message: `Successfully allocated ₹${allocateAmount.toLocaleString()} into ${name}!`,
      investment,
      notification
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Dismiss streak investment nudge ("Not Now")
// @route   POST /api/notifications/:id/dismiss
const dismissStreakNudge = async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (!notification.actionableData) {
      notification.actionableData = {};
    }
    notification.actionableData.status = 'dismissed';
    notification.isRead = true;
    await notification.save();

    res.json({ message: 'Streak nudge dismissed', notification });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  allocateStreakInvestment,
  dismissStreakNudge,
  deleteNotification
};
