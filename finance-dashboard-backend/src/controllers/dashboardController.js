const FinancialRecord = require('../models/FinancialRecord');
const mongoose = require('mongoose');

// @desc    Get dashboard summary (Totals & Recent Records)
// @route   GET /api/dashboard/summary
// @access  Private
exports.getSummary = async (req, res, next) => {
  try {
    let matchStage = {};

    // If the user is a Viewer, restrict the summary to their own records
    if (req.user.role === 'Viewer') {
      matchStage.userId = new mongoose.Types.ObjectId(req.user.id);
    }

    // Aggregate total income and expenses
    const totals = await FinancialRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    totals.forEach(t => {
      if (t._id === 'income') totalIncome = t.totalAmount;
      if (t._id === 'expense') totalExpense = t.totalAmount;
    });

    const balance = totalIncome - totalExpense;

    // Fetch the 5 most recent records
    const recentRecordsQuery = req.user.role === 'Viewer'
        ? { userId: req.user.id }
        : {};

    const recentRecords = await FinancialRecord.find(recentRecordsQuery)
      .sort({ date: -1 })
      .limit(5)
      .populate('userId', 'name email');

    res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance,
        recentRecords
      }
    });
  } catch (error) {
    next(error);
  }
};
