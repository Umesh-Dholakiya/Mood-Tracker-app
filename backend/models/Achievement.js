const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const achievementSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    default: () => uuidv4()
  },
  badge_id: {
    type: String,
    required: true
  },
  badge_name: {
    type: String,
    required: true
  },
  badge_emoji: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  unlocked_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'achievements',
  versionKey: false,
  timestamps: false
});

achievementSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    if (ret.unlocked_at) {
      ret.unlocked_at = new Date(ret.unlocked_at).toISOString();
    }
    return ret;
  }
});

achievementSchema.index({ badge_id: 1 });

const Achievement = mongoose.model('Achievement', achievementSchema);

module.exports = Achievement;

