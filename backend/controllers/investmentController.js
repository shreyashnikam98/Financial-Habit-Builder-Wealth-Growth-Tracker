const Investment = require('../models/Investment');

// @desc    Get user investments with computed P/L
// @route   GET /api/investments
const getInvestments = async (req, res) => {
  try {
    const investments = await Investment.find({ userId: req.user._id }).sort({ dateInvested: -1 });

    let totalInvested = 0;
    let totalCurrentValue = 0;

    const formattedInvestments = investments.map((inv) => {
      const profitLoss = inv.currentValue - inv.amount;
      const profitLossPct = inv.amount > 0 ? Number(((profitLoss / inv.amount) * 100).toFixed(2)) : 0;

      totalInvested += inv.amount;
      totalCurrentValue += inv.currentValue;

      return {
        ...inv.toObject(),
        profitLoss,
        profitLossPct,
        status: profitLoss >= 0 ? 'profit' : 'loss'
      };
    });

    const netProfitLoss = totalCurrentValue - totalInvested;
    const netProfitLossPct = totalInvested > 0 ? Number(((netProfitLoss / totalInvested) * 100).toFixed(2)) : 0;

    res.json({
      investments: formattedInvestments,
      summary: {
        totalInvested,
        totalCurrentValue,
        netProfitLoss,
        netProfitLossPct
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add investment
// @route   POST /api/investments
const addInvestment = async (req, res) => {
  try {
    const { name, type, amount, currentValue, dateInvested } = req.body;

    if (!name || !type || amount === undefined || currentValue === undefined) {
      return res.status(400).json({ message: 'Name, type, amount invested, and current value are required' });
    }

    const investment = await Investment.create({
      userId: req.user._id,
      name,
      type,
      amount,
      currentValue,
      dateInvested: dateInvested || Date.now()
    });

    res.status(201).json(investment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update investment (e.g. update current market value)
// @route   PUT /api/investments/:id
const updateInvestment = async (req, res) => {
  try {
    const investment = await Investment.findOne({ _id: req.params.id, userId: req.user._id });
    if (!investment) {
      return res.status(404).json({ message: 'Investment record not found' });
    }

    investment.name = req.body.name || investment.name;
    investment.type = req.body.type || investment.type;
    investment.amount = req.body.amount !== undefined ? req.body.amount : investment.amount;
    investment.currentValue = req.body.currentValue !== undefined ? req.body.currentValue : investment.currentValue;
    investment.dateInvested = req.body.dateInvested || investment.dateInvested;

    const updated = await investment.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete investment
// @route   DELETE /api/investments/:id
const deleteInvestment = async (req, res) => {
  try {
    const investment = await Investment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!investment) {
      return res.status(404).json({ message: 'Investment record not found' });
    }
    res.json({ message: 'Investment removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getInvestments,
  addInvestment,
  updateInvestment,
  deleteInvestment
};
