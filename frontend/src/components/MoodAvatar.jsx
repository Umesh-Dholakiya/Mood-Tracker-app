import { useState, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MoodAvatar = ({ currentMood, size = 'large' }) => {
  const [avatarState, setAvatarState] = useState('neutral');
  const [recentMood, setRecentMood] = useState(null);

  useEffect(() => {
    fetchRecentMood();
  }, []);

  useEffect(() => {
    if (currentMood) {
      updateAvatarState(currentMood.type);
    }
  }, [currentMood]);

  const fetchRecentMood = async () => {
    try {
      const response = await axios.get(`${API}/moods`);
      if (response.data && response.data.length > 0) {
        const latest = response.data[0];
        setRecentMood(latest);
        updateAvatarState(latest.mood_type);
      }
    } catch (error) {
      console.error("Error fetching recent mood:", error);
    }
  };

  const updateAvatarState = (moodType) => {
    const stateMap = {
      'great': 'happy',
      'good': 'happy',
      'happy': 'happy',
      'excited': 'excited',
      'calm': 'calm',
      'okay': 'neutral',
      'sad': 'sad',
      'bad': 'sad',
      'awful': 'sad',
      'anxious': 'worried',
      'angry': 'angry'
    };
    setAvatarState(stateMap[moodType] || 'neutral');
  };

  const sizeClasses = {
    small: 'w-16 h-16 text-4xl',
    medium: 'w-24 h-24 text-5xl',
    large: 'w-32 h-32 text-7xl',
    xlarge: 'w-48 h-48 text-9xl'
  };

  const getAvatarEmoji = () => {
    const avatars = {
      'happy': { emoji: '😊', animation: 'animate-bounce' },
      'excited': { emoji: '🤩', animation: 'animate-pulse' },
      'calm': { emoji: '😌', animation: 'animate-pulse' },
      'neutral': { emoji: '😐', animation: '' },
      'sad': { emoji: '😢', animation: 'animate-pulse' },
      'worried': { emoji: '😰', animation: 'animate-pulse' },
      'angry': { emoji: '😠', animation: 'animate-bounce' }
    };
    return avatars[avatarState] || avatars['neutral'];
  };

  const avatar = getAvatarEmoji();

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-orange-200 via-pink-200 to-purple-200 flex items-center justify-center shadow-lg border-4 border-white ${avatar.animation}`}
      >
        <span>{avatar.emoji}</span>
      </div>
      {recentMood && (
        <div className="mt-2 text-center">
          <p className="text-xs text-gray-600">
            {recentMood.mood_emoji} {recentMood.mood_type}
          </p>
        </div>
      )}
    </div>
  );
};

export default MoodAvatar;

