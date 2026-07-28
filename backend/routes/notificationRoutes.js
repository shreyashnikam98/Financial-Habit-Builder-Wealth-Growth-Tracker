const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  allocateStreakInvestment,
  dismissStreakNudge,
  deleteNotification
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);
router.post('/:id/allocate', allocateStreakInvestment);
router.post('/:id/dismiss', dismissStreakNudge);
router.delete('/:id', deleteNotification);

module.exports = router;
