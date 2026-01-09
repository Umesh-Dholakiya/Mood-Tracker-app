const MoodEntry = require('../models/MoodEntry');
const CustomMood = require('../models/CustomMood');
const Achievement = require('../models/Achievement');
const UserSettings = require('../models/UserSettings');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');

// @desc    Get root API message
// @route   GET /api/
// @access  Public
const getRoot = (req, res) => {
  res.json({ message: 'Mood Tracker API' });
};

// @desc    Create a new mood entry
// @route   POST /api/moods
// @access  Public
const createMoodEntry = async (req, res, next) => {
  try {
    const { mood_type, mood_emoji, note, activity, photo_url, weather, weather_temp, positive_message } = req.body;

    const moodEntry = new MoodEntry({
      id: uuidv4(),
      mood_type,
      mood_emoji,
      note: note || null,
      activity: activity || null,
      photo_url: photo_url || null,
      weather: weather || null,
      weather_temp: weather_temp || null,
      positive_message: positive_message || null,
      timestamp: new Date()
    });

    const savedEntry = await moodEntry.save();
    
    // Update streaks and achievements (don't block on error)
    updateStreaksAndAchievements().catch(err => {
      console.error('Error updating streaks:', err);
    });
    
    res.status(201).json(savedEntry);
  } catch (error) {
    console.error('Error creating mood entry:', error);
    next(error);
  }
};

