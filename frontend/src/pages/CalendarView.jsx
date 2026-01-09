import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, parseISO } from "date-fns";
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

const CalendarView = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [moodStats, setMoodStats] = useState([]);
  const [selectedDayMoods, setSelectedDayMoods] = useState([]);
  const [showMoodDetails, setShowMoodDetails] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchMoodStats();
  }, []);

  const fetchMoodStats = async () => {
    try {
      const response = await axios.get(`${API}/moods/stats`);
      setMoodStats(response.data);
    } catch (error) {
      console.error("Error fetching mood stats:", error);
      toast.error("Failed to load mood data");
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleDayClick = (date, moods) => {
    if (moods.length > 0) {
      setSelectedDate(date);
      setSelectedDayMoods(moods);
      setShowMoodDetails(true);
    }
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get moods for a specific date
  const getMoodsForDate = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const dayStats = moodStats.find((stat) => stat.date === dateStr);
    return dayStats ? dayStats.moods : [];
  };

  // Calculate mood score for heatmap (0-100, where 100 is best)
  const getMoodScore = (moods) => {
    if (moods.length === 0) return null;
    
    const moodScores = {
      'great': 100,
      'good': 80,
      'happy': 85,
      'excited': 90,
      'calm': 75,
      'okay': 50,
      'sad': 30,
      'bad': 20,
      'anxious': 25,
      'angry': 15,
      'awful': 10,
      'custom': 50 // Default for custom moods
    };

    const totalScore = moods.reduce((sum, mood) => {
      return sum + (moodScores[mood.mood_type] || 50);
    }, 0);
    
    return Math.round(totalScore / moods.length);
  };

  // Get heatmap color based on mood score
  const getHeatmapColor = (score) => {
    if (score === null) return 'bg-gray-100';
    
    // Green shades for positive moods (60-100)
    if (score >= 80) return 'bg-green-500'; // Very good
    if (score >= 60) return 'bg-green-400'; // Good
    if (score >= 50) return 'bg-yellow-400'; // Neutral/Okay
    if (score >= 40) return 'bg-orange-400'; // Below average
    if (score >= 25) return 'bg-orange-500'; // Bad
    return 'bg-red-500'; // Very bad
  };

  // Get intensity level for tooltip
  const getIntensityLevel = (score) => {
    if (score === null) return 'No data';
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 50) return 'Neutral';
    if (score >= 40) return 'Below Average';
    if (score >= 25) return 'Bad';
    return 'Very Bad';
  };

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div data-testid="calendar-header">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Mood Heatmap 📅
        </h1>
        <p className="text-gray-600 text-lg">
          Your emotional journey visualized - like GitHub contribution grid
        </p>
      </div>

      {/* Calendar Card */}
      <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm" data-testid="calendar-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl md:text-3xl">
              {format(currentDate, "MMMM yyyy")}
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePrevMonth}
                data-testid="prev-month-button"
                className="rounded-full hover:bg-orange-100"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleNextMonth}
                data-testid="next-month-button"
                className="rounded-full hover:bg-orange-100"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center font-bold text-gray-600 text-sm md:text-base py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-2 md:gap-3">
            {/* Empty cells for days before month starts */}
            {Array.from({ length: monthStart.getDay() }).map((_, index) => (
              <div key={`empty-${index}`} className="aspect-square" />
            ))}

            {/* Actual days - Heatmap Style */}
            {daysInMonth.map((date) => {
              const moods = getMoodsForDate(date);
              const hasMoods = moods.length > 0;
              const isCurrentDay = isToday(date);
              const moodScore = getMoodScore(moods);
              const intensityLevel = getIntensityLevel(moodScore);

              return (
                <div
                  key={date.toISOString()}
                  data-testid={`calendar-day-${format(date, "yyyy-MM-dd")}`}
                  onClick={() => handleDayClick(date, moods)}
                  title={`${format(date, "MMM dd")}: ${intensityLevel}${hasMoods ? ` (${moods.length} mood${moods.length > 1 ? 's' : ''})` : ''}`}
                  className={`aspect-square rounded transition-all duration-300 cursor-pointer hover:scale-110 hover:z-10 hover:shadow-lg ${
                    getHeatmapColor(moodScore)
                  } ${
                    isCurrentDay ? "ring-2 ring-white ring-offset-2 ring-offset-gray-100" : ""
                  } ${hasMoods ? 'border border-white/30' : 'border border-gray-200'}`}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center p-1">
                    <div
                      className={`text-xs font-bold ${
                        hasMoods ? "text-white drop-shadow-md" : "text-gray-400"
                      }`}
                    >
                      {format(date, "d")}
                    </div>
                    {hasMoods && (
                      <div className="text-xs md:text-sm mt-0.5 text-white/90 drop-shadow-sm">
                        {moods.length > 1 ? `${moods.length}` : moods[0]?.mood_emoji}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Heatmap Legend */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="space-y-4">
              <p className="text-center text-sm font-semibold text-gray-700 mb-3">Mood Intensity</p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gray-100 border border-gray-200" />
                  <span className="text-gray-600">No data</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-500" />
                  <span className="text-gray-600">Very Bad</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-orange-500" />
                  <span className="text-gray-600">Bad</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-yellow-400" />
                  <span className="text-gray-600">Neutral</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-400" />
                  <span className="text-gray-600">Good</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500" />
                  <span className="text-gray-600">Excellent</span>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <div className="w-4 h-4 rounded bg-green-500 ring-2 ring-white ring-offset-1" />
                  <span className="text-gray-600">Today</span>
                </div>
              </div>
              <p className="text-center text-xs text-gray-500 mt-2">
                Hover over days to see details • Click to view all moods
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mood Details Dialog */}
      <Dialog open={showMoodDetails} onOpenChange={setShowMoodDetails}>
        <DialogContent className="max-w-lg" data-testid="mood-details-dialog">
          <DialogHeader>
            <DialogTitle className="text-2xl" data-testid="mood-details-title">
              {selectedDate && format(selectedDate, "MMMM dd, yyyy")}
            </DialogTitle>
            <DialogDescription data-testid="mood-details-description">
              All moods logged on this day
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {selectedDayMoods.map((mood, index) => {
              const moodConfig = ALL_MOODS.find((m) => m.type === mood.mood_type);
              return (
                <div
                  key={index}
                  data-testid={`day-mood-${index}`}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-pink-50 border-2 border-orange-200"
                >
                  <div className="text-4xl mood-emoji-bounce">{mood.mood_emoji}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="font-bold text-lg"
                        style={{ color: moodConfig?.color }}
                      >
                        {moodConfig?.label || mood.mood_type}
                      </span>
                      <span className="text-sm text-gray-500 font-medium">
                        {mood.time}
                      </span>
                    </div>
                    {mood.note && (
                      <p className="text-gray-600 text-sm bg-white/50 p-2 rounded-lg">
                        {mood.note}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CalendarView;

