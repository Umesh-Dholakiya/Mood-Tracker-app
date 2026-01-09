// Validation middleware for mood entries
const validateMood = (req, res, next) => {
  const { mood_type, mood_emoji } = req.body;

  // Check required fields
  if (!mood_type || !mood_emoji) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'mood_type and mood_emoji are required fields'
    });
  }

  // Validate mood_type (allow custom types)
  if (typeof mood_type !== 'string' || mood_type.trim().length === 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'mood_type must be a non-empty string'
    });
  }

  // Validate emoji (basic check - should be a string)
  if (typeof mood_emoji !== 'string' || mood_emoji.trim().length === 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'mood_emoji must be a non-empty string'
    });
  }

  next();
};

module.exports = validateMood;

