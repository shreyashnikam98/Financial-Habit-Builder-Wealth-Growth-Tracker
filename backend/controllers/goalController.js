const Goal = require('../models/Goal');

// @desc    Get user goals with computed progress %
// @route   GET /api/goals
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user._id }).sort({ deadline: 1 });

    const formattedGoals = goals.map((goal) => {
      const progress = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
      return {
        ...goal.toObject(),
        progressPercentage: progress
      };
    });

    res.json(formattedGoals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create financial goal
// @route   POST /api/goals
const createGoal = async (req, res) => {
  try {
    const { goalName, targetAmount, savedAmount, deadline, category } = req.body;

    if (!goalName || !targetAmount || !deadline) {
      return res.status(400).json({ message: 'Goal name, target amount, and deadline are required' });
    }

    const goal = await Goal.create({
      userId: req.user._id,
      goalName,
      targetAmount,
      savedAmount: savedAmount || 0,
      deadline,
      category: category || 'General',
      status: (savedAmount || 0) >= targetAmount ? 'Completed' : 'In Progress'
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add funds to a goal
// @route   PUT /api/goals/:id/deposit
const depositToGoal = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Please enter a valid deposit amount' });
    }

    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    goal.savedAmount += Number(amount);
    if (goal.savedAmount >= goal.targetAmount) {
      goal.status = 'Completed';
    }

    await goal.save();

    const progress = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));

    res.json({
      ...goal.toObject(),
      progressPercentage: progress
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update goal
// @route   PUT /api/goals/:id
const updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    goal.goalName = req.body.goalName || goal.goalName;
    goal.targetAmount = req.body.targetAmount !== undefined ? req.body.targetAmount : goal.targetAmount;
    goal.savedAmount = req.body.savedAmount !== undefined ? req.body.savedAmount : goal.savedAmount;
    goal.deadline = req.body.deadline || goal.deadline;
    goal.category = req.body.category || goal.category;
    goal.status = goal.savedAmount >= goal.targetAmount ? 'Completed' : req.body.status || goal.status;

    await goal.save();
    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete goal
// @route   DELETE /api/goals/:id
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    res.json({ message: 'Goal removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getGoals,
  createGoal,
  depositToGoal,
  updateGoal,
  deleteGoal
};