// @desc    Get all mood entries
// @route   GET /api/moods
// @access  Public
const getAllMoodEntries = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    let query = {};

    // Add date filtering if provided
    if (start_date || end_date) {
      query.timestamp = {};
      if (start_date) {
        query.timestamp.$gte = new Date(start_date);
      }
      if (end_date) {
        query.timestamp.$lte = new Date(end_date);
      }
    }

    const moodEntries = await MoodEntry.find(query)
      .sort({ timestamp: -1 })
      .limit(1000)
      .lean();

    // Ensure timestamps are ISO strings
    const formattedEntries = moodEntries.map(entry => ({
      ...entry,
      timestamp: entry.timestamp ? new Date(entry.timestamp).toISOString() : null
    }));

    res.json(formattedEntries);
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood statistics grouped by date
// @route   GET /api/moods/stats
// @access  Public
const getMoodStats = async (req, res, next) => {
  try {
    const moodEntries = await MoodEntry.find({})
      .sort({ timestamp: -1 })
      .limit(1000)
      .lean();

    // Group by date
    const statsByDate = {};
    
    moodEntries.forEach((entry) => {
      const dateObj = new Date(entry.timestamp);
      const dateStr = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD format
      
      if (!statsByDate[dateStr]) {
        statsByDate[dateStr] = [];
      }
      
      const timeStr = dateObj.toTimeString().split(' ')[0].substring(0, 5); // HH:MM format
      
      statsByDate[dateStr].push({
        mood_type: entry.mood_type,
        mood_emoji: entry.mood_emoji,
        time: timeStr,
        note: entry.note || null
      });
    });

    // Convert to list format and sort by date (descending)
    const statsList = Object.keys(statsByDate)
      .sort((a, b) => b.localeCompare(a))
      .map((date) => ({
        date,
        moods: statsByDate[date],
        count: statsByDate[date].length
      }));

    res.json(statsList);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a mood entry
// @route   DELETE /api/moods/:mood_id
// @access  Public
const deleteMoodEntry = async (req, res, next) => {
  try {
    const { mood_id } = req.params;
    const result = await MoodEntry.deleteOne({ id: mood_id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ 
        error: 'Mood entry not found',
        message: `No mood entry found with id: ${mood_id}`
      });
    }

    res.json({ 
      message: 'Mood entry deleted successfully',
      deletedId: mood_id
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export moods as CSV
// @route   GET /api/moods/export/csv
// @access  Public
const exportMoodsCSV = async (req, res, next) => {
  try {
    const moodEntries = await MoodEntry.find({})
      .sort({ timestamp: -1 })
      .limit(10000)
      .lean();

    // Create CSV header
    let csv = 'ID,Mood Type,Emoji,Note,Timestamp\n';

    // Add data rows
    moodEntries.forEach((entry) => {
      const id = entry.id || '';
      const moodType = entry.mood_type || '';
      const emoji = entry.mood_emoji || '';
      const note = (entry.note || '').replace(/"/g, '""'); // Escape quotes
      const timestamp = entry.timestamp ? new Date(entry.timestamp).toISOString() : '';
      
      csv += `"${id}","${moodType}","${emoji}","${note}","${timestamp}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=mood_tracker_export.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

// @desc    Export moods as JSON
// @route   GET /api/moods/export/json
// @access  Public
const exportMoodsJSON = async (req, res, next) => {
  try {
    const moodEntries = await MoodEntry.find({})
      .sort({ timestamp: -1 })
      .limit(10000)
      .lean();

    // Convert timestamps to ISO strings
    const formattedEntries = moodEntries.map((entry) => ({
      ...entry,
      timestamp: entry.timestamp ? new Date(entry.timestamp).toISOString() : null
    }));

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=mood_tracker_export.json');
    res.json(formattedEntries);
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI-powered mood insights
// @route   GET /api/moods/insights
// @access  Public
const getMoodInsights = async (req, res, next) => {
  try {
    const moodEntries = await MoodEntry.find({})
      .sort({ timestamp: -1 })
      .limit(1000)
      .lean();

    if (!moodEntries || moodEntries.length === 0) {
      return res.json({
        insights: [],
        suggestions: [],
        totalEntries: 0,
        message: "Not enough data for insights yet. Keep logging your moods!"
      });
    }

    const insights = [];
    const suggestions = [];

    // Analyze stress patterns by time
    const timePatterns = {};
    moodEntries.forEach(entry => {
      const hour = new Date(entry.timestamp).getHours();
      const timeSlot = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : hour < 21 ? 'Evening' : 'Night';
      if (!timePatterns[timeSlot]) {
        timePatterns[timeSlot] = { total: 0, negative: 0 };
      }
      timePatterns[timeSlot].total++;
      const negativeMoods = ['bad', 'awful', 'sad', 'anxious', 'angry'];
      if (negativeMoods.includes(entry.mood_type)) {
        timePatterns[timeSlot].negative++;
      }
    });

    // Find most stressed time
    let maxStressTime = null;
    let maxStressRatio = 0;
    Object.keys(timePatterns).forEach(slot => {
      const ratio = timePatterns[slot].negative / timePatterns[slot].total;
      if (ratio > maxStressRatio) {
        maxStressRatio = ratio;
        maxStressTime = slot;
      }
    });

    if (maxStressTime && maxStressRatio > 0.3) {
      insights.push({
        type: 'stress_time',
        title: `You seem more stressed during ${maxStressTime}`,
        description: `${Math.round(maxStressRatio * 100)}% of your ${maxStressTime.toLowerCase()} moods are negative.`,
        suggestion: maxStressTime === 'Morning' 
          ? "Try starting your day with 10 minutes of meditation or a light walk."
          : maxStressTime === 'Evening'
          ? "Consider winding down with some breathing exercises or journaling."
          : "Take short breaks and practice mindfulness during this time."
      });
    }

    // Analyze weekday patterns
    const weekdayPatterns = {};
    moodEntries.forEach(entry => {
      const day = new Date(entry.timestamp).toLocaleDateString('en-US', { weekday: 'long' });
      if (!weekdayPatterns[day]) {
        weekdayPatterns[day] = { total: 0, positive: 0 };
      }
      weekdayPatterns[day].total++;
      const positiveMoods = ['great', 'good', 'happy', 'excited', 'calm'];
      if (positiveMoods.includes(entry.mood_type)) {
        weekdayPatterns[day].positive++;
      }
    });

    // Find best weekday
    let bestDay = null;
    let bestRatio = 0;
    Object.keys(weekdayPatterns).forEach(day => {
      const ratio = weekdayPatterns[day].positive / weekdayPatterns[day].total;
      if (ratio > bestRatio && weekdayPatterns[day].total >= 3) {
        bestRatio = ratio;
        bestDay = day;
      }
    });

    if (bestDay) {
      insights.push({
        type: 'best_day',
        title: `Your mood is best on ${bestDay}s`,
        description: `${Math.round(bestRatio * 100)}% of your moods on ${bestDay}s are positive.`,
        suggestion: "Try to identify what makes these days special and incorporate those activities into other days."
      });
    }

    // Analyze negative keywords in notes
    const negativeKeywords = ['stress', 'stressed', 'tired', 'exhausted', 'fight', 'angry', 'sad', 'anxious', 'worried', 'frustrated'];
    const keywordCounts = {};
    moodEntries.forEach(entry => {
      if (entry.note) {
        const noteLower = entry.note.toLowerCase();
        negativeKeywords.forEach(keyword => {
          if (noteLower.includes(keyword)) {
            keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
          }
        });
      }
    });

    const topKeyword = Object.keys(keywordCounts).length > 0 
      ? Object.keys(keywordCounts).reduce((a, b) => 
          keywordCounts[a] > keywordCounts[b] ? a : b
        )
      : null;

    if (topKeyword && keywordCounts[topKeyword] >= 2) {
      insights.push({
        type: 'negative_keywords',
        title: `"${topKeyword}" appears frequently in your notes`,
        description: `You've mentioned "${topKeyword}" ${keywordCounts[topKeyword]} times in your mood entries.`,
        suggestion: "Consider what triggers this feeling and explore coping strategies like deep breathing or talking to someone."
      });
    }

    // Mood-based habit suggestions
    const recentMoods = moodEntries.slice(0, 10);
    const recentNegativeCount = recentMoods.filter(e => 
      ['bad', 'awful', 'sad', 'anxious', 'angry'].includes(e.mood_type)
    ).length;

    if (recentNegativeCount >= 5) {
      suggestions.push({
        mood: 'negative',
        title: "Go for a 15-minute walk",
        description: "Physical activity can help improve your mood and reduce stress.",
        emoji: "🚶"
      });
      suggestions.push({
        mood: 'negative',
        title: "Try breathing exercise",
        description: "Practice 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s.",
        emoji: "🧘"
      });
    }

    const recentAnxious = recentMoods.filter(e => e.mood_type === 'anxious').length;
    if (recentAnxious >= 3) {
      suggestions.push({
        mood: 'anxious',
        title: "Practice mindfulness meditation",
        description: "Take 10 minutes to focus on your breath and be present.",
        emoji: "🧘‍♀️"
      });
    }

    const recentGreat = recentMoods.filter(e => ['great', 'good', 'happy', 'excited'].includes(e.mood_type)).length;
    if (recentGreat >= 5) {
      suggestions.push({
        mood: 'positive',
        title: "Write one thing you're grateful for",
        description: "Gratitude practice can help maintain positive moods.",
        emoji: "🙏"
      });
    }

    res.json({
      insights,
      suggestions,
      totalEntries: moodEntries.length
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to update streaks and achievements
const updateStreaksAndAchievements = async () => {
  try {
    let settings = await UserSettings.findOne({ id: 'default_user' });
    if (!settings) {
      settings = await UserSettings.create({ id: 'default_user' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const lastMoodDate = settings.last_mood_date ? new Date(settings.last_mood_date) : null;
    if (lastMoodDate) {
      lastMoodDate.setHours(0, 0, 0, 0);
    }

    // Calculate streak
    if (!lastMoodDate || lastMoodDate.getTime() === yesterday.getTime()) {
      // Continue streak
      settings.current_streak += 1;
    } else if (lastMoodDate.getTime() === today.getTime()) {
      // Already logged today, don't increment
    } else {
      // Streak broken
      if (settings.current_streak > settings.longest_streak) {
        settings.longest_streak = settings.current_streak;
      }
      settings.current_streak = 1;
    }

    settings.total_moods_logged += 1;
    settings.last_mood_date = today;
    await settings.save();

    // Check for achievements
    await checkAndUnlockAchievements(settings);
  } catch (error) {
    console.error('Error updating streaks:', error);
  }
};

// Check and unlock achievements
const checkAndUnlockAchievements = async (settings) => {
  const achievements = [
    { id: 'streak_7', name: 'Consistency King', emoji: '🔥', description: '7-day streak completed!', condition: async () => settings.current_streak >= 7 },
    { id: 'streak_30', name: 'Streak Master', emoji: '⭐', description: '30-day streak completed!', condition: async () => settings.current_streak >= 30 },
    { id: 'moods_20', name: 'Mood Logger', emoji: '📝', description: 'You logged mood 20 times!', condition: async () => settings.total_moods_logged >= 20 },
    { id: 'moods_100', name: 'Mood Master', emoji: '🎯', description: 'You logged mood 100 times!', condition: async () => settings.total_moods_logged >= 100 },
    { id: 'calm_master', name: 'Calm Master', emoji: '🌟', description: 'Logged 10 calm moods', condition: async () => {
      const calmCount = await MoodEntry.countDocuments({ mood_type: 'calm' });
      return calmCount >= 10;
    }},
    { id: 'happy_hero', name: 'Happy Hero', emoji: '😄', description: 'Logged 20 positive moods', condition: async () => {
      const positiveMoods = ['great', 'good', 'happy', 'excited'];
      const count = await MoodEntry.countDocuments({ mood_type: { $in: positiveMoods } });
      return count >= 20;
    }}
  ];

  for (const achievement of achievements) {
    try {
      const exists = await Achievement.findOne({ badge_id: achievement.id });
      if (!exists) {
        const conditionMet = await achievement.condition();
        
        if (conditionMet) {
          await Achievement.create({
            id: uuidv4(),
            badge_id: achievement.id,
            badge_name: achievement.name,
            badge_emoji: achievement.emoji,
            description: achievement.description
          });
        }
      }
    } catch (err) {
      console.error(`Error checking achievement ${achievement.id}:`, err);
    }
  }
};

// @desc    Get streaks and achievements
// @route   GET /api/achievements
// @access  Public
const getAchievements = async (req, res, next) => {
  try {
    let settings = await UserSettings.findOne({ id: 'default_user' });
    if (!settings) {
      settings = await UserSettings.create({ id: 'default_user' });
    }

    const achievements = await Achievement.find({}).sort({ unlocked_at: -1 }).lean();
    const formattedAchievements = achievements.map(a => ({
      ...a,
      unlocked_at: a.unlocked_at ? new Date(a.unlocked_at).toISOString() : null
    }));

    res.json({
      current_streak: settings.current_streak,
      longest_streak: settings.longest_streak,
      total_moods_logged: settings.total_moods_logged,
      achievements: formattedAchievements
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get activity correlation
// @route   GET /api/moods/activity-correlation
// @access  Public
const getActivityCorrelation = async (req, res, next) => {
  try {
    const moodEntries = await MoodEntry.find({ activity: { $ne: null, $exists: true } })
      .limit(1000)
      .lean();

    if (!moodEntries || moodEntries.length === 0) {
      return res.json([]);
    }

    const activityStats = {};
    const moodScores = {
      'great': 100, 'good': 80, 'happy': 85, 'excited': 90, 'calm': 75,
      'okay': 50, 'sad': 30, 'bad': 20, 'anxious': 25, 'angry': 15, 'awful': 10
    };

    moodEntries.forEach(entry => {
      if (!activityStats[entry.activity]) {
        activityStats[entry.activity] = { total: 0, sum: 0, moods: [] };
      }
      const score = moodScores[entry.mood_type] || 50;
      activityStats[entry.activity].total += 1;
      activityStats[entry.activity].sum += score;
      activityStats[entry.activity].moods.push(entry.mood_type);
    });

    const correlations = Object.keys(activityStats).map(activity => {
      const avg = activityStats[activity].sum / activityStats[activity].total;
      return {
        activity,
        average_mood_score: Math.round(avg),
        entries: activityStats[activity].total,
        mood_distribution: activityStats[activity].moods.reduce((acc, mood) => {
          acc[mood] = (acc[mood] || 0) + 1;
          return acc;
        }, {})
      };
    }).sort((a, b) => b.average_mood_score - a.average_mood_score);

    res.json(correlations);
  } catch (error) {
    next(error);
  }
};

// @desc    Get quotes and affirmations
// @route   GET /api/quotes
// @access  Public
const getQuotes = async (req, res, next) => {
  try {
    const { mood_type } = req.query;
    
    const quotes = {
      'great': [
        { text: "You're doing amazing! Keep shining! ✨", author: "Mood Tracker" },
        { text: "Every day is a fresh start. Make it count! 🌟", author: "Mood Tracker" },
        { text: "Your positive energy is contagious! 😊", author: "Mood Tracker" }
      ],
      'good': [
        { text: "Small steps lead to big changes. Keep going! 💪", author: "Mood Tracker" },
        { text: "You're on the right track! 🎯", author: "Mood Tracker" },
        { text: "Progress, not perfection. You're doing great! 🌈", author: "Mood Tracker" }
      ],
      'sad': [
        { text: "It's okay to not be okay. You're stronger than you know. 💙", author: "Mood Tracker" },
        { text: "This feeling is temporary. Brighter days are ahead. ☀️", author: "Mood Tracker" },
        { text: "You've survived 100% of your bad days. Keep going! 💪", author: "Mood Tracker" }
      ],
      'anxious': [
        { text: "Take a deep breath. You've got this. 🧘", author: "Mood Tracker" },
        { text: "Anxiety is temporary. Your strength is permanent. 💪", author: "Mood Tracker" },
        { text: "Focus on what you can control. Let go of the rest. 🌸", author: "Mood Tracker" }
      ],
      'bad': [
        { text: "Tough times don't last, but tough people do. 💪", author: "Mood Tracker" },
        { text: "You're allowed to have bad days. Tomorrow is a new start. 🌅", author: "Mood Tracker" },
        { text: "This too shall pass. You're resilient! 🌈", author: "Mood Tracker" }
      ],
      'angry': [
        { text: "Your feelings are valid. Take time to process them. 💭", author: "Mood Tracker" },
        { text: "Channel this energy into something positive. You can do it! ⚡", author: "Mood Tracker" },
        { text: "It's okay to feel angry. What matters is how you respond. 🌸", author: "Mood Tracker" }
      ],
      'default': [
        { text: "You're exactly where you need to be. Trust the process. 🌟", author: "Mood Tracker" },
        { text: "Every emotion is valid. Honor your feelings. 💙", author: "Mood Tracker" },
        { text: "Self-awareness is the first step to growth. Keep tracking! 📊", author: "Mood Tracker" }
      ]
    };

    const moodQuotes = quotes[mood_type] || quotes['default'];
    const randomQuote = moodQuotes[Math.floor(Math.random() * moodQuotes.length)];

    res.json(randomQuote);
  } catch (error) {
    next(error);
  }
};

// @desc    Get weather data for mood correlation
// @route   GET /api/weather
// @access  Public
const getWeather = async (req, res, next) => {
  try {
    const { lat, lon } = req.query;
    
    // Using wttr.in free API (no key required) or OpenWeatherMap
    let weatherData = null;
    
    // Try wttr.in first (free, no API key needed)
    if (lat && lon) {
      try {
        const wttrUrl = `https://wttr.in/?format=j1&lat=${lat}&lon=${lon}`;
        const wttrResponse = await axios.get(wttrUrl, { timeout: 5000 });
        if (wttrResponse.data && wttrResponse.data.current_condition) {
          const current = wttrResponse.data.current_condition[0];
          const location = wttrResponse.data.nearest_area[0];
          weatherData = {
            main: current.weatherDesc[0].value,
            description: current.weatherDesc[0].value,
            temp: parseFloat(current.temp_C),
            feels_like: parseFloat(current.FeelsLikeC),
            humidity: parseFloat(current.humidity),
            city: location.areaName[0].value || 'Unknown'
          };
        }
      } catch (wttrError) {
        console.log('wttr.in failed, trying OpenWeatherMap...');
      }
    }
    
    // Fallback to OpenWeatherMap if wttr.in fails or no lat/lon
    if (!weatherData) {
      const API_KEY = process.env.WEATHER_API_KEY;
      if (API_KEY && API_KEY !== 'demo_key') {
        try {
          const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat || 28.6139}&lon=${lon || 77.2090}&appid=${API_KEY}&units=metric`;
          const response = await axios.get(url, { timeout: 5000 });
          weatherData = {
            main: response.data.weather[0].main,
            description: response.data.weather[0].description,
            temp: response.data.main.temp,
            feels_like: response.data.main.feels_like,
            humidity: response.data.main.humidity,
            city: response.data.name
          };
        } catch (owmError) {
          console.error('OpenWeatherMap error:', owmError.message);
        }
      }
    }
    
    // If still no data, try IP-based location
    if (!weatherData) {
      try {
        const ipUrl = `https://wttr.in/?format=j1`;
        const ipResponse = await axios.get(ipUrl, { timeout: 5000 });
        if (ipResponse.data && ipResponse.data.current_condition) {
          const current = ipResponse.data.current_condition[0];
          const location = ipResponse.data.nearest_area[0];
          weatherData = {
            main: current.weatherDesc[0].value,
            description: current.weatherDesc[0].value,
            temp: parseFloat(current.temp_C),
            feels_like: parseFloat(current.FeelsLikeC),
            humidity: parseFloat(current.humidity),
            city: location.areaName[0].value || 'Your Location'
          };
        }
      } catch (ipError) {
        console.error('IP-based weather failed:', ipError.message);
      }
    }
    
    if (weatherData) {
      res.json(weatherData);
    } else {
      // Return 200 with message instead of 503 to avoid frontend errors
      res.json({ 
        error: 'Weather service unavailable',
        message: 'Unable to fetch weather data. Please try again later.',
        unavailable: true
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get weather vs mood correlation
// @route   GET /api/moods/weather-correlation
// @access  Public
const getWeatherCorrelation = async (req, res, next) => {
  try {
    const moodEntries = await MoodEntry.find({ weather: { $ne: null, $exists: true } })
      .sort({ timestamp: -1 })
      .limit(1000)
      .lean();

    if (!moodEntries || moodEntries.length === 0) {
      return res.json([]);
    }

    const weatherStats = {};
    
    moodEntries.forEach(entry => {
      if (!weatherStats[entry.weather]) {
        weatherStats[entry.weather] = {
          total: 0,
          moods: {},
          avg_temp: 0,
          temp_sum: 0
        };
      }
      weatherStats[entry.weather].total += 1;
      weatherStats[entry.weather].moods[entry.mood_type] = (weatherStats[entry.weather].moods[entry.mood_type] || 0) + 1;
      if (entry.weather_temp) {
        weatherStats[entry.weather].temp_sum += entry.weather_temp;
      }
    });

    const correlations = Object.keys(weatherStats).map(weather => {
      const stats = weatherStats[weather];
      return {
        weather,
        total_entries: stats.total,
        mood_distribution: stats.moods,
        avg_temp: stats.temp_sum > 0 ? (stats.temp_sum / stats.total).toFixed(1) : null
      };
    });

    res.json(correlations);
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood-based music/meditation suggestions
// @route   GET /api/moods/music-suggestions
// @access  Public
const getMusicSuggestions = async (req, res, next) => {
  try {
    const { mood_type } = req.query;
    
    const suggestions = {
      'sad': [
        { type: 'music', title: 'Uplifting Pop Playlist', description: 'Feel-good songs to lift your spirits', link: 'https://open.spotify.com/playlist/37i9dQZF1DX3rxVfibe1L0', emoji: '🎵' },
        { type: 'music', title: 'Happy Beats', description: 'Energetic music to boost your mood', link: 'https://open.spotify.com/playlist/37i9dQZF1DXdPec7aLT6C0', emoji: '🎶' },
        { type: 'meditation', title: 'Gratitude Meditation', description: '5-minute guided meditation on gratitude', link: 'https://www.youtube.com/results?search_query=gratitude+meditation+5+minutes', emoji: '🧘' }
      ],
      'anxious': [
        { type: 'meditation', title: 'Breathing Exercise', description: '4-7-8 breathing technique for calm', link: 'https://www.youtube.com/results?search_query=478+breathing+exercise', emoji: '💨' },
        { type: 'music', title: 'Calm Instrumental', description: 'Peaceful instrumental music', link: 'https://open.spotify.com/playlist/37i9dQZF1DX4TnpT6vw5rE', emoji: '🎼' },
        { type: 'meditation', title: 'Mindfulness Meditation', description: '10-minute mindfulness session', link: 'https://www.youtube.com/results?search_query=mindfulness+meditation+10+minutes', emoji: '🧘‍♀️' }
      ],
      'angry': [
        { type: 'music', title: 'Calming Classical', description: 'Soothing classical music', link: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3x8J', emoji: '🎻' },
        { type: 'meditation', title: 'Anger Release Meditation', description: 'Guided meditation for releasing anger', link: 'https://www.youtube.com/results?search_query=anger+release+meditation', emoji: '🧘' },
        { type: 'music', title: 'Nature Sounds', description: 'Relaxing nature sounds', link: 'https://open.spotify.com/playlist/37i9dQZF1DX4u5NhsE92CQ', emoji: '🌿' }
      ],
      'bad': [
        { type: 'music', title: 'Motivational Songs', description: 'Songs to inspire and motivate', link: 'https://open.spotify.com/playlist/37i9dQZF1DX76Wlfd45A8L', emoji: '💪' },
        { type: 'meditation', title: 'Self-Compassion Practice', description: 'Be kind to yourself', link: 'https://www.youtube.com/results?search_query=self+compassion+meditation', emoji: '💝' }
      ],
      'awful': [
        { type: 'meditation', title: 'Deep Relaxation', description: 'Full body relaxation meditation', link: 'https://www.youtube.com/results?search_query=deep+relaxation+meditation', emoji: '🛁' },
        { type: 'music', title: 'Healing Sounds', description: 'Therapeutic music for emotional healing', link: 'https://open.spotify.com/playlist/37i9dQZF1DX6J5NfMJS675', emoji: '🎵' }
      ],
      'great': [
        { type: 'music', title: 'Celebration Playlist', description: 'Keep the good vibes going!', link: 'https://open.spotify.com/playlist/37i9dQZF1DX76Wlfd45A8L', emoji: '🎉' }
      ],
      'happy': [
        { type: 'music', title: 'Feel-Good Hits', description: 'Songs to maintain your happiness', link: 'https://open.spotify.com/playlist/37i9dQZF1DX3rxVfibe1L0', emoji: '😊' }
      ],
      'excited': [
        { type: 'music', title: 'High Energy Mix', description: 'Channel your excitement!', link: 'https://open.spotify.com/playlist/37i9dQZF1DX76Wlfd45A8L', emoji: '⚡' }
      ],
      'calm': [
        { type: 'music', title: 'Ambient Sounds', description: 'Maintain your peaceful state', link: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3x8J', emoji: '☮️' }
      ],
      'default': [
        { type: 'music', title: 'Chill Vibes', description: 'Relaxing music for any mood', link: 'https://open.spotify.com/playlist/37i9dQZF1DX4TnpT6vw5rE', emoji: '🎵' }
      ]
    };

    const moodSuggestions = suggestions[mood_type] || suggestions['default'];
    res.json({ suggestions: moodSuggestions });
  } catch (error) {
    next(error);
  }
};

// @desc    Get positive messages based on mood
// @route   GET /api/moods/positive-messages
// @access  Public
const getPositiveMessages = async (req, res, next) => {
  try {
    const { mood_type } = req.query;
    
    const messages = {
      'sad': [
        { text: "यह दुख भी गुजर जाएगा। आप मजबूत हैं! 💪", type: "lesson" },
        { text: "हर बादल के पीछे सूरज छुपा होता है। बेहतर दिन आने वाले हैं! ☀️", type: "thought" },
        { text: "आपने अब तक 100% बुरे दिनों को पार किया है। आप कर सकते हैं! 🌈", type: "habit" }
      ],
      'anxious': [
        { text: "गहरी सांस लें। आप इसे संभाल सकते हैं। 🧘", type: "habit" },
        { text: "चिंता अस्थायी है, आपकी ताकत स्थायी है। 💪", type: "lesson" },
        { text: "जो आप नियंत्रित कर सकते हैं, उस पर ध्यान दें। बाकी को जाने दें। 🌸", type: "thought" }
      ],
      'bad': [
        { text: "कठिन समय टिकते नहीं, लेकिन मजबूत लोग टिकते हैं। 💪", type: "lesson" },
        { text: "बुरे दिन होना ठीक है। कल एक नई शुरुआत है। 🌅", type: "thought" },
        { text: "यह भी गुजर जाएगा। आप लचीले हैं! 🌈", type: "habit" }
      ],
      'awful': [
        { text: "आपको अपने साथ दयालु होने की अनुमति है। आप अपना सर्वश्रेष्ठ कर रहे हैं। 💝", type: "thought" },
        { text: "मदद मांगने में कोई शर्म नहीं है। किसी भरोसेमंद व्यक्ति से बात करें। 🤗", type: "habit" },
        { text: "हर रात के बाद एक नया सवेरा आता है। ☀️", type: "lesson" }
      ],
      'angry': [
        { text: "आपकी भावनाएं वैध हैं। उन्हें संसाधित करने का समय लें। 💭", type: "thought" },
        { text: "इस ऊर्जा को कुछ सकारात्मक में बदलें। आप कर सकते हैं! ⚡", type: "habit" },
        { text: "गुस्सा महसूस करना ठीक है। मायने रखता है कि आप कैसे प्रतिक्रिया देते हैं। 🌸", type: "lesson" }
      ],
      'great': [
        { text: "आप शानदार कर रहे हैं! चमकते रहें! ✨", type: "thought" },
        { text: "हर दिन एक नई शुरुआत है। इसे गिनें! 🌟", type: "habit" }
      ],
      'good': [
        { text: "छोटे कदम बड़े बदलाव लाते हैं। चलते रहें! 💪", type: "lesson" },
        { text: "आप सही रास्ते पर हैं! 🎯", type: "thought" }
      ],
      'happy': [
        { text: "आपकी सकारात्मक ऊर्जा संक्रामक है! 😊", type: "thought" },
        { text: "इस खुशी को दूसरों के साथ साझा करें! 🌈", type: "habit" }
      ],
      'excited': [
        { text: "इस ऊर्जा को कार्रवाई में बदलें! ⚡", type: "habit" },
        { text: "अपनी उत्सुकता साझा करें! 🎉", type: "thought" }
      ],
      'calm': [
        { text: "इस शांति को बनाए रखें। ☮️", type: "habit" },
        { text: "आभार का अभ्यास करें। 🙏", type: "thought" }
      ],
      'okay': [
        { text: "एक छोटी सकारात्मक कार्रवाई आज़माएं। ✨", type: "habit" },
        { text: "थोड़ी सी चलने से मदद मिल सकती है। 🚶", type: "thought" }
      ],
      'default': [
        { text: "आप वहीं हैं जहाँ होने चाहिए। प्रक्रिया पर भरोसा करें। 🌟", type: "thought" },
        { text: "हर भावना वैध है। अपनी भावनाओं का सम्मान करें। 💙", type: "lesson" }
      ]
    };

    const moodMessages = messages[mood_type] || messages['default'];
    const randomMessage = moodMessages[Math.floor(Math.random() * moodMessages.length)];
    res.json(randomMessage);
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};

