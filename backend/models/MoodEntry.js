const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// Mood Entry Schema
const moodEntrySchema = new mongoose.Schema({
  id: { 
    type: String, 
    required: true, 
    unique: true, 
    default: () => uuidv4() 
  },
  mood_type: { 
    type: String, 
    required: true
  },
  mood_emoji: { 
    type: String, 
    required: true 
  },
  note: { 
    type: String, 
    default: null 
  },
  activity: {
    type: String,
    default: null
  },
  photo_url: {
    type: String,
    default: null
  },
  weather: {
    type: String,
    default: null
  },
  weather_temp: {
    type: Number,
    default: null
  },
  positive_message: {
    type: String,
    default: null
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  collection: 'mood_entries',
  versionKey: false,
  timestamps: false
});

// Remove _id from output and ensure proper serialization
moodEntrySchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    // Ensure timestamp is serialized as ISO string
    if (ret.timestamp) {
      ret.timestamp = new Date(ret.timestamp).toISOString();
    }
    return ret;
  }
});

// Index for faster queries (id already has unique index, so only timestamp needed)
moodEntrySchema.index({ timestamp: -1 });

const MoodEntry = mongoose.model('MoodEntry', moodEntrySchema);

module.exports = MoodEntry;

