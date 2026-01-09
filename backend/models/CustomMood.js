const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const customMoodSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    default: () => uuidv4()
  },
  name: {
    type: String,
    required: true
  },
  emoji: {
    type: String,
    required: true
  },
  color: {
    type: String,
    default: '#8b5cf6'
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'custom_moods',
  versionKey: false,
  timestamps: false
});

customMoodSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    if (ret.created_at) {
      ret.created_at = new Date(ret.created_at).toISOString();
    }
    return ret;
  }
});

const CustomMood = mongoose.model('CustomMood', customMoodSchema);

module.exports = CustomMood;

