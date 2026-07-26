const express = require('express');
const router = express.Router();
const {
  getHabits,
  createHabit,
  toggleHabitDate,
  updateHabit,
  deleteHabit
} = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getHabits).post(createHabit);
router.route('/:id').put(updateHabit).delete(deleteHabit);
router.put('/:id/toggle', toggleHabitDate);

module.exports = router;
