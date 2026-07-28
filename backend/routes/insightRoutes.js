const express = require('express');
const router = express.Router();
const { getMonthlyInsight, getHabitWealthCorrelation } = require('../controllers/insightController');
const { protect } = require('../middleware/authMiddleware');

router.post('/monthly', protect, getMonthlyInsight);
router.get('/monthly', protect, getMonthlyInsight);
router.get('/habit-wealth-correlation', protect, getHabitWealthCorrelation);

module.exports = router;
