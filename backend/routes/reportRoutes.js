const express = require('express');
const router = express.Router();
const { getAnalyticsReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/analytics', getAnalyticsReport);

module.exports = router;
