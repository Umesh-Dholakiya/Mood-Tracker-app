import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Share2, Calendar } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ALL_MOODS = [
  { type: "great", emoji: "😄", label: "Great", color: "#10b981" },
  { type: "good", emoji: "🙂", label: "Good", color: "#3b82f6" },
  { type: "okay", emoji: "😐", label: "Okay", color: "#f59e0b" },
  { type: "bad", emoji: "😔", label: "Bad", color: "#ef4444" },
  { type: "awful", emoji: "😢", label: "Awful", color: "#7f1d1d" },
  { type: "happy", emoji: "😊", label: "Happy", color: "#fbbf24" },
  { type: "sad", emoji: "😢", label: "Sad", color: "#60a5fa" },
  { type: "anxious", emoji: "😰", label: "Anxious", color: "#c084fc" },
  { type: "excited", emoji: "🤩", label: "Excited", color: "#fb923c" },
  { type: "calm", emoji: "😌", label: "Calm", color: "#86efac" },
  { type: "angry", emoji: "😠", label: "Angry", color: "#dc2626" },
];

const getGradientForMood = (moodType) => {
  const gradients = {
    'great': 'from-green-400 via-emerald-300 to-teal-400',
    'good': 'from-blue-400 via-cyan-300 to-sky-400',
    'happy': 'from-yellow-400 via-amber-300 to-orange-400',
    'excited': 'from-orange-400 via-red-300 to-pink-400',
    'calm': 'from-green-300 via-emerald-200 to-teal-300',
    'okay': 'from-yellow-300 via-amber-200 to-orange-300',
    'sad': 'from-blue-300 via-indigo-200 to-purple-300',
    'anxious': 'from-purple-300 via-pink-200 to-rose-300',
    'bad': 'from-red-300 via-rose-200 to-pink-300',
    'awful': 'from-gray-400 via-slate-300 to-zinc-400',
    'angry': 'from-red-400 via-orange-300 to-yellow-400'
  };
  return gradients[moodType] || 'from-gray-300 via-gray-200 to-gray-300';
};

