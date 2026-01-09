const express = require('express');
const router = express.Router();
const {
  getRoot,
  createMoodEntry,
  getAllMoodEntries,
  getMoodStats,
  deleteMoodEntry,
  exportMoodsCSV,
  exportMoodsJSON,
  getMoodInsights,
  getAchievements,
  getActivityCorrelation,
  getQuotes,
  getWeather,
  getWeatherCorrelation,
  getMusicSuggestions,
  getPositiveMessages
} = require('../controllers/moodController');
const {
  getAllCustomMoods,
  createCustomMood,
  deleteCustomMood
} = require('../controllers/customMoodController');
const validateMood = require('../middleware/validateMood');

// Root endpoint
router.get('/', getRoot);

// Create mood entry
router.post('/moods', validateMood, createMoodEntry);

// Get all mood entries
router.get('/moods', getAllMoodEntries);

// Get mood statistics
router.get('/moods/stats', getMoodStats);

// Get AI-powered mood insights
router.get('/moods/insights', getMoodInsights);

// Get achievements and streaks
router.get('/achievements', getAchievements);

// Get activity correlation
router.get('/moods/activity-correlation', getActivityCorrelation);

// Get quotes and affirmations
router.get('/quotes', getQuotes);

// Get weather data
router.get('/weather', getWeather);

// Get weather vs mood correlation
router.get('/moods/weather-correlation', getWeatherCorrelation);

// Get music/meditation suggestions based on mood
router.get('/moods/music-suggestions', getMusicSuggestions);

// Get positive messages based on mood
router.get('/moods/positive-messages', getPositiveMessages);

// Custom moods routes
router.get('/custom-moods', getAllCustomMoods);
router.post('/custom-moods', createCustomMood);
router.delete('/custom-moods/:id', deleteCustomMood);

// Delete mood entry
router.delete('/moods/:mood_id', deleteMoodEntry);

// Export moods as CSV
router.get('/moods/export/csv', exportMoodsCSV);

// Export moods as JSON
router.get('/moods/export/json', exportMoodsJSON);

module.exports = router;

