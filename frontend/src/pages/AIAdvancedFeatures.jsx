import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sparkles, Music, Cloud, TrendingUp, Brain, MessageSquare, Sun } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AIAdvancedFeatures = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [weatherCorrelation, setWeatherCorrelation] = useState([]);
  const [musicSuggestions, setMusicSuggestions] = useState([]);
  const [positiveMessage, setPositiveMessage] = useState(null);
  const [selectedMood, setSelectedMood] = useState("sad");
  const [loading, setLoading] = useState({
    weather: false,
    correlation: false,
    music: false,
    message: false
  });

  useEffect(() => {
    fetchWeatherData();
    fetchWeatherCorrelation();
    fetchMusicSuggestions(selectedMood);
  }, []);

  const fetchWeatherData = async () => {
    setLoading(prev => ({ ...prev, weather: true }));
    try {
      // Get user location (simplified - in production use geolocation API)
      const response = await axios.get(`${API}/weather`, {
        timeout: 10000
      });
      if (response.data && !response.data.unavailable) {
        setWeatherData(response.data);
      } else {
        setWeatherData(null);
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
      if (error.code === 'ECONNREFUSED') {
        toast.error("Backend server is not running. Please start the server.");
      } else if (error.response?.status === 503) {
        toast.error("Weather service temporarily unavailable");
      } else {
        toast.error("Weather data unavailable");
      }
      setWeatherData(null);
    } finally {
      setLoading(prev => ({ ...prev, weather: false }));
    }
  };

  const fetchWeatherCorrelation = async () => {
    setLoading(prev => ({ ...prev, correlation: true }));
    try {
      const response = await axios.get(`${API}/moods/weather-correlation`, {
        timeout: 10000
      });
      setWeatherCorrelation(response.data || []);
    } catch (error) {
      console.error("Error fetching weather correlation:", error);
      if (error.response?.status === 503 || error.code === 'ECONNREFUSED') {
        toast.error("Backend server is not running");
      }
    } finally {
      setLoading(prev => ({ ...prev, correlation: false }));
    }
  };

  const fetchMusicSuggestions = async (moodType) => {
    setLoading(prev => ({ ...prev, music: true }));
    try {
      const response = await axios.get(`${API}/moods/music-suggestions?mood_type=${moodType}`, {
        timeout: 10000
      });
      setMusicSuggestions(response.data.suggestions || []);
    } catch (error) {
      console.error("Error fetching music suggestions:", error);
      if (error.response?.status === 503 || error.code === 'ECONNREFUSED') {
        toast.error("Backend server is not running");
      } else {
        toast.error("Failed to load music suggestions");
      }
    } finally {
      setLoading(prev => ({ ...prev, music: false }));
    }
  };

  const fetchPositiveMessage = async (moodType) => {
    setLoading(prev => ({ ...prev, message: true }));
    try {
      const response = await axios.get(`${API}/moods/positive-messages?mood_type=${moodType}`, {
        timeout: 10000
      });
      setPositiveMessage(response.data);
    } catch (error) {
      console.error("Error fetching positive message:", error);
      if (error.response?.status === 503 || error.code === 'ECONNREFUSED') {
        toast.error("Backend server is not running");
      } else {
        toast.error("Failed to load message");
      }
    } finally {
      setLoading(prev => ({ ...prev, message: false }));
    }
  };

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Brain className="w-8 h-8 text-purple-500" />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
            Advanced AI Features
          </h1>
          <Sparkles className="w-8 h-8 text-pink-500" />
        </div>
        <p className="text-gray-600 text-lg">
          AI-powered insights, weather correlation, music suggestions & more!
        </p>
      </div>

      {/* Weather Data Card */}
      <Card className="border-0 shadow-2xl bg-gradient-to-br from-blue-50 to-cyan-50 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Cloud className="w-6 h-6 text-blue-500" />
            <CardTitle className="text-2xl">Current Weather</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading.weather ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : weatherData ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <Sun className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                <p className="text-sm text-gray-600">Temperature</p>
                <p className="text-2xl font-bold text-gray-800">{weatherData.temp}°C</p>
              </div>
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <p className="text-sm text-gray-600">Feels Like</p>
                <p className="text-2xl font-bold text-gray-800">{weatherData.feels_like}°C</p>
              </div>
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <p className="text-sm text-gray-600">Condition</p>
                <p className="text-lg font-bold text-gray-800 capitalize">{weatherData.main}</p>
              </div>
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <p className="text-sm text-gray-600">Location</p>
                <p className="text-lg font-bold text-gray-800">{weatherData.city}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">Weather data unavailable</p>
              <Button onClick={fetchWeatherData} className="mt-4" variant="outline">
                Retry
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weather vs Mood Correlation */}
      {weatherCorrelation.length > 0 && (
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Weather vs Mood Correlation
            </CardTitle>
            <CardDescription>
              Discover how weather affects your mood patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {weatherCorrelation.map((corr, index) => (
                <Card key={index} className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader>
                    <CardTitle className="text-lg capitalize">{corr.weather}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">Total Entries: {corr.total_entries}</p>
                      {corr.avg_temp && (
                        <p className="text-sm text-gray-600">Avg Temperature: {corr.avg_temp}°C</p>
                      )}
                      <div className="mt-3">
                        <p className="text-xs font-semibold mb-2">Mood Distribution:</p>
                        <div className="space-y-1">
                          {Object.entries(corr.mood_distribution).slice(0, 3).map(([mood, count]) => (
                            <div key={mood} className="flex justify-between text-xs">
                              <span className="capitalize">{mood}:</span>
                              <span className="font-bold">{count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Music & Meditation Suggestions */}
      <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Music className="w-6 h-6 text-purple-500" />
              <CardTitle className="text-2xl">Music & Meditation Suggestions</CardTitle>
            </div>
            <select
              value={selectedMood}
              onChange={(e) => {
                setSelectedMood(e.target.value);
                fetchMusicSuggestions(e.target.value);
              }}
              className="px-4 py-2 rounded-lg border-2 border-purple-300 focus:border-purple-500"
            >
              <option value="sad">Sad</option>
              <option value="anxious">Anxious</option>
              <option value="angry">Angry</option>
              <option value="bad">Bad</option>
              <option value="awful">Awful</option>
              <option value="great">Great</option>
              <option value="happy">Happy</option>
              <option value="excited">Excited</option>
              <option value="calm">Calm</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {loading.music ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            </div>
          ) : musicSuggestions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {musicSuggestions.map((suggestion, index) => (
                <Card
                  key={index}
                  className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 hover:shadow-lg transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{suggestion.emoji}</span>
                      <div>
                        <CardTitle className="text-lg">{suggestion.title}</CardTitle>
                        <Badge className="mt-1" variant="outline">
                          {suggestion.type}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                    <a
                      href={suggestion.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-600 hover:text-purple-700 font-semibold text-sm"
                    >
                      Open Link →
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No suggestions available</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Positive Messages */}
      <Card className="border-0 shadow-2xl bg-gradient-to-br from-yellow-50 to-orange-50 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-6 h-6 text-orange-500" />
              <CardTitle className="text-2xl">Positive Messages (हिंदी)</CardTitle>
            </div>
            <Button
              onClick={() => fetchPositiveMessage(selectedMood)}
              disabled={loading.message}
              variant="outline"
            >
              {loading.message ? "Loading..." : "Get Message"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {positiveMessage ? (
            <div className="p-6 bg-white/70 rounded-xl border-2 border-orange-200">
              <div className="flex items-start gap-4">
                <div className="text-4xl">
                  {positiveMessage.type === 'habit' ? '💪' : positiveMessage.type === 'lesson' ? '📚' : '💭'}
                </div>
                <div className="flex-1">
                  <Badge className="mb-2 bg-orange-400">
                    {positiveMessage.type === 'habit' ? 'Habit' : positiveMessage.type === 'lesson' ? 'Lesson' : 'Thought'}
                  </Badge>
                  <p className="text-lg font-medium text-gray-800 leading-relaxed">
                    {positiveMessage.text}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">Click "Get Message" to receive a positive message</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AIAdvancedFeatures;

