import Expense from '../models/Expense.js';

// @desc    Get all expenses for logged in user with filters
// @route   GET /api/expenses
// @access  Private
export const getExpenses = async (req, res, next) => {
  try {
    const { cropId, category, startDate, endDate } = req.query;
    const query = { user: req.user._id };

    if (cropId && cropId !== 'All') {
      query.crop = cropId;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        // Set to end of day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const expenses = await Expense.find(query)
      .populate('crop', 'name type')
      .sort({ date: -1, createdAt: -1 });

    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private
export const createExpense = async (req, res, next) => {
  try {
    const { crop, date, category, amount, notes } = req.body;

    const expense = await Expense.create({
      user: req.user._id,
      crop: crop || undefined,
      date: date || Date.now(),
      category,
      amount,
      notes,
    });

    const populatedExpense = await Expense.findById(expense._id).populate('crop', 'name type');

    res.status(201).json({ success: true, data: populatedExpense });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an expense
// @route   PUT /api/expenses/:id
// @access  Private
export const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }

    const { crop, date, category, amount, notes } = req.body;

    expense.crop = crop !== undefined ? (crop || undefined) : expense.crop;
    expense.date = date || expense.date;
    expense.category = category || expense.category;
    expense.amount = amount !== undefined ? amount : expense.amount;
    expense.notes = notes !== undefined ? notes : expense.notes;

    const updatedExpense = await expense.save();
    const populatedExpense = await Expense.findById(updatedExpense._id).populate('crop', 'name type');

    res.json({ success: true, data: populatedExpense });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }

    await expense.deleteOne();
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    next(error);
  }
};
