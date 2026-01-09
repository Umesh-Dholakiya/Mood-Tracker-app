import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Sparkles, Smile, Camera, Activity, Plus, X, Quote, Mic, Cloud, Music, Headphones, WifiOff } from "lucide-react";
import MoodAvatar from "@/components/MoodAvatar";
import { saveMoodOffline, addToSyncQueue, isOnline, syncOfflineMoods } from "@/utils/offlineStorage";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BASIC_MOODS = [
  { type: "great", emoji: "😄", label: "Great", color: "#10b981" },
  { type: "good", emoji: "🙂", label: "Good", color: "#3b82f6" },
  { type: "okay", emoji: "😐", label: "Okay", color: "#f59e0b" },
  { type: "bad", emoji: "😔", label: "Bad", color: "#ef4444" },
  { type: "awful", emoji: "😢", label: "Awful", color: "#7f1d1d" },
];

const EXTENDED_MOODS = [
  { type: "happy", emoji: "😊", label: "Happy", color: "#fbbf24" },
  { type: "sad", emoji: "😢", label: "Sad", color: "#60a5fa" },
  { type: "anxious", emoji: "😰", label: "Anxious", color: "#c084fc" },
  { type: "excited", emoji: "🤩", label: "Excited", color: "#fb923c" },
  { type: "calm", emoji: "😌", label: "Calm", color: "#86efac" },
  { type: "angry", emoji: "😠", label: "Angry", color: "#dc2626" },
];

const ACTIVITIES = [
  "Work", "Gym", "Friends", "Study", "Family", "Exercise", "Shopping", 
  "Cooking", "Reading", "Gaming", "Travel", "Rest", "Social", "Alone"
];

