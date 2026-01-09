const CustomMood = require('../models/CustomMood');
const { v4: uuidv4 } = require('uuid');

// @desc    Get all custom moods
// @route   GET /api/custom-moods
// @access  Public
const getAllCustomMoods = async (req, res, next) => {
  try {
    const customMoods = await CustomMood.find({})
      .sort({ created_at: -1 })
      .lean();
    
    const formatted = customMoods.map(mood => ({
      ...mood,
      created_at: mood.created_at ? new Date(mood.created_at).toISOString() : null
    }));

    res.json(formatted);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a custom mood
// @route   POST /api/custom-moods
// @access  Public
const createCustomMood = async (req, res, next) => {
  try {
    const { name, emoji, color } = req.body;

    if (!name || !emoji) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'name and emoji are required'
      });
    }

    const customMood = new CustomMood({
      id: uuidv4(),
      name,
      emoji,
      color: color || '#8b5cf6'
    });

    const savedMood = await customMood.save();
    res.status(201).json(savedMood);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a custom mood
// @route   DELETE /api/custom-moods/:id
// @access  Public
const deleteCustomMood = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await CustomMood.deleteOne({ id });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        error: 'Custom mood not found',
        message: `No custom mood found with id: ${id}`
      });
    }

    res.json({
      message: 'Custom mood deleted successfully',
      deletedId: id
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCustomMoods,
  createCustomMood,
  deleteCustomMood
};

