const FinancialRecord = require('../models/FinancialRecord');

// @desc    Get all financial records
// @route   GET /api/financial-records
// @access  Private (Role based filtering can be applied here or in routes)
exports.getRecords = async (req, res, next) => {
  try {
    let query = {};

    // Example logic: Viewers can only see their own records,
    // while Analysts and Admins can see all records.
    // Adjust based on exact business requirements.
    if (req.user.role === 'Viewer') {
      query.userId = req.user.id;
    }

    // Optional query parameters for filtering
    if (req.query.type) query.type = req.query.type;
    if (req.query.category) query.category = req.query.category;
    if (req.query.startDate && req.query.endDate) {
      query.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    const records = await FinancialRecord.find(query)
      .populate('userId', 'name email')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single financial record
// @route   GET /api/financial-records/:id
// @access  Private
exports.getRecord = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findById(req.params.id).populate('userId', 'name email');

    if (!record) {
      const error = new Error(`Record not found with id of ${req.params.id}`);
      error.statusCode = 404;
      return next(error);
    }

    // Ensure Viewer can only access their own record
    if (req.user.role === 'Viewer' && record.userId._id.toString() !== req.user.id) {
      const error = new Error('Not authorized to access this record');
      error.statusCode = 403;
      return next(error);
    }

    res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new financial record
// @route   POST /api/financial-records
// @access  Private (Analyst, Admin)
exports.createRecord = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.userId = req.user.id;

    const record = await FinancialRecord.create(req.body);

    res.status(201).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update financial record
// @route   PUT /api/financial-records/:id
// @access  Private (Analyst, Admin)
exports.updateRecord = async (req, res, next) => {
  try {
    let record = await FinancialRecord.findById(req.params.id);

    if (!record) {
      const error = new Error(`Record not found with id of ${req.params.id}`);
      error.statusCode = 404;
      return next(error);
    }

    // Admins and Analysts can update. If specific ownership rules apply, add them here.
    record = await FinancialRecord.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete financial record
// @route   DELETE /api/financial-records/:id
// @access  Private (Admin only or Analyst)
exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findById(req.params.id);

    if (!record) {
      const error = new Error(`Record not found with id of ${req.params.id}`);
      error.statusCode = 404;
      return next(error);
    }

    await record.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
