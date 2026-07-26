const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Habit = require('../models/Habit');
const Investment = require('../models/Investment');
const Goal = require('../models/Goal');

// @desc    Get aggregated analytics & Financial Score
// @route   GET /api/reports/analytics
const getAnalyticsReport = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Expense Category Breakdown (Pie Chart Data)
    const categoryPie = await Expense.aggregate([
      { $match: { userId } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $project: { name: '$_id', value: '$total', _id: 0 } }
    ]);

    // 2. Income vs Expense Comparison (Last 6 Months Bar Chart)
    const monthlyComparison = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);

      const incAgg = await Income.aggregate([
        { $match: { userId, date: { $gte: start, $lte: end } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      const expAgg = await Expense.aggregate([
        { $match: { userId, date: { $gte: start, $lte: end } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      const inc = incAgg.length > 0 ? incAgg[0].total : 0;
      const exp = expAgg.length > 0 ? expAgg[0].total : 0;

      monthlyComparison.push({
        month: start.toLocaleString('default', { month: 'short' }),
        Income: inc,
        Expenses: exp,
        Savings: Math.max(0, inc - exp)
      });
    }

    // 3. Investment Breakdown (Donut Chart Data)
    const investmentBreakdown = await Investment.aggregate([
      { $match: { userId } },
      { $group: { _id: '$type', totalCurrent: { $sum: '$currentValue' }, totalInvested: { $sum: '$amount' } } },
      { $project: { name: '$_id', value: '$totalCurrent', invested: '$totalInvested', _id: 0 } }
    ]);

    // 4. Financial Health Score Calculation (0-100)
    // - Savings Ratio (Target: > 30% of income saved) -> 30 pts
    // - Habit Score (Target: > 80% habit completion) -> 35 pts
    // - Goal Progress -> 25 pts
    // - Investment Ratio -> 10 pts

    const totalInc = monthlyComparison.reduce((acc, curr) => acc + curr.Income, 0);
    const totalExp = monthlyComparison.reduce((acc, curr) => acc + curr.Expenses, 0);
    const savingsRatio = totalInc > 0 ? Math.min(1, Math.max(0, (totalInc - totalExp) / totalInc)) : 0.5;

    const habits = await Habit.find({ userId });
    let habitScoreSum = 0;
    habits.forEach((h) => {
      if (h.completionLog && h.completionLog.length > 0) {
        const completed = h.completionLog.filter((l) => l.completed).length;
        habitScoreSum += (completed / h.completionLog.length) * 100;
      } else {
        habitScoreSum += 80;
      }
    });
    const avgHabitScore = habits.length > 0 ? habitScoreSum / habits.length : 80;

    const financialHealthScore = Math.min(
      100,
      Math.max(
        15,
        Math.round(
          savingsRatio * 35 +
          (avgHabitScore / 100) * 40 +
          (investmentBreakdown.length > 0 ? 15 : 5) +
          10
        )
      )
    );

    res.json({
      financialHealthScore,
      avgHabitScore: Math.round(avgHabitScore),
      savingsRatio: Math.round(savingsRatio * 100),
      categoryPie,
      monthlyComparison,
      investmentBreakdown
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAnalyticsReport
};
