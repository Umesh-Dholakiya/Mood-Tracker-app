const mongoose = require('mongoose');

const userSettingsSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    default: 'default_user'
  },
  reminders_enabled: {
    type: Boolean,
    default: true
  },
  reminder_time: {
    type: String,
    default: '20:00'
  },
  last_reminder_date: {
    type: Date,
    default: null
  },
  last_mood_date: {
    type: Date,
    default: null
  },
  current_streak: {
    type: Number,
    default: 0
  },
  longest_streak: {
    type: Number,
    default: 0
  },
  total_moods_logged: {
    type: Number,
    default: 0
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'user_settings',
  versionKey: false,
  timestamps: false
});

userSettingsSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    if (ret.last_reminder_date) {
      ret.last_reminder_date = new Date(ret.last_reminder_date).toISOString();
    }
    if (ret.last_mood_date) {
      ret.last_mood_date = new Date(ret.last_mood_date).toISOString();
    }
    if (ret.updated_at) {
      ret.updated_at = new Date(ret.updated_at).toISOString();
    }
    return ret;
  }
});

const UserSettings = mongoose.model('UserSettings', userSettingsSchema);

module.exports = UserSettings;

