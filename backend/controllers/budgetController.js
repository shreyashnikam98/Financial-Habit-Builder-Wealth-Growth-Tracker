const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

const getYearMonth = (dateObj = new Date()) => {
  const d = new Date(dateObj);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

// @desc    Get monthly category budgets with current spent calculation
// @route   GET /api/budgets
const getBudgets = async (req, res) => {
  try {
    const monthStr = req.query.month || getYearMonth();
    const userId = req.user._id;

    // Fetch existing budgets for this month
    const budgets = await Budget.find({ userId, month: monthStr });

    // Calculate actual total spent per category in this month
    const startDate = new Date(`${monthStr}-01`);
    const endDate = new Date(new Date(startDate).setMonth(startDate.getMonth() + 1));

    const categoryAgg = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: startDate, $lt: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          totalSpent: { $sum: '$amount' }
        }
      }
    ]);

    const spentMap = {};
    categoryAgg.forEach((item) => {
      spentMap[item._id] = item.totalSpent;
    });

    const defaultCategories = ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills', 'Medical', 'Education', 'Other'];

    const result = defaultCategories.map((cat) => {
      const existing = budgets.find((b) => b.category === cat);
      const spent = spentMap[cat] || 0;
      const budgetAmount = existing ? existing.budgetAmount : 0;
      const percentage = budgetAmount > 0 ? Math.min(200, Math.round((spent / budgetAmount) * 100)) : 0;

      return {
        _id: existing ? existing._id : null,
        category: cat,
        budgetAmount,
        spentAmount: spent,
        remaining: Math.max(0, budgetAmount - spent),
        percentage,
        isExceeded: budgetAmount > 0 && spent > budgetAmount,
        month: monthStr
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Set or update budget for a category
// @route   POST /api/budgets
const setBudget = async (req, res) => {
  try {
    const { category, budgetAmount, month } = req.body;

    if (!category || budgetAmount === undefined) {
      return res.status(400).json({ message: 'Category and budget amount are required' });
    }

    const monthStr = month || getYearMonth();

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, category, month: monthStr },
      { budgetAmount, month: monthStr },
      { new: true, upsert: true }
    );

    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBudgets,
  setBudget
};
