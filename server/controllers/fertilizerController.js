import Fertilizer from '../models/Fertilizer.js';
import Expense from '../models/Expense.js';

// @desc    Get all fertilizer records
// @route   GET /api/fertilizers
// @access  Private
export const getFertilizers = async (req, res, next) => {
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

    const fertilizers = await Fertilizer.find(query)
      .populate('crop', 'name type')
      .sort({ date: -1, createdAt: -1 });

    res.json({ success: true, count: fertilizers.length, data: fertilizers });
  } catch (error) {
    next(error);
  }
};

// @desc    Create fertilizer record (and linked expense)
// @route   POST /api/fertilizers
// @access  Private
export const createFertilizer = async (req, res, next) => {
  try {
    const { crop, name, quantity, unit, price, date, notes } = req.body;

    const fertilizer = await Fertilizer.create({
      user: req.user._id,
      crop,
      name,
      quantity,
      unit,
      price,
      date: date || Date.now(),
      notes,
    });

    // Automatically create a linked expense so it shows up in dashboard/reports
    const expenseNotes = `Fertilizer: ${name} (${quantity} ${unit}) ${notes ? '- ' + notes : ''}`;
    const linkedExpense = await Expense.create({
      user: req.user._id,
      crop,
      date: date || Date.now(),
      category: 'Fertilizer',
      amount: price,
      notes: expenseNotes,
    });

    // We can store a reference on the fertilizer if needed, or we can just leave it
    // To keep it simple, we don't strictly require saving the link since they are in sync now.

    const populatedFertilizer = await Fertilizer.findById(fertilizer._id).populate('crop', 'name type');

    res.status(201).json({ success: true, data: populatedFertilizer });
  } catch (error) {
    next(error);
  }
};

// @desc    Update fertilizer record
// @route   PUT /api/fertilizers/:id
// @access  Private
export const updateFertilizer = async (req, res, next) => {
  try {
    const fertilizer = await Fertilizer.findOne({ _id: req.params.id, user: req.user._id });

    if (!fertilizer) {
      res.status(404);
      throw new Error('Fertilizer record not found');
    }

    const oldPrice = fertilizer.price;
    const oldName = fertilizer.name;
    const oldQty = fertilizer.quantity;
    const oldUnit = fertilizer.unit;

    const { crop, name, quantity, unit, price, date, notes } = req.body;

    fertilizer.crop = crop || fertilizer.crop;
    fertilizer.name = name || fertilizer.name;
    fertilizer.quantity = quantity !== undefined ? quantity : fertilizer.quantity;
    fertilizer.unit = unit || fertilizer.unit;
    fertilizer.price = price !== undefined ? price : fertilizer.price;
    fertilizer.date = date || fertilizer.date;
    fertilizer.notes = notes !== undefined ? notes : fertilizer.notes;

    const updatedFertilizer = await fertilizer.save();

    // Sync with Expense if exists, else create.
    const oldExpenseNotes = `Fertilizer: ${oldName} (${oldQty} ${oldUnit})`;
    const matchedExpense = await Expense.findOne({
      user: req.user._id,
      category: 'Fertilizer',
      amount: oldPrice,
      notes: { $regex: oldName, $options: 'i' },
    });

    const newExpenseNotes = `Fertilizer: ${fertilizer.name} (${fertilizer.quantity} ${fertilizer.unit}) ${fertilizer.notes ? '- ' + fertilizer.notes : ''}`;
    if (matchedExpense) {
      matchedExpense.crop = fertilizer.crop;
      matchedExpense.date = fertilizer.date;
      matchedExpense.amount = fertilizer.price;
      matchedExpense.notes = newExpenseNotes;
      await matchedExpense.save();
    } else {
      await Expense.create({
        user: req.user._id,
        crop: fertilizer.crop,
        date: fertilizer.date,
        category: 'Fertilizer',
        amount: fertilizer.price,
        notes: newExpenseNotes,
      });
    }

    const populatedFertilizer = await Fertilizer.findById(updatedFertilizer._id).populate('crop', 'name type');

    res.json({ success: true, data: populatedFertilizer });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete fertilizer record
// @route   DELETE /api/fertilizers/:id
// @access  Private
export const deleteFertilizer = async (req, res, next) => {
  try {
    const fertilizer = await Fertilizer.findOne({ _id: req.params.id, user: req.user._id });

    if (!fertilizer) {
      res.status(404);
      throw new Error('Fertilizer record not found');
    }

    // Attempt to remove linked expense
    await Expense.findOneAndDelete({
      user: req.user._id,
      category: 'Fertilizer',
      amount: fertilizer.price,
      notes: { $regex: fertilizer.name, $options: 'i' },
    });

    await fertilizer.deleteOne();

    res.json({ success: true, message: 'Fertilizer record and linked expense deleted successfully' });
  } catch (error) {
    next(error);
  }
};
