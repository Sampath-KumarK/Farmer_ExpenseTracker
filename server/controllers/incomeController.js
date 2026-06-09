import Income from '../models/Income.js';

// @desc    Get all income records with filters
// @route   GET /api/income
// @access  Private
export const getIncome = async (req, res, next) => {
  try {
    const { cropId, startDate, endDate } = req.query;
    const query = { user: req.user._id };

    if (cropId && cropId !== 'All') {
      query.crop = cropId;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const income = await Income.find(query)
      .populate('crop', 'name type')
      .sort({ date: -1, createdAt: -1 });

    res.json({ success: true, count: income.length, data: income });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new income record
// @route   POST /api/income
// @access  Private
export const createIncome = async (req, res, next) => {
  try {
    const { crop, quantitySold, unit, sellingPrice, pricePerUnit, date, buyerName, notes } = req.body;

    const income = await Income.create({
      user: req.user._id,
      crop,
      quantitySold,
      unit,
      sellingPrice,
      pricePerUnit: pricePerUnit || (sellingPrice / quantitySold),
      date: date || Date.now(),
      buyerName,
      notes,
    });

    const populatedIncome = await Income.findById(income._id).populate('crop', 'name type');
    res.status(201).json({ success: true, data: populatedIncome });
  } catch (error) {
    next(error);
  }
};

// @desc    Update income record
// @route   PUT /api/income/:id
// @access  Private
export const updateIncome = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, user: req.user._id });

    if (!income) {
      res.status(404);
      throw new Error('Income record not found');
    }

    const { crop, quantitySold, unit, sellingPrice, pricePerUnit, date, buyerName, notes } = req.body;

    income.crop = crop || income.crop;
    income.quantitySold = quantitySold !== undefined ? quantitySold : income.quantitySold;
    income.unit = unit || income.unit;
    income.sellingPrice = sellingPrice !== undefined ? sellingPrice : income.sellingPrice;
    income.pricePerUnit = pricePerUnit !== undefined ? pricePerUnit : (sellingPrice !== undefined ? (sellingPrice / income.quantitySold) : income.pricePerUnit);
    income.date = date || income.date;
    income.buyerName = buyerName !== undefined ? buyerName : income.buyerName;
    income.notes = notes !== undefined ? notes : income.notes;

    const updatedIncome = await income.save();
    const populatedIncome = await Income.findById(updatedIncome._id).populate('crop', 'name type');

    res.json({ success: true, data: populatedIncome });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete income record
// @route   DELETE /api/income/:id
// @access  Private
export const deleteIncome = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, user: req.user._id });

    if (!income) {
      res.status(404);
      throw new Error('Income record not found');
    }

    await income.deleteOne();
    res.json({ success: true, message: 'Income record deleted successfully' });
  } catch (error) {
    next(error);
  }
};
