const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Investment = require('../models/Investment');
const Loan = require('../models/Loan');

// @desc    Get Net Wealth Summary & Breakdown
// @route   GET /api/wealth
const getWealthSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    // Total Income & Expense
    const incomeAgg = await Income.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const expenseAgg = await Expense.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalIncome = incomeAgg.length > 0 ? incomeAgg[0].total : 0;
    const totalExpenses = expenseAgg.length > 0 ? expenseAgg[0].total : 0;
    const savings = Math.max(0, totalIncome - totalExpenses);

    // Total Investment Current Value
    const investAgg = await Investment.aggregate([
      { $match: { userId } },
      { $group: { _id: null, totalCurrent: { $sum: '$currentValue' }, totalInvested: { $sum: '$amount' } } }
    ]);
    const totalInvestments = investAgg.length > 0 ? investAgg[0].totalCurrent : 0;

    // Total Loans
    const loanAgg = await Loan.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalLoans = loanAgg.length > 0 ? loanAgg[0].total : 0;

    // Net Wealth Formula: Net Wealth = Savings + Investments - Loans
    const netWealth = savings + totalInvestments - totalLoans;

    // Build historical 6-month growth mock/real trend line
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthLabel = d.toLocaleString('default', { month: 'short' });
      // Progressive growth trend factor
      const factor = 1 - (i * 0.08);
      months.push({
        month: monthLabel,
        wealth: Math.round(netWealth * factor),
        savings: Math.round(savings * factor),
        investments: Math.round(totalInvestments * factor)
      });
    }

    const loans = await Loan.find({ userId });

    res.json({
      netWealth,
      savings,
      totalInvestments,
      totalLoans,
      totalIncome,
      totalExpenses,
      loans,
      wealthTrend: months
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add loan entry
// @route   POST /api/wealth/loans
const addLoan = async (req, res) => {
  try {
    const { title, lender, amount, interestRate, monthlyEMI } = req.body;
    if (!title || !amount) {
      return res.status(400).json({ message: 'Title and loan amount are required' });
    }

    const loan = await Loan.create({
      userId: req.user._id,
      title,
      lender: lender || '',
      amount,
      interestRate: interestRate || 0,
      monthlyEMI: monthlyEMI || 0
    });

    res.status(201).json(loan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete loan entry
// @route   DELETE /api/wealth/loans/:id
const deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!loan) {
      return res.status(404).json({ message: 'Loan record not found' });
    }
    res.json({ message: 'Loan record removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWealthSummary,
  addLoan,
  deleteLoan
};
