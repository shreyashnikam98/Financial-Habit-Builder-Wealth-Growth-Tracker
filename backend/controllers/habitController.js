const Habit = require('../models/Habit');
const Notification = require('../models/Notification');

// Helper to calculate habit completion score & streak
const calculateHabitMetrics = (completionLog = []) => {
  if (completionLog.length === 0) {
    return { score: 100, completedCount: 0, totalCount: 0, streak: 0 };
  }

  const completedCount = completionLog.filter((log) => log.completed).length;
  const totalCount = completionLog.length;
  const score = Math.round((completedCount / totalCount) * 100);

  // Calculate streak from most recent consecutive days
  const sortedLogs = [...completionLog].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  for (const log of sortedLogs) {
    if (log.completed) {
      streak++;
    } else {
      break;
    }
  }

  return { score, completedCount, totalCount, streak };
};

// @desc    Get user habits with computed metrics
// @route   GET /api/habits
const getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user._id }).sort({ createdAt: -1 });

    const formattedHabits = habits.map((habit) => {
      const metrics = calculateHabitMetrics(habit.completionLog);
      return {
        ...habit.toObject(),
        habitScore: metrics.score,
        completedDays: metrics.completedCount,
        totalDays: metrics.totalCount,
        streak: metrics.streak
      };
    });

    res.json(formattedHabits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new habit
// @route   POST /api/habits
const createHabit = async (req, res) => {
  try {
    const { habitName, target, frequency } = req.body;

    if (!habitName) {
      return res.status(400).json({ message: 'Habit name is required' });
    }

    const todayStr = new Date().toISOString().split('T')[0];

    const habit = await Habit.create({
      userId: req.user._id,
      habitName,
      target: target || '',
      frequency: frequency || 'Daily',
      completionLog: [{ date: todayStr, completed: false }]
    });

    res.status(201).json(habit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle habit status for a specific date (YYYY-MM-DD)
// @route   PUT /api/habits/:id/toggle
const toggleHabitDate = async (req, res) => {
  try {
    const { date, completed } = req.body; // date format: YYYY-MM-DD
    const targetDate = date || new Date().toISOString().split('T')[0];

    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    const logIndex = habit.completionLog.findIndex((item) => item.date === targetDate);

    if (logIndex > -1) {
      habit.completionLog[logIndex].completed = completed !== undefined ? completed : !habit.completionLog[logIndex].completed;
    } else {
      habit.completionLog.push({
        date: targetDate,
        completed: completed !== undefined ? completed : true
      });
    }

    const metrics = calculateHabitMetrics(habit.completionLog);
    const oldStreak = habit.streak;
    habit.streak = metrics.streak;

    // Detect streak milestones: 7, 15, or 30 days
    const milestoneDays = [7, 15, 30];
    const hitMilestone = milestoneDays.find((m) => metrics.streak >= m && oldStreak < m);

    if (hitMilestone) {
      const suggestedAmount = hitMilestone === 7 ? 500 : hitMilestone === 15 ? 1000 : 2000;
      // Check if notification already created for this habit and milestone
      const existingNudge = await Notification.findOne({
        userId: req.user._id,
        type: 'streak_nudge',
        'actionableData.habitId': habit._id,
        'actionableData.streakCount': hitMilestone
      });

      if (!existingNudge) {
        await Notification.create({
          userId: req.user._id,
          type: 'streak_nudge',
          message: `🔥 Streak Milestone! You've completed "${habit.habitName}" for ${hitMilestone} consecutive days! Want to auto-allocate ₹${suggestedAmount.toLocaleString()} into your investments?`,
          actionableData: {
            habitId: habit._id,
            habitName: habit.habitName,
            streakCount: hitMilestone,
            suggestedAmount,
            status: 'pending'
          }
        });
      }
    }

    await habit.save();

    res.json({
      ...habit.toObject(),
      habitScore: metrics.score,
      completedDays: metrics.completedCount,
      totalDays: metrics.totalCount,
      streak: metrics.streak
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update habit details
// @route   PUT /api/habits/:id
const updateHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    habit.habitName = req.body.habitName || habit.habitName;
    habit.target = req.body.target !== undefined ? req.body.target : habit.target;
    habit.frequency = req.body.frequency || habit.frequency;
    habit.status = req.body.status || habit.status;

    await habit.save();
    res.json(habit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete habit
// @route   DELETE /api/habits/:id
const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }
    res.json({ message: 'Habit removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getHabits,
  createHabit,
  toggleHabitDate,
  updateHabit,
  deleteHabit
};
