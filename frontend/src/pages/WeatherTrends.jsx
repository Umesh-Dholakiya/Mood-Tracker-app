import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WeatherTrends = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [correlationData, setCorrelationData] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchWeather();
    fetchWeatherCorrelation();
    fetchMoodWeatherData();
  }, []);

  const fetchWeather = async () => {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords;
          const response = await axios.get(`${API}/weather?lat=${latitude}&lon=${longitude}`);
          setWeatherData(response.data);
        }, () => {
          axios.get(`${API}/weather`).then(res => setWeatherData(res.data));
        });
      } else {
        const response = await axios.get(`${API}/weather`);
        setWeatherData(response.data);
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
    }
  };

  const fetchWeatherCorrelation = async () => {
    try {
      const response = await axios.get(`${API}/moods/weather-correlation`);
      setCorrelationData(response.data);
    } catch (error) {
      console.error("Error fetching weather correlation:", error);
    }
  };

  const fetchMoodWeatherData = async () => {
    try {
      const response = await axios.get(`${API}/moods`);
      const entries = response.data.filter(e => e.weather && e.weather_temp);
      
      // Group by weather type and calculate average mood score
      const moodScores = {
        'great': 100, 'good': 80, 'happy': 85, 'excited': 90, 'calm': 75,
        'okay': 50, 'sad': 30, 'bad': 20, 'anxious': 25, 'angry': 15, 'awful': 10
      };

      const weatherGroups = {};
      entries.forEach(entry => {
        if (!weatherGroups[entry.weather]) {
          weatherGroups[entry.weather] = { moods: [], temps: [] };
        }
        weatherGroups[entry.weather].moods.push(moodScores[entry.mood_type] || 50);
        if (entry.weather_temp) {
          weatherGroups[entry.weather].temps.push(entry.weather_temp);
        }
      });

      const chartDataPoints = Object.keys(weatherGroups).map(weather => ({
        weather,
        avgMood: Math.round(
          weatherGroups[weather].moods.reduce((a, b) => a + b, 0) / weatherGroups[weather].moods.length
        ),
        avgTemp: Math.round(
          weatherGroups[weather].temps.reduce((a, b) => a + b, 0) / weatherGroups[weather].temps.length
        ),
        entries: weatherGroups[weather].moods.length
      }));

      setChartData(chartDataPoints);
    } catch (error) {
      console.error("Error fetching mood weather data:", error);
    }
  };

  return (
    <div className="page-transition max-w-6xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Weather & Mood Correlation 🌤️
        </h1>
        <p className="text-gray-600 text-lg">
          Discover how weather affects your emotional state
        </p>
      </div>

      {/* Current Weather */}
      {weatherData && (
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cloud className="w-6 h-6 text-blue-500" />
              Current Weather
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Condition</p>
                <p className="text-2xl font-bold text-gray-800">{weatherData.main}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Temperature</p>
                <p className="text-2xl font-bold text-gray-800">{weatherData.temp}°C</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Feels Like</p>
                <p className="text-2xl font-bold text-gray-800">{weatherData.feels_like}°C</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Location</p>
                <p className="text-lg font-bold text-gray-800">{weatherData.city}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weather Correlation Chart */}
      {chartData.length > 0 && (
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-orange-500" />
              Weather vs Mood Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="weather" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="avgMood" stroke="#f97316" strokeWidth={2} name="Avg Mood Score" />
                <Line type="monotone" dataKey="avgTemp" stroke="#3b82f6" strokeWidth={2} name="Avg Temp (°C)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Weather Correlation Stats */}
      {correlationData.length > 0 && (
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Weather Impact Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {correlationData.map((item, index) => (
                <div key={index} className="p-4 rounded-xl bg-gradient-to-r from-orange-50 to-pink-50 border border-orange-200">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-lg text-gray-800">{item.weather}</h3>
                    <span className="text-sm text-gray-600">{item.total_entries} entries</span>
                  </div>
                  {item.avg_temp && (
                    <p className="text-sm text-gray-600 mb-2">Average Temperature: {item.avg_temp}°C</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(item.mood_distribution).map(([mood, count]) => (
                      <span
                        key={mood}
                        className="px-3 py-1 rounded-full bg-white text-sm font-medium text-gray-700"
                      >
                        {mood}: {count}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {correlationData.length === 0 && chartData.length === 0 && (
        <Card className="border-0 shadow-lg">
          <CardContent className="py-12 text-center">
            <div className="text-6xl mb-4">🌤️</div>
            <p className="text-gray-500 text-lg">No weather correlation data yet!</p>
            <p className="text-gray-400 text-sm mt-2">
              Start logging moods to see how weather affects your emotions
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default WeatherTrends;

