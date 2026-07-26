const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const Notification = require('../models/Notification');

// Helper to format date as YYYY-MM
const getYearMonth = (dateObj = new Date()) => {
  const d = new Date(dateObj);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

// Check budget limit for a category and create notification if exceeded
const checkBudgetExceeded = async (userId, category, date) => {
  const monthStr = getYearMonth(date);
  const budget = await Budget.findOne({ userId, category, month: monthStr });

  if (budget) {
    // Calculate total spent in this month for this category
    const startDate = new Date(`${monthStr}-01`);
    const endDate = new Date(new Date(startDate).setMonth(startDate.getMonth() + 1));

    const totalSpentAggregation = await Expense.aggregate([
      {
        $match: {
          userId,
          category,
          date: { $gte: startDate, $lt: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const totalSpent = totalSpentAggregation.length > 0 ? totalSpentAggregation[0].total : 0;
    budget.spentAmount = totalSpent;
    await budget.save();

    if (totalSpent > budget.budgetAmount) {
      const overAmount = totalSpent - budget.budgetAmount;
      const message = `Budget Exceeded Warning! You have spent ₹${totalSpent.toLocaleString()} on ${category} this month (Budget limit: ₹${budget.budgetAmount.toLocaleString()}, Exceeded by ₹${overAmount.toLocaleString()}).`;
      
      // Avoid creating duplicate unread warning within 1 hour
      const existingAlert = await Notification.findOne({
        userId,
        type: 'budget',
        message: { $regex: category }
      }).sort({ createdAt: -1 });

      if (!existingAlert || (Date.now() - new Date(existingAlert.createdAt).getTime()) > 3600000) {
        await Notification.create({
          userId,
          message,
          type: 'budget'
        });
      }
    }
  }
};

// @desc    Get user expenses
// @route   GET /api/expenses
const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add expense entry
// @route   POST /api/expenses
const addExpense = async (req, res) => {
  try {
    const { category, amount, date, description } = req.body;

    if (!category || !amount) {
      return res.status(400).json({ message: 'Category and amount are required' });
    }

    const expense = await Expense.create({
      userId: req.user._id,
      category,
      amount,
      date: date || Date.now(),
      description: description || ''
    });

    // Check budget alert
    await checkBudgetExceeded(req.user._id, category, expense.date);

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update expense entry
// @route   PUT /api/expenses/:id
const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });

    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found' });
    }

    const oldCategory = expense.category;
    expense.category = req.body.category || expense.category;
    expense.amount = req.body.amount !== undefined ? req.body.amount : expense.amount;
    expense.date = req.body.date || expense.date;
    expense.description = req.body.description !== undefined ? req.body.description : expense.description;

    const updatedExpense = await expense.save();

    await checkBudgetExceeded(req.user._id, updatedExpense.category, updatedExpense.date);
    if (oldCategory !== updatedExpense.category) {
      await checkBudgetExceeded(req.user._id, oldCategory, updatedExpense.date);
    }

    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete expense entry
// @route   DELETE /api/expenses/:id
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found' });
    }

    await checkBudgetExceeded(req.user._id, expense.category, expense.date);

    res.json({ message: 'Expense record removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense
};