const MoodStories = () => {
  const [moodEntries, setMoodEntries] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);

  useEffect(() => {
    fetchMoodEntries();
  }, []);

  const fetchMoodEntries = async () => {
    try {
      const response = await axios.get(`${API}/moods`);
      // Group by date and get latest entry per day
      const entriesByDate = {};
      response.data.forEach(entry => {
        const date = new Date(entry.timestamp).toISOString().split('T')[0];
        if (!entriesByDate[date] || new Date(entry.timestamp) > new Date(entriesByDate[date].timestamp)) {
          entriesByDate[date] = entry;
        }
      });
      setMoodEntries(Object.values(entriesByDate).sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
      ));
    } catch (error) {
      console.error("Error fetching mood entries:", error);
      toast.error("Failed to load mood stories");
    }
  };

  const shareStory = async (entry) => {
    const moodConfig = ALL_MOODS.find(m => m.type === entry.mood_type);
    const text = `My mood today: ${moodConfig?.emoji} ${moodConfig?.label}\n${entry.note || ''}\n\nTracked with Mood Tracker App 🌈`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Mood Story',
          text: text,
        });
        toast.success("Story shared!");
      } catch (error) {
        if (error.name !== 'AbortError') {
          copyToClipboard(text);
        }
      }
    } else {
      copyToClipboard(text);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Story copied to clipboard!");
  };

  const downloadStoryAsImage = (entry) => {
    const moodConfig = ALL_MOODS.find(m => m.type === entry.mood_type);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    const colors = {
      'great': ['#10b981', '#34d399', '#6ee7b7'],
      'good': ['#3b82f6', '#60a5fa', '#93c5fd'],
      'sad': ['#60a5fa', '#818cf8', '#a78bfa'],
      'happy': ['#fbbf24', '#fcd34d', '#fde68a'],
      'excited': ['#fb923c', '#fb7185', '#fda4af'],
      'calm': ['#86efac', '#a7f3d0', '#d1fae5'],
      'anxious': ['#c084fc', '#e879f9', '#f0abfc'],
      'bad': ['#ef4444', '#f87171', '#fca5a5'],
      'awful': ['#7f1d1d', '#991b1b', '#dc2626'],
      'angry': ['#dc2626', '#f87171', '#fca5a5'],
      'okay': ['#f59e0b', '#fbbf24', '#fcd34d']
    };
    
    const moodColors = colors[entry.mood_type] || ['#9ca3af', '#d1d5db', '#e5e7eb'];
    gradient.addColorStop(0, moodColors[0]);
    gradient.addColorStop(0.5, moodColors[1]);
    gradient.addColorStop(1, moodColors[2]);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add emoji
    ctx.font = 'bold 200px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(entry.mood_emoji, canvas.width / 2, 400);
    
    // Add mood label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 80px Arial';
    ctx.fillText(moodConfig?.label || entry.mood_type, canvas.width / 2, 600);
    
    // Add note
    if (entry.note) {
      ctx.font = '40px Arial';
      const words = entry.note.split(' ');
      let line = '';
      let y = 800;
      words.forEach(word => {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > canvas.width - 200 && line.length > 0) {
          ctx.fillText(line, canvas.width / 2, y);
          line = word + ' ';
          y += 60;
        } else {
          line = testLine;
        }
      });
      ctx.fillText(line, canvas.width / 2, y);
    }
    
    // Add date
    ctx.font = '30px Arial';
    ctx.fillText(format(parseISO(entry.timestamp), 'MMMM dd, yyyy'), canvas.width / 2, canvas.height - 200);
    
    // Download
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mood-story-${format(parseISO(entry.timestamp), 'yyyy-MM-dd')}.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Story downloaded!");
    });
  };

  return (
    <div className="page-transition max-w-6xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Your Mood Stories 📖
        </h1>
        <p className="text-gray-600 text-lg">
          Daily mood snapshots - Save and share your emotional journey
        </p>
      </div>

      {moodEntries.length === 0 ? (
        <Card className="border-0 shadow-lg">
          <CardContent className="py-12 text-center">
            <div className="text-6xl mb-4">📖</div>
            <p className="text-gray-500 text-lg">No mood stories yet!</p>
            <p className="text-gray-400 text-sm mt-2">
              Start logging your moods to create stories
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {moodEntries.map((entry) => {
            const moodConfig = ALL_MOODS.find(m => m.type === entry.mood_type);
            const gradient = getGradientForMood(entry.mood_type);
            
            return (
              <Card
                key={entry.id}
                className={`border-0 shadow-xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105`}
                onClick={() => setSelectedStory(entry)}
              >
                <div className={`h-64 bg-gradient-to-br ${gradient} relative`}>
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white">
                    <div className="text-8xl mb-4">{entry.mood_emoji}</div>
                    <h3 className="text-2xl font-bold mb-2">{moodConfig?.label || entry.mood_type}</h3>
                    {entry.note && (
                      <p className="text-sm text-center opacity-90 line-clamp-2">{entry.note}</p>
                    )}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white/90">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs font-medium">
                        {format(parseISO(entry.timestamp), 'MMM dd')}
                      </span>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        shareStory(entry);
                      }}
                      className="flex-1"
                    >
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadStoryAsImage(entry);
                      }}
                      className="flex-1"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Story Detail Modal */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setSelectedStory(null)}
        >
          <div
            className={`max-w-md w-full rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br ${getGradientForMood(selectedStory.mood_type)}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8 text-white text-center">
              <div className="text-9xl mb-6">{selectedStory.mood_emoji}</div>
              <h2 className="text-4xl font-bold mb-4">
                {ALL_MOODS.find(m => m.type === selectedStory.mood_type)?.label}
              </h2>
              {selectedStory.note && (
                <p className="text-lg mb-6 opacity-90">{selectedStory.note}</p>
              )}
              {selectedStory.activity && (
                <p className="text-sm opacity-75 mb-4">Activity: {selectedStory.activity}</p>
              )}
              <p className="text-sm opacity-75">
                {format(parseISO(selectedStory.timestamp), 'MMMM dd, yyyy • hh:mm a')}
              </p>
              {selectedStory.positive_message && (
                <div className="mt-6 p-4 bg-white/20 rounded-xl">
                  <p className="text-sm font-medium">{selectedStory.positive_message}</p>
                </div>
              )}
            </div>
            <div className="p-4 bg-white/10 flex gap-2">
              <Button
                variant="outline"
                className="flex-1 bg-white/20 border-white/30 text-white hover:bg-white/30"
                onClick={() => shareStory(selectedStory)}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                variant="outline"
                className="flex-1 bg-white/20 border-white/30 text-white hover:bg-white/30"
                onClick={() => downloadStoryAsImage(selectedStory)}
              >
                <Download className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodStories;

