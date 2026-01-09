import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Zap, Coffee, MessageCircle } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MoodPet = ({ currentMood, onMoodLog }) => {
  const [petState, setPetState] = useState('happy');
  const [petEnergy, setPetEnergy] = useState(100);
  const [petMessage, setPetMessage] = useState('');
  const [lastMoodDate, setLastMoodDate] = useState(null);
  const [petAnimation, setPetAnimation] = useState('idle');

  useEffect(() => {
    checkLastMoodDate();
    const interval = setInterval(() => {
      checkLastMoodDate();
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (currentMood) {
      reactToMood(currentMood.type);
    }
  }, [currentMood]);

  const checkLastMoodDate = async () => {
    try {
      const response = await axios.get(`${API}/moods`);
      if (response.data && response.data.length > 0) {
        const latest = response.data[0];
        const lastDate = new Date(latest.timestamp);
        const now = new Date();
        const hoursSince = (now - lastDate) / (1000 * 60 * 60);
        
        setLastMoodDate(lastDate);
        
        // Energy decreases if no mood logged in 24 hours
        if (hoursSince > 24) {
          const energyLoss = Math.min(50, Math.floor(hoursSince / 24) * 10);
          setPetEnergy(Math.max(0, 100 - energyLoss));
          setPetState('tired');
          setPetMessage('मुझे आपकी जरूरत है! कृपया अपना mood log करें... 😴');
        } else {
          setPetEnergy(100);
        }
      } else {
        setPetState('sad');
        setPetEnergy(50);
        setPetMessage('नमस्ते! मैं आपका Mood Pet हूं। अपना पहला mood log करें! 🐾');
      }
    } catch (error) {
      console.error("Error checking mood:", error);
    }
  };

  const reactToMood = (moodType) => {
    const reactions = {
      'great': {
        state: 'happy',
        animation: 'dance',
        message: 'वाह! आप बहुत खुश हैं! मैं भी खुश हूं! 🎉💃',
        energy: 100
      },
      'good': {
        state: 'happy',
        animation: 'bounce',
        message: 'अच्छा! आप अच्छा महसूस कर रहे हैं! 😊',
        energy: 100
      },
      'happy': {
        state: 'happy',
        animation: 'dance',
        message: 'खुशी देखकर मैं भी खुश हूं! 🎊',
        energy: 100
      },
      'excited': {
        state: 'excited',
        animation: 'jump',
        message: 'वाह! मैं भी उत्साहित हूं! ⚡🎉',
        energy: 100
      },
      'calm': {
        state: 'calm',
        animation: 'float',
        message: 'शांति महसूस कर रहे हैं? मैं भी शांत हूं। ☮️',
        energy: 90
      },
      'okay': {
        state: 'neutral',
        animation: 'idle',
        message: 'ठीक है, सब ठीक हो जाएगा। 💙',
        energy: 80
      },
      'sad': {
        state: 'sad',
        animation: 'sad',
        message: 'मुझे दुख है कि आप दुखी हैं। मैं यहां हूं आपके लिए। 💙 सब ठीक हो जाएगा।',
        energy: 70
      },
      'anxious': {
        state: 'worried',
        animation: 'shake',
        message: 'चिंता न करें। गहरी सांस लें। मैं आपके साथ हूं। 🧘💙',
        energy: 60
      },
      'bad': {
        state: 'sad',
        animation: 'sad',
        message: 'बुरे दिन भी गुजर जाते हैं। आप मजबूत हैं! 💪',
        energy: 50
      },
      'awful': {
        state: 'sad',
        animation: 'cry',
        message: 'मैं यहां हूं आपके लिए। कृपया किसी से बात करें। 🤗💙',
        energy: 40
      },
      'angry': {
        state: 'angry',
        animation: 'shake',
        message: 'गुस्सा महसूस करना ठीक है। गहरी सांस लें। 🌸',
        energy: 60
      }
    };

    const reaction = reactions[moodType] || reactions['okay'];
    setPetState(reaction.state);
    setPetAnimation(reaction.animation);
    setPetMessage(reaction.message);
    setPetEnergy(reaction.energy);
    
    // Reset animation after 3 seconds
    setTimeout(() => {
      if (reaction.animation !== 'idle') {
        setPetAnimation('idle');
      }
    }, 3000);
  };

  const getPetEmoji = () => {
    const emojis = {
      'happy': '😊',
      'excited': '🤩',
      'calm': '😌',
      'neutral': '😐',
      'sad': '😢',
      'worried': '😰',
      'angry': '😠',
      'tired': '😴'
    };
    return emojis[petState] || '😊';
  };

  const getAnimationClass = () => {
    const animations = {
      'dance': 'animate-bounce',
      'bounce': 'animate-bounce',
      'jump': 'animate-pulse',
      'float': 'animate-pulse',
      'idle': '',
      'sad': 'animate-pulse',
      'shake': 'animate-pulse',
      'cry': 'animate-pulse'
    };
    return animations[petAnimation] || '';
  };

  const feedPet = () => {
    if (petEnergy < 100) {
      setPetEnergy(Math.min(100, petEnergy + 20));
      setPetMessage('धन्यवाद! मुझे ऊर्जा मिली! 🍎💪');
      toast.success('Pet को feed किया गया!');
      setTimeout(() => {
        if (!currentMood) {
          setPetMessage('अपना mood log करें ताकि मैं आपके साथ रह सकूं! 💙');
        }
      }, 2000);
    } else {
      toast.info('Pet पहले से ही full energy पर है!');
    }
  };

  const encourageMoodLog = () => {
    setPetMessage('कृपया अपना mood log करें! मैं आपका इंतजार कर रहा हूं! 📝💙');
    if (onMoodLog) {
      onMoodLog();
    }
  };

  return (
    <Card className="border-0 shadow-xl bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 overflow-hidden">
      <CardContent className="p-6">
        <div className="text-center">
          <h3 className="text-xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Your Mood Pet
          </h3>
          
          {/* Pet Display */}
          <div className="relative mb-4">
            <div className={`text-8xl ${getAnimationClass()} transition-all duration-300`}>
              {getPetEmoji()}
            </div>
            
            {/* Energy Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Zap className={`w-4 h-4 ${petEnergy > 50 ? 'text-yellow-500' : 'text-gray-400'}`} />
                <span className="text-sm font-medium text-gray-700">Energy: {petEnergy}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    petEnergy > 70 ? 'bg-green-500' : petEnergy > 40 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${petEnergy}%` }}
                />
              </div>
            </div>
          </div>

          {/* Pet Message */}
          {petMessage && (
            <div className="mb-4 p-3 rounded-xl bg-white/80 backdrop-blur-sm border-2 border-purple-200">
              <div className="flex items-start gap-2">
                <MessageCircle className="w-5 h-5 text-purple-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700 text-left">{petMessage}</p>
              </div>
            </div>
          )}

          {/* Pet Actions */}
          <div className="flex gap-2 justify-center">
            <Button
              onClick={feedPet}
              variant="outline"
              size="sm"
              className="bg-white/80 hover:bg-white"
              disabled={petEnergy >= 100}
            >
              <Coffee className="w-4 h-4 mr-1" />
              Feed
            </Button>
            <Button
              onClick={encourageMoodLog}
              variant="outline"
              size="sm"
              className="bg-white/80 hover:bg-white"
            >
              Log Mood
            </Button>
          </div>

          {/* Pet Status */}
          <div className="mt-4 text-xs text-gray-500">
            {lastMoodDate ? (
              <p>Last mood: {new Date(lastMoodDate).toLocaleDateString()}</p>
            ) : (
              <p>No mood logged yet</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MoodPet;

