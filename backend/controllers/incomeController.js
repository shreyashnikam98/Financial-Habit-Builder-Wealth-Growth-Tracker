const Income = require('../models/Income');

// @desc    Get user incomes
// @route   GET /api/income
const getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(incomes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add income entry
// @route   POST /api/income
const addIncome = async (req, res) => {
  try {
    const { source, amount, date, notes } = req.body;

    if (!source || !amount) {
      return res.status(400).json({ message: 'Source and amount are required' });
    }

    const income = await Income.create({
      userId: req.user._id,
      source,
      amount,
      date: date || Date.now(),
      notes: notes || ''
    });

    res.status(201).json(income);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update income entry
// @route   PUT /api/income/:id
const updateIncome = async (req, res) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, userId: req.user._id });

    if (!income) {
      return res.status(404).json({ message: 'Income record not found' });
    }

    income.source = req.body.source || income.source;
    income.amount = req.body.amount !== undefined ? req.body.amount : income.amount;
    income.date = req.body.date || income.date;
    income.notes = req.body.notes !== undefined ? req.body.notes : income.notes;

    const updatedIncome = await income.save();
    res.json(updatedIncome);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete income entry
// @route   DELETE /api/income/:id
const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!income) {
      return res.status(404).json({ message: 'Income record not found' });
    }

    res.json({ message: 'Income record removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getIncomes,
  addIncome,
  updateIncome,
  deleteIncome
};
