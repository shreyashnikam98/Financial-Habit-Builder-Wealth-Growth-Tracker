const express = require('express');
const router = express.Router();
const {
  getInvestments,
  addInvestment,
  updateInvestment,
  deleteInvestment
} = require('../controllers/investmentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getInvestments).post(addInvestment);
router.route('/:id').put(updateInvestment).delete(deleteInvestment);

module.exports = router;
