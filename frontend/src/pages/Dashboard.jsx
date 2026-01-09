import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, TrendingUp, Smile, Heart, Trophy, Flame } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SocialShare from "@/components/SocialShare";
import MoodAvatar from "@/components/MoodAvatar";
import MoodPet from "@/components/MoodPet";
import DailyAffirmation from "@/components/DailyAffirmation";
import SelfCareWheel from "@/components/SelfCareWheel";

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

const Dashboard = () => {
  const navigate = useNavigate();
  const [moodEntries, setMoodEntries] = useState([]);
  const [stats, setStats] = useState({
    totalEntries: 0,
    thisWeek: 0,
    mostCommon: null,
  });
  const [achievements, setAchievements] = useState({
    current_streak: 0,
    longest_streak: 0,
    total_moods_logged: 0,
    achievements: []
  });

  useEffect(() => {
    fetchData();
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const response = await axios.get(`${API}/achievements`);
      setAchievements(response.data);
    } catch (error) {
      console.error("Error fetching achievements:", error);
    }
  };

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API}/moods`);
      const entries = response.data;
      setMoodEntries(entries);

      // Calculate stats
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const thisWeekEntries = entries.filter(
        (e) => new Date(e.timestamp) >= weekAgo
      );

      // Find most common mood
      const moodCounts = {};
      entries.forEach((e) => {
        moodCounts[e.mood_type] = (moodCounts[e.mood_type] || 0) + 1;
      });
      const mostCommon = Object.keys(moodCounts).length
        ? Object.keys(moodCounts).reduce((a, b) =>
            moodCounts[a] > moodCounts[b] ? a : b
          )
        : null;

      setStats({
        totalEntries: entries.length,
        thisWeek: thisWeekEntries.length,
        mostCommon: mostCommon
          ? ALL_MOODS.find((m) => m.type === mostCommon)
          : null,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const recentMoods = moodEntries.slice(0, 5);

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div data-testid="dashboard-header" className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
            Welcome Back! 👋
          </h1>
          <p className="text-gray-600 text-lg">
            Here's your emotional journey overview
          </p>
        </div>
        <MoodAvatar currentMood={stats.mostCommon} size="large" />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-100 to-orange-200 hover:shadow-xl transition-shadow" data-testid="total-entries-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-800">Total Entries</p>
                <p className="text-3xl font-bold text-orange-900 mt-2">
                  {stats.totalEntries}
                </p>
              </div>
              <Calendar className="w-12 h-12 text-orange-600 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-pink-100 to-pink-200 hover:shadow-xl transition-shadow" data-testid="week-entries-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-pink-800">This Week</p>
                <p className="text-3xl font-bold text-pink-900 mt-2">
                  {stats.thisWeek}
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-pink-600 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-100 to-purple-200 hover:shadow-xl transition-shadow" data-testid="most-common-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-800">Most Common</p>
                <div className="flex items-center gap-2 mt-2">
                  {stats.mostCommon ? (
                    <>
                      <span className="text-3xl">{stats.mostCommon.emoji}</span>
                      <span className="text-lg font-bold text-purple-900">
                        {stats.mostCommon.label}
                      </span>
                    </>
                  ) : (
                    <span className="text-lg text-purple-700">No data yet</span>
                  )}
                </div>
              </div>
              <Smile className="w-12 h-12 text-purple-600 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-100 to-green-200 hover:shadow-xl transition-shadow" data-testid="streak-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-800">Current Streak</p>
                <p className="text-3xl font-bold text-green-900 mt-2">
                  {achievements.current_streak} 🔥
                </p>
                {achievements.current_streak >= 7 && (
                  <p className="text-xs text-green-700 mt-1">Amazing streak!</p>
                )}
              </div>
              <Flame className="w-12 h-12 text-green-600 opacity-70" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Moods */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm" data-testid="recent-moods-card">
        <CardHeader>
          <CardTitle className="text-2xl">Recent Moods</CardTitle>
        </CardHeader>
        <CardContent>
          {recentMoods.length === 0 ? (
            <div className="text-center py-12" data-testid="no-moods-message">
              <div className="text-6xl mb-4">🌟</div>
              <p className="text-gray-500 text-lg">No moods logged yet!</p>
              <p className="text-gray-400 text-sm mt-2">
                Start tracking your emotions today
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentMoods.map((entry) => {
                const moodConfig = ALL_MOODS.find((m) => m.type === entry.mood_type);
                return (
                  <div
                    key={entry.id}
                    data-testid={`recent-mood-${entry.id}`}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-pink-50 hover:shadow-md transition-shadow"
                  >
                    <div className="text-4xl mood-emoji-bounce">{entry.mood_emoji}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="font-bold text-lg"
                          style={{ color: moodConfig?.color }}
                        >
                          {moodConfig?.label || entry.mood_type}
                        </span>
                        <span className="text-sm text-gray-500">
                          {format(parseISO(entry.timestamp), "MMM dd, hh:mm a")}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-gray-600 text-sm">{entry.note}</p>
                      )}
                      {entry.activity && (
                        <p className="text-xs text-gray-500 mt-1">
                          Activity: {entry.activity}
                        </p>
                      )}
                    </div>
                    <SocialShare moodEntry={entry} />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mood Pet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MoodPet 
          currentMood={stats.mostCommon ? {
            type: stats.mostCommon.type,
            emoji: stats.mostCommon.emoji,
            label: stats.mostCommon.label
          } : null}
          onMoodLog={() => navigate('/mood-logger')}
        />
        <DailyAffirmation currentMood={stats.mostCommon ? {
          type: stats.mostCommon.type,
          emoji: stats.mostCommon.emoji,
          label: stats.mostCommon.label
        } : null} />
      </div>

      {/* Self-Care Wheel */}
      <SelfCareWheel />

      {/* Achievements Preview */}
      {achievements.achievements.length > 0 && (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" />
                Recent Achievements
              </CardTitle>
              <Link to="/achievements">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {achievements.achievements.slice(0, 3).map((achievement, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-3 rounded-xl bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200"
                >
                  <span className="text-3xl">{achievement.badge_emoji}</span>
                  <div>
                    <p className="font-bold text-sm">{achievement.badge_name}</p>
                    <p className="text-xs text-gray-600">{achievement.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;

