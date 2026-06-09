import Crop from '../models/Crop.js';

// @desc    Get all crops for logged in user
// @route   GET /api/crops
// @access  Private
export const getCrops = async (req, res, next) => {
  try {
    const { search, status, type } = req.query;
    const query = { user: req.user._id };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { type: { $regex: search, $options: 'i' } },
      ];
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (type && type !== 'All') {
      query.type = type;
    }

    const crops = await Crop.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: crops.length, data: crops });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single crop by ID
// @route   GET /api/crops/:id
// @access  Private
export const getCropById = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, user: req.user._id });

    if (!crop) {
      res.status(404);
      throw new Error('Crop not found');
    }

    res.json({ success: true, data: crop });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new crop
// @route   POST /api/crops
// @access  Private
export const createCrop = async (req, res, next) => {
  try {
    const { name, type, area, unit, plantingDate, harvestDate, expectedYield, status } = req.body;

    const crop = await Crop.create({
      user: req.user._id,
      name,
      type,
      area,
      unit,
      plantingDate,
      harvestDate,
      expectedYield,
      status: status || 'Active',
    });

    res.status(201).json({ success: true, data: crop });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a crop
// @route   PUT /api/crops/:id
// @access  Private
export const updateCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, user: req.user._id });

    if (!crop) {
      res.status(404);
      throw new Error('Crop not found');
    }

    const { name, type, area, unit, plantingDate, harvestDate, expectedYield, status } = req.body;

    crop.name = name || crop.name;
    crop.type = type || crop.type;
    crop.area = area !== undefined ? area : crop.area;
    crop.unit = unit || crop.unit;
    crop.plantingDate = plantingDate || crop.plantingDate;
    crop.harvestDate = harvestDate !== undefined ? harvestDate : crop.harvestDate;
    crop.expectedYield = expectedYield !== undefined ? expectedYield : crop.expectedYield;
    crop.status = status || crop.status;

    const updatedCrop = await crop.save();
    res.json({ success: true, data: updatedCrop });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a crop
// @route   DELETE /api/crops/:id
// @access  Private
export const deleteCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, user: req.user._id });

    if (!crop) {
      res.status(404);
      throw new Error('Crop not found');
    }

    await crop.deleteOne();
    res.json({ success: true, message: 'Crop deleted successfully' });
  } catch (error) {
    next(error);
  }
};