const MoodLogger = () => {
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [customEmoji, setCustomEmoji] = useState("");
  const [showCustomEmojiPicker, setShowCustomEmojiPicker] = useState(false);
  const [activity, setActivity] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [customMoods, setCustomMoods] = useState([]);
  const [showCustomMoodDialog, setShowCustomMoodDialog] = useState(false);
  const [newCustomMood, setNewCustomMood] = useState({ name: "", emoji: "", color: "#8b5cf6" });
  const [quote, setQuote] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [habitSuggestions, setHabitSuggestions] = useState([]);
  const [positiveMessage, setPositiveMessage] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [weather, setWeather] = useState(null);
  const [musicSuggestions, setMusicSuggestions] = useState([]);
  const [showMusicModal, setShowMusicModal] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Habit suggestions based on mood
  const getHabitSuggestions = (moodType) => {
    const suggestions = {
      'sad': [
        { title: "Go for a 15-minute walk", description: "Physical activity can help improve your mood", emoji: "🚶" },
        { title: "Listen to uplifting music", description: "Music has the power to change your emotional state", emoji: "🎵" },
        { title: "Call a friend", description: "Connecting with loved ones can lift your spirits", emoji: "📞" }
      ],
      'anxious': [
        { title: "Try breathing exercise", description: "Practice 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s", emoji: "🧘" },
        { title: "Practice mindfulness meditation", description: "Take 10 minutes to focus on your breath", emoji: "🧘‍♀️" },
        { title: "Write down your worries", description: "Journaling can help process anxious thoughts", emoji: "✍️" }
      ],
      'bad': [
        { title: "Go for a 15-minute walk", description: "Fresh air and movement can help reset your mood", emoji: "🚶" },
        { title: "Try breathing exercise", description: "Deep breathing can help calm your mind", emoji: "🧘" },
        { title: "Do something creative", description: "Drawing, writing, or crafting can be therapeutic", emoji: "🎨" }
      ],
      'awful': [
        { title: "Take a warm shower or bath", description: "Self-care can help you feel better", emoji: "🛁" },
        { title: "Practice self-compassion", description: "Be kind to yourself - you're doing your best", emoji: "💝" },
        { title: "Reach out for support", description: "Don't hesitate to talk to someone you trust", emoji: "🤗" }
      ],
      'angry': [
        { title: "Take deep breaths", description: "Count to 10 and breathe deeply", emoji: "💨" },
        { title: "Go for a run or exercise", description: "Physical activity can release tension", emoji: "🏃" },
        { title: "Write it out", description: "Express your feelings in writing", emoji: "📝" }
      ],
      'great': [
        { title: "Write one thing you're grateful for", description: "Gratitude practice can help maintain positive moods", emoji: "🙏" },
        { title: "Share your joy with others", description: "Spread positivity to those around you", emoji: "😊" },
        { title: "Do something kind for someone", description: "Acts of kindness amplify happiness", emoji: "💝" }
      ],
      'good': [
        { title: "Write one thing you're grateful for", description: "Gratitude practice strengthens positive feelings", emoji: "🙏" },
        { title: "Plan something fun", description: "Schedule an activity you enjoy", emoji: "📅" }
      ],
      'happy': [
        { title: "Write one thing you're grateful for", description: "Gratitude practice can help maintain positive moods", emoji: "🙏" },
        { title: "Share your happiness", description: "Spread joy to others", emoji: "😊" }
      ],
      'excited': [
        { title: "Channel your energy into action", description: "Use this energy to accomplish something", emoji: "⚡" },
        { title: "Share your excitement", description: "Tell someone about what excites you", emoji: "🎉" }
      ],
      'calm': [
        { title: "Maintain this peace", description: "Continue practices that bring you calm", emoji: "☮️" },
        { title: "Practice gratitude", description: "Reflect on what brings you peace", emoji: "🙏" }
      ],
      'okay': [
        { title: "Try a small positive action", description: "Even small steps can improve your mood", emoji: "✨" },
        { title: "Go for a short walk", description: "A change of scenery can help", emoji: "🚶" }
      ]
    };

    return suggestions[moodType] || [];
  };

  useEffect(() => {
    fetchCustomMoods();
    initializeVoiceRecognition();
    // Fetch weather immediately on page load
    fetchWeather();
    
    // Check online/offline status
    const handleOnline = () => {
      setIsOffline(false);
      syncOfflineMoods(async (entry) => {
        await axios.post(`${API}/moods`, entry);
      }).then(result => {
        if (result.synced > 0) {
          toast.success(`${result.synced} mood(s) synced!`);
        }
      });
    };
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const initializeVoiceRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        detectMoodFromVoice(transcript);
        setIsRecording(false);
      };

      recognitionInstance.onerror = () => {
        setIsRecording(false);
        toast.error("Voice recognition error. Please try again.");
      };

      recognitionInstance.onend = () => {
        setIsRecording(false);
      };

      setRecognition(recognitionInstance);
    }
  };

  const detectMoodFromVoice = (text) => {
    const lowerText = text.toLowerCase();
    const moodKeywords = {
      'great': ['great', 'amazing', 'wonderful', 'excellent', 'fantastic'],
      'good': ['good', 'fine', 'okay', 'alright', 'nice'],
      'happy': ['happy', 'joyful', 'cheerful', 'glad'],
      'sad': ['sad', 'down', 'unhappy', 'depressed', 'blue'],
      'anxious': ['anxious', 'worried', 'nervous', 'stressed', 'stressed'],
      'angry': ['angry', 'mad', 'furious', 'irritated', 'annoyed'],
      'excited': ['excited', 'thrilled', 'pumped', 'energetic'],
      'calm': ['calm', 'peaceful', 'relaxed', 'serene'],
      'bad': ['bad', 'terrible', 'awful', 'horrible'],
      'awful': ['awful', 'terrible', 'horrible', 'worst']
    };

    for (const [moodType, keywords] of Object.entries(moodKeywords)) {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        const mood = [...BASIC_MOODS, ...EXTENDED_MOODS].find(m => m.type === moodType);
        if (mood) {
          handleMoodSelect(mood);
          setNote(text);
          toast.success(`Detected mood: ${mood.label}`);
          return;
        }
      }
    }
    toast.info("Couldn't detect mood. Please select manually.");
  };

  const startVoiceRecording = () => {
    if (!recognition) {
      toast.error("Voice recognition not supported in your browser.");
      return;
    }
    setIsRecording(true);
    recognition.start();
    toast.info("Listening... Speak your mood!");
  };

  const fetchWeather = async () => {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords;
          const response = await axios.get(`${API}/weather?lat=${latitude}&lon=${longitude}`);
          setWeather(response.data);
        }, () => {
          // Fallback if geolocation denied
          axios.get(`${API}/weather`).then(res => setWeather(res.data));
        });
      } else {
        const response = await axios.get(`${API}/weather`);
        setWeather(response.data);
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
    }
  };

  const fetchMusicSuggestions = async (moodType) => {
    try {
      const response = await axios.get(`${API}/moods/music-suggestions?mood_type=${moodType}`);
      setMusicSuggestions(response.data.suggestions || []);
      if (response.data.suggestions && response.data.suggestions.length > 0) {
        setShowMusicModal(true);
      }
    } catch (error) {
      console.error("Error fetching music suggestions:", error);
    }
  };

  const fetchPositiveMessage = async (moodType) => {
    try {
      const response = await axios.get(`${API}/moods/positive-messages?mood_type=${moodType}`);
      setPositiveMessage(response.data);
    } catch (error) {
      console.error("Error fetching positive message:", error);
    }
  };

  const fetchCustomMoods = async () => {
    try {
      const response = await axios.get(`${API}/custom-moods`);
      setCustomMoods(response.data);
    } catch (error) {
      console.error("Error fetching custom moods:", error);
    }
  };

  const fetchQuote = async (moodType) => {
    try {
      const response = await axios.get(`${API}/quotes?mood_type=${moodType}`);
      setQuote(response.data);
    } catch (error) {
      console.error("Error fetching quote:", error);
    }
  };

  // Update suggestions when mood changes
  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    const suggestions = getHabitSuggestions(mood.type);
    setHabitSuggestions(suggestions);
    fetchQuote(mood.type);
    fetchPositiveMessage(mood.type);
    
    // Show music suggestions for negative moods
    if (['sad', 'anxious', 'angry', 'bad', 'awful'].includes(mood.type)) {
      fetchMusicSuggestions(mood.type);
    }
    
    // Show animation
    setShowAnimation(true);
    setTimeout(() => setShowAnimation(false), 2000);
    
    // Play sound effect (using Web Audio API)
    playMoodSound(mood.type);
  };

  const playMoodSound = (moodType) => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Different frequencies for different moods
      const frequencies = {
        'great': 800,
        'good': 600,
        'happy': 700,
        'excited': 900,
        'sad': 300,
        'bad': 250,
        'anxious': 400,
        'angry': 200,
        'calm': 500
      };
      
      oscillator.frequency.value = frequencies[moodType] || 500;
      oscillator.type = moodType === 'great' || moodType === 'excited' ? 'sine' : 'triangle';
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      // Silently fail if audio context not available
    }
  };

  const compressImage = (file, maxWidth = 800, quality = 0.7) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to base64 with compression
          const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedBase64);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Photo size should be less than 5MB");
        return;
      }
      setPhoto(file);
      
      try {
        // Compress image before preview
        const compressedBase64 = await compressImage(file);
        setPhotoPreview(compressedBase64);
        toast.success("Photo compressed and ready!");
      } catch (error) {
        console.error("Error compressing image:", error);
        // Fallback to original if compression fails
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotoPreview(reader.result);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const handleCreateCustomMood = async () => {
    if (!newCustomMood.name || !newCustomMood.emoji) {
      toast.error("Please provide name and emoji");
      return;
    }

    try {
      const response = await axios.post(`${API}/custom-moods`, newCustomMood);
      setCustomMoods([...customMoods, response.data]);
      setNewCustomMood({ name: "", emoji: "", color: "#8b5cf6" });
      setShowCustomMoodDialog(false);
      toast.success("Custom mood created!");
    } catch (error) {
      console.error("Error creating custom mood:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to create custom mood";
      toast.error(errorMessage);
    }
  };
  
  // Common emojis for quick selection
  const COMMON_EMOJIS = [
    "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "🙃", "😉", "😊", "😇", "🥰", "😍", "🤩",
    "😘", "😗", "😚", "😙", "😋", "😛", "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🤫", "🤔", "🤐", "🤨",
    "😐", "😑", "😶", "😏", "😒", "🙄", "😬", "🤥", "😌", "😔", "😪", "🤤", "😴", "😷", "🤒", "🤕",
    "🤢", "🤮", "🤧", "🥵", "🥶", "😶‍🌫️", "😵", "🤯", "🤠", "🥳", "😎", "🤓", "🧐", "😕", "😟", "🙁",
    "😮", "😯", "😲", "😳", "🥺", "😦", "😧", "😨", "😰", "😥", "😢", "😭", "😱", "😖", "😣", "😞",
    "😓", "😩", "😫", "🥱", "😤", "😡", "😠", "🤬", "😈", "👿", "💀", "☠️", "💩", "🤡", "👹", "👺",
    "👻", "👽", "👾", "🤖", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾"
  ];

  const handleCustomEmojiSelect = (emoji) => {
    setCustomEmoji(emoji);
    setSelectedMood({
      type: "custom",
      emoji: emoji,
      label: "Custom",
      color: "#8b5cf6"
    });
    setShowCustomEmojiPicker(false);
  };

  const handleMoodSubmit = async () => {
    if (!selectedMood) {
      toast.error("Please select a mood first! 🎭");
      return;
    }

    setLoading(true);
    try {
      // Convert photo to base64 if exists (already compressed)
      let photoUrl = null;
      if (photoPreview) {
        // Check if base64 string is too large (more than 10MB)
        if (photoPreview.length > 10 * 1024 * 1024) {
          toast.error("Compressed image is still too large. Please use a smaller image.");
          setLoading(false);
          return;
        }
        photoUrl = photoPreview; // In production, upload to cloud storage
      }

      const moodData = {
        mood_type: selectedMood.type,
        mood_emoji: selectedMood.emoji,
        note: note || null,
        activity: activity || null,
        photo_url: photoUrl,
        weather: weather?.main || null,
        weather_temp: weather?.temp || null,
        positive_message: positiveMessage?.text || null
      };

      if (isOffline || !isOnline()) {
        // Save offline
        saveMoodOffline(moodData);
        addToSyncQueue(moodData);
        toast.success(`Mood saved offline! ${selectedMood.emoji} (Will sync when online)`);
      } else {
        // Save online
        await axios.post(`${API}/moods`, moodData, {
          maxContentLength: Infinity,
          maxBodyLength: Infinity
        });
        toast.success(`Mood logged successfully! ${selectedMood.emoji}`);
      }
      
      // Update last mood date for reminders
      localStorage.setItem("lastMoodDate", new Date().toISOString());
      
      // Reset form
      setSelectedMood(null);
      setNote("");
      setCustomEmoji("");
      setActivity("");
      setPhoto(null);
      setPhotoPreview(null);
      setHabitSuggestions([]);
      setQuote(null);
      setPositiveMessage(null);
      setMusicSuggestions([]);
      setShowMusicModal(false);
    } catch (error) {
      console.error("Error submitting mood:", error);
      
      // Handle 413 Payload Too Large error specifically
      if (error.response?.status === 413) {
        toast.error("Photo size too large! Please use a smaller image or remove the photo.");
        // Optionally remove photo and retry
        if (photoPreview) {
          setPhoto(null);
          setPhotoPreview(null);
          toast.info("Photo removed. You can try submitting again.");
        }
      } else {
        const errorMessage = error.response?.data?.message || error.message || "Failed to log mood. Please try again.";
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-transition max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center" data-testid="mood-logger-header">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Sparkles className="w-8 h-8 text-orange-500" />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
            How Are You Feeling?
          </h1>
          <Sparkles className="w-8 h-8 text-pink-500" />
        </div>
        <p className="text-gray-600 text-lg">
          Take a moment to check in with yourself
        </p>
        
        {/* Offline Indicator */}
        {isOffline && (
          <div className="mt-4 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-yellow-100 border border-yellow-300">
            <WifiOff className="w-5 h-5 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">Offline Mode - Moods will sync when online</span>
          </div>
        )}
        
        {/* Mood Avatar */}
        <div className="mt-6 flex justify-center">
          <MoodAvatar currentMood={selectedMood} size="medium" />
        </div>
        
        {/* Voice Recording Button */}
        <div className="mt-4 flex justify-center gap-3">
          <Button
            onClick={startVoiceRecording}
            disabled={isRecording}
            className={`bg-gradient-to-r from-blue-400 to-purple-400 hover:from-blue-500 hover:to-purple-500 text-white ${
              isRecording ? 'animate-pulse' : ''
            }`}
          >
            <Mic className={`w-5 h-5 mr-2 ${isRecording ? 'animate-bounce' : ''}`} />
            {isRecording ? 'Listening...' : 'Voice Mood Logging'}
          </Button>
          
          {/* Weather Display */}
          {weather && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200">
              <Cloud className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">
                {weather.temp}°C {weather.main}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Mood Selection Card */}
      <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm" data-testid="mood-selection-card">
        <CardHeader>
          <CardTitle className="text-2xl">Choose Your Mood</CardTitle>
          <CardDescription className="text-base">
            Select the emotion that best describes how you're feeling right now
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Basic Moods */}
          <div>
            <h3 className="text-sm font-bold mb-4 text-gray-700 uppercase tracking-wider" data-testid="basic-moods-label">
              Basic Feelings
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
              {BASIC_MOODS.map((mood) => (
                <button
                  key={mood.type}
                  data-testid={`mood-button-${mood.type}`}
                  onClick={() => handleMoodSelect(mood)}
                  className={`p-4 md:p-6 rounded-3xl border-3 transition-all duration-300 mood-emoji-bounce ${
                    selectedMood?.type === mood.type
                      ? "border-orange-400 bg-gradient-to-br from-orange-100 to-pink-100 shadow-xl scale-105"
                      : "border-gray-200 bg-white hover:border-orange-300 hover:shadow-lg"
                  }`}
                >
                  <div className="text-4xl md:text-5xl mb-2">{mood.emoji}</div>
                  <div className="text-sm md:text-base font-bold text-gray-700">
                    {mood.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Extended Moods */}
          <div>
            <h3 className="text-sm font-bold mb-4 text-gray-700 uppercase tracking-wider" data-testid="extended-moods-label">
              Specific Emotions
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 md:gap-4">
              {EXTENDED_MOODS.map((mood) => (
                <button
                  key={mood.type}
                  data-testid={`mood-button-${mood.type}`}
                  onClick={() => handleMoodSelect(mood)}
                  className={`p-4 md:p-5 rounded-3xl border-3 transition-all duration-300 mood-emoji-bounce ${
                    selectedMood?.type === mood.type
                      ? "border-pink-400 bg-gradient-to-br from-pink-100 to-purple-100 shadow-xl scale-105"
                      : "border-gray-200 bg-white hover:border-pink-300 hover:shadow-lg"
                  }`}
                >
                  <div className="text-3xl md:text-4xl mb-2">{mood.emoji}</div>
                  <div className="text-xs md:text-sm font-bold text-gray-700">
                    {mood.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Moods */}
          {customMoods.length > 0 && (
            <div>
              <h3 className="text-sm font-bold mb-4 text-gray-700 uppercase tracking-wider">
                Your Custom Moods
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 md:gap-4">
                {customMoods.map((mood) => (
                  <button
                    key={mood.id}
                    onClick={() => handleMoodSelect({
                      type: mood.name.toLowerCase(),
                      emoji: mood.emoji,
                      label: mood.name,
                      color: mood.color
                    })}
                    className={`p-4 md:p-5 rounded-3xl border-3 transition-all duration-300 ${
                      selectedMood?.type === mood.name.toLowerCase()
                        ? "border-purple-400 bg-gradient-to-br from-purple-100 to-pink-100 shadow-xl scale-105"
                        : "border-gray-200 bg-white hover:border-purple-300 hover:shadow-lg"
                    }`}
                  >
                    <div className="text-3xl md:text-4xl mb-2">{mood.emoji}</div>
                    <div className="text-xs md:text-sm font-bold text-gray-700">
                      {mood.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Create Custom Mood Button */}
          <div>
            <Button
              onClick={() => setShowCustomMoodDialog(true)}
              variant="outline"
              className="w-full border-2 border-purple-300 hover:border-purple-400 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl py-6"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Custom Mood
            </Button>
          </div>

          {/* Custom Emoji Picker */}
          <div>
            <h3 className="text-sm font-bold mb-4 text-gray-700 uppercase tracking-wider">
              Custom Emoji
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <Popover open={showCustomEmojiPicker} onOpenChange={setShowCustomEmojiPicker}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto border-2 border-purple-300 hover:border-purple-400 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl py-6 px-6"
                  >
                    <Smile className="w-5 h-5 mr-2" />
                    {customEmoji ? `Selected: ${customEmoji}` : "Choose Custom Emoji"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[320px] sm:w-[400px] p-4" align="start">
                  <div className="mb-3">
                    <p className="text-sm font-semibold mb-2">Quick Select:</p>
                    <div className="grid grid-cols-8 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                      {COMMON_EMOJIS.map((emoji, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                    handleCustomEmojiSelect(emoji);
                    const customMood = {
                      type: "custom",
                      emoji: emoji,
                      label: "Custom",
                      color: "#8b5cf6"
                    };
                    handleMoodSelect(customMood);
                  }}
                          className="text-2xl hover:scale-125 transition-transform p-1 rounded hover:bg-purple-100"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold mb-2">Or Type/Paste Emoji:</p>
                    <Input
                      type="text"
                      placeholder="Paste or type emoji here..."
                      value={customEmoji}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCustomEmoji(value);
                        if (value.trim()) {
                          const customMood = {
                            type: "custom",
                            emoji: value.trim(),
                            label: "Custom",
                            color: "#8b5cf6"
                          };
                          handleMoodSelect(customMood);
                        }
                      }}
                      className="text-2xl h-12"
                    />
                  </div>
                </PopoverContent>
              </Popover>
              {customEmoji && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setCustomEmoji("");
                    if (selectedMood?.type === "custom") {
                      setSelectedMood(null);
                    }
                  }}
                  className="text-red-500 hover:text-red-600"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Activity Selection */}
          <div>
            <label className="text-sm font-bold mb-3 block text-gray-700 uppercase tracking-wider">
              What were you doing? (Optional)
            </label>
            <Select value={activity} onValueChange={setActivity}>
              <SelectTrigger className="border-2 border-gray-300 focus:border-orange-400 rounded-2xl h-12">
                <SelectValue placeholder="Select activity..." />
              </SelectTrigger>
              <SelectContent>
                {ACTIVITIES.map((act) => (
                  <SelectItem key={act} value={act}>
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      {act}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Photo Upload */}
          <div>
            <label className="text-sm font-bold mb-3 block text-gray-700 uppercase tracking-wider">
              Add Photo (Optional)
            </label>
            {photoPreview ? (
              <div className="relative">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full max-w-md h-64 object-cover rounded-2xl border-2 border-gray-300"
                />
                <Button
                  onClick={removePhoto}
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 rounded-full"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-2xl cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Camera className="w-8 h-8 mb-2 text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handlePhotoChange}
                />
              </label>
            )}
          </div>

          {/* Note Input */}
          <div>
            <label className="text-sm font-bold mb-3 block text-gray-700 uppercase tracking-wider" data-testid="note-label">
              Add a Note (Optional)
            </label>
            <Textarea
              data-testid="mood-note-input"
              placeholder="What's on your mind? Share your thoughts..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="resize-none border-2 border-gray-300 focus:border-orange-400 rounded-2xl text-base"
              rows={4}
            />
          </div>

          {/* Positive Message Display */}
          {positiveMessage && (
            <div className={`p-6 rounded-2xl border-2 ${
              ['sad', 'bad', 'awful', 'anxious', 'angry'].includes(selectedMood?.type)
                ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300'
                : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300'
            }`}>
              <div className="flex items-start gap-3">
                <span className="text-3xl">
                  {positiveMessage.type === 'habit' ? '💡' : positiveMessage.type === 'lesson' ? '📚' : '💭'}
                </span>
                <div className="flex-1">
                  <p className="text-base font-medium text-gray-800 mb-1">
                    {positiveMessage.text}
                  </p>
                  <p className="text-xs text-gray-600 capitalize">{positiveMessage.type}</p>
                </div>
              </div>
            </div>
          )}

          {/* Quote Display */}
          {quote && (
            <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
              <div className="flex items-start gap-3">
                <Quote className="w-6 h-6 text-blue-500 mt-1" />
                <div className="flex-1">
                  <p className="text-base font-medium text-gray-800 italic mb-1">
                    "{quote.text}"
                  </p>
                  <p className="text-sm text-gray-600">— {quote.author}</p>
                </div>
              </div>
            </div>
          )}

          {/* Selected Mood Preview */}
          {selectedMood && (
            <div className="p-6 rounded-2xl bg-gradient-to-r from-orange-100 via-pink-100 to-purple-100 border-2 border-orange-300" data-testid="selected-mood-preview">
              <div className="flex items-center gap-4">
                <div className="text-6xl">{selectedMood.emoji}</div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Selected Mood</p>
                  <p className="text-2xl font-bold" style={{ color: selectedMood.color }}>
                    {selectedMood.label}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Habit Suggestions */}
          {selectedMood && habitSuggestions.length > 0 && (
            <div>
              <h3 className="text-sm font-bold mb-4 text-gray-700 uppercase tracking-wider">
                💡 Suggested Habits for This Mood
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {habitSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-xl bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-3xl">{suggestion.emoji}</span>
                      <div className="flex-1">
                        <p className="font-bold text-sm text-gray-800 mb-1">
                          {suggestion.title}
                        </p>
                        <p className="text-xs text-gray-600">
                          {suggestion.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            data-testid="log-mood-button"
            onClick={handleMoodSubmit}
            disabled={!selectedMood || loading}
            className="w-full bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400 hover:from-orange-500 hover:via-pink-500 hover:to-purple-500 text-white font-bold py-6 rounded-2xl text-lg shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            {loading ? "Logging Your Mood..." : "Log My Mood 🎉"}
          </Button>
        </CardContent>
      </Card>

      {/* Animation Overlay */}
      {showAnimation && selectedMood && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="text-9xl animate-bounce animate-pulse">
            {selectedMood.emoji}
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl animate-ping opacity-75">
              ✨
            </div>
          </div>
        </div>
      )}

      {/* Music/Meditation Suggestions Modal */}
      <Dialog open={showMusicModal} onOpenChange={setShowMusicModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Music className="w-5 h-5" />
              Music & Meditation Suggestions
            </DialogTitle>
            <DialogDescription>
              Based on your mood, here are some suggestions to help you feel better
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4 max-h-96 overflow-y-auto">
            {musicSuggestions.map((suggestion, index) => (
              <div
                key={index}
                className="p-4 rounded-xl border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => {
                  window.open(suggestion.link, '_blank');
                  toast.success(`Opening ${suggestion.title}...`);
                }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{suggestion.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-sm text-gray-800">{suggestion.title}</p>
                      {suggestion.type === 'music' ? (
                        <Headphones className="w-4 h-4 text-purple-500" />
                      ) : (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">Meditation</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600">{suggestion.description}</p>
                    <p className="text-xs text-purple-600 mt-1">Click to open →</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Custom Mood Creation Dialog */}
      <Dialog open={showCustomMoodDialog} onOpenChange={setShowCustomMoodDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Custom Mood</DialogTitle>
            <DialogDescription>
              Create your own personalized mood with custom emoji and name
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">Mood Name</label>
              <Input
                placeholder="e.g., Productive, Lazy, Focused"
                value={newCustomMood.name}
                onChange={(e) => setNewCustomMood({ ...newCustomMood, name: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 block">Emoji</label>
              <Input
                placeholder="Paste emoji here..."
                value={newCustomMood.emoji}
                onChange={(e) => setNewCustomMood({ ...newCustomMood, emoji: e.target.value })}
                className="text-2xl rounded-xl"
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 block">Color</label>
              <Input
                type="color"
                value={newCustomMood.color}
                onChange={(e) => setNewCustomMood({ ...newCustomMood, color: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleCreateCustomMood}
                className="flex-1 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:via-pink-500"
              >
                Create
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowCustomMoodDialog(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MoodLogger;

