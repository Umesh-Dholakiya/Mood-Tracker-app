import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Flame, Target, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Achievements = () => {
  const [data, setData] = useState({
    current_streak: 0,
    longest_streak: 0,
    total_moods_logged: 0,
    achievements: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const response = await axios.get(`${API}/achievements`);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching achievements:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStreakMessage = (streak) => {
    if (streak >= 30) return "🔥 Legendary Streak!";
    if (streak >= 7) return "🔥 Amazing Streak!";
    if (streak >= 3) return "🔥 Great Start!";
    return "Keep it up!";
  };

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Trophy className="w-8 h-8 text-yellow-500" />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
            Achievements & Streaks
          </h1>
          <Trophy className="w-8 h-8 text-yellow-500" />
        </div>
        <p className="text-gray-600 text-lg">
          Track your progress and unlock badges!
        </p>
      </div>

      {loading ? (
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mb-4"></div>
              <p className="text-gray-600">Loading achievements...</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Streaks Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <Card className="border-2 border-orange-300 bg-gradient-to-br from-orange-100 to-red-100 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-800">Current Streak</p>
                    <p className="text-4xl font-bold text-orange-900 mt-2">
                      {data.current_streak} 🔥
                    </p>
                    <p className="text-xs text-orange-700 mt-1">
                      {getStreakMessage(data.current_streak)}
                    </p>
                  </div>
                  <Flame className="w-12 h-12 text-orange-600 opacity-70" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-300 bg-gradient-to-br from-purple-100 to-pink-100 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-800">Longest Streak</p>
                    <p className="text-4xl font-bold text-purple-900 mt-2">
                      {data.longest_streak} ⭐
                    </p>
                    <p className="text-xs text-purple-700 mt-1">
                      Your best record!
                    </p>
                  </div>
                  <Star className="w-12 h-12 text-purple-600 opacity-70" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-300 bg-gradient-to-br from-green-100 to-emerald-100 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-800">Total Logged</p>
                    <p className="text-4xl font-bold text-green-900 mt-2">
                      {data.total_moods_logged} 📝
                    </p>
                    <p className="text-xs text-green-700 mt-1">
                      Keep tracking!
                    </p>
                  </div>
                  <Target className="w-12 h-12 text-green-600 opacity-70" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Achievements Section */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Trophy className="w-7 h-7 text-yellow-500" />
              Unlocked Badges
            </h2>
            {data.achievements.length === 0 ? (
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="pt-12 pb-12">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🏆</div>
                    <p className="text-gray-600 text-lg mb-2">No badges unlocked yet</p>
                    <p className="text-gray-500">Keep logging moods to unlock achievements!</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {data.achievements.map((achievement, index) => (
                  <Card
                    key={index}
                    className="border-2 border-yellow-300 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  >
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="text-5xl">{achievement.badge_emoji}</div>
                        <div className="flex-1">
                          <CardTitle className="text-xl">{achievement.badge_name}</CardTitle>
                          <Badge className="mt-2 bg-yellow-400 text-yellow-900">
                            Unlocked
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700">{achievement.description}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(achievement.unlocked_at).toLocaleDateString()}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Achievements;

