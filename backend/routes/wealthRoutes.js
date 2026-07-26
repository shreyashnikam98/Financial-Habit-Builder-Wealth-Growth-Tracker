const express = require('express');
const router = express.Router();
const { getWealthSummary, addLoan, deleteLoan } = require('../controllers/wealthController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getWealthSummary);
router.post('/loans', addLoan);
router.delete('/loans/:id', deleteLoan);

module.exports = router;
