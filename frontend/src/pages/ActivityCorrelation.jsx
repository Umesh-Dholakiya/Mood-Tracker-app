import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Activity, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ActivityCorrelation = () => {
  const [correlations, setCorrelations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCorrelations();
  }, []);

  const fetchCorrelations = async () => {
    try {
      const response = await axios.get(`${API}/moods/activity-correlation`, {
        timeout: 10000 // 10 second timeout
      });
      setCorrelations(response.data || []);
    } catch (error) {
      console.error("Error fetching correlations:", error);
      if (error.response?.status === 503 || error.code === 'ECONNREFUSED') {
        toast.error("Backend server is not running. Please start the server.");
      } else if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout. Please try again.");
      } else {
        toast.error("Failed to load activity correlations");
      }
      setCorrelations([]);
    } finally {
      setLoading(false);
    }
  };

  const getColor = (score) => {
    if (score >= 80) return "#10b981"; // Green
    if (score >= 60) return "#3b82f6"; // Blue
    if (score >= 50) return "#f59e0b"; // Yellow
    if (score >= 40) return "#fb923c"; // Orange
    return "#ef4444"; // Red
  };

  const chartData = correlations.map(corr => ({
    activity: corr.activity,
    score: corr.average_mood_score,
    entries: corr.entries
  }));

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <TrendingUp className="w-8 h-8 text-blue-500" />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
            Mood & Activity Correlation
          </h1>
          <Activity className="w-8 h-8 text-purple-500" />
        </div>
        <p className="text-gray-600 text-lg">
          Discover which activities boost your mood!
        </p>
      </div>

      {loading ? (
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-gray-600">Analyzing correlations...</p>
            </div>
          </CardContent>
        </Card>
      ) : correlations.length === 0 ? (
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-gray-600 text-lg mb-2">No activity data yet</p>
              <p className="text-gray-500 mb-4">Start logging moods with activities to see correlations!</p>
              <div className="flex items-center justify-center gap-2 text-orange-600 mt-4">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm">Make sure backend server is running</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Chart */}
          <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-2xl">Average Mood Score by Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="activity" angle={-45} textAnchor="end" height={100} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getColor(entry.score)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Detailed Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {correlations.map((corr, index) => {
              const improvement = corr.average_mood_score > 50 
                ? `+${Math.round(corr.average_mood_score - 50)}%` 
                : `${Math.round(corr.average_mood_score - 50)}%`;
              
              return (
                <Card
                  key={index}
                  className={`border-2 shadow-lg ${
                    corr.average_mood_score >= 70
                      ? "border-green-300 bg-gradient-to-br from-green-50 to-emerald-50"
                      : corr.average_mood_score >= 50
                      ? "border-yellow-300 bg-gradient-to-br from-yellow-50 to-orange-50"
                      : "border-red-300 bg-gradient-to-br from-red-50 to-pink-50"
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{corr.activity}</CardTitle>
                      <Activity className="w-5 h-5 opacity-70" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-gray-600">Average Mood Score</p>
                        <p className="text-3xl font-bold" style={{ color: getColor(corr.average_mood_score) }}>
                          {corr.average_mood_score}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          {corr.entries} entries
                        </span>
                        <span className={`text-xs font-semibold ${
                          corr.average_mood_score > 50 ? "text-green-600" : "text-red-600"
                        }`}>
                          {improvement} vs average
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default ActivityCorrelation;

