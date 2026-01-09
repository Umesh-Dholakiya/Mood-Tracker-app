import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sparkles, Lightbulb, TrendingUp, Clock, Calendar, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AIInsights = () => {
  const [insights, setInsights] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalEntries, setTotalEntries] = useState(0);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/moods/insights`);
      
      if (response.data) {
        setInsights(response.data.insights || []);
        setSuggestions(response.data.suggestions || []);
        setTotalEntries(response.data.totalEntries || 0);
      } else {
        setInsights([]);
        setSuggestions([]);
        setTotalEntries(0);
      }
    } catch (error) {
      console.error("Error fetching insights:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to load insights";
      toast.error(errorMessage);
      // Set empty state on error
      setInsights([]);
      setSuggestions([]);
      setTotalEntries(0);
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'stress_time':
        return <Clock className="w-6 h-6" />;
      case 'best_day':
        return <Calendar className="w-6 h-6" />;
      case 'negative_keywords':
        return <MessageSquare className="w-6 h-6" />;
      default:
        return <Lightbulb className="w-6 h-6" />;
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case 'stress_time':
        return 'from-red-100 to-orange-100 border-red-300';
      case 'best_day':
        return 'from-green-100 to-emerald-100 border-green-300';
      case 'negative_keywords':
        return 'from-purple-100 to-pink-100 border-purple-300';
      default:
        return 'from-blue-100 to-indigo-100 border-blue-300';
    }
  };

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div className="text-center" data-testid="ai-insights-header">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Sparkles className="w-8 h-8 text-purple-500" />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
            AI-Powered Mood Insights
          </h1>
          <Sparkles className="w-8 h-8 text-pink-500" />
        </div>
        <p className="text-gray-600 text-lg">
          Discover patterns in your emotional journey
        </p>
        {totalEntries > 0 && (
          <Badge className="mt-3 bg-gradient-to-r from-purple-400 to-pink-400 text-white">
            Analyzing {totalEntries} mood entries
          </Badge>
        )}
      </div>

      {loading ? (
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mb-4"></div>
              <p className="text-gray-600">Analyzing your mood patterns...</p>
            </div>
          </CardContent>
        </Card>
      ) : insights.length === 0 && suggestions.length === 0 ? (
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-gray-600 text-lg mb-2">Not enough data for insights yet</p>
              <p className="text-gray-500">Keep logging your moods to unlock personalized insights!</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Insights Section */}
          {insights.length > 0 && (
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingUp className="w-7 h-7 text-purple-500" />
                Key Insights
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {insights.map((insight, index) => (
                  <Card
                    key={index}
                    className={`border-2 bg-gradient-to-br ${getInsightColor(insight.type)} shadow-lg hover:shadow-xl transition-shadow`}
                  >
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/50 rounded-lg">
                          {getInsightIcon(insight.type)}
                        </div>
                        <CardTitle className="text-xl">{insight.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base mb-3 text-gray-700">
                        {insight.description}
                      </CardDescription>
                      <div className="mt-4 p-3 bg-white/60 rounded-lg border border-white/80">
                        <p className="text-sm font-semibold text-gray-800 mb-1">💡 Suggestion:</p>
                        <p className="text-sm text-gray-700">{insight.suggestion}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Habit Suggestions Section */}
          {suggestions.length > 0 && (
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Lightbulb className="w-7 h-7 text-yellow-500" />
                Personalized Habit Suggestions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {suggestions.map((suggestion, index) => (
                  <Card
                    key={index}
                    className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  >
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <span className="text-4xl">{suggestion.emoji}</span>
                        <CardTitle className="text-lg">{suggestion.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm text-gray-700">
                        {suggestion.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <button
          onClick={fetchInsights}
          className="px-6 py-3 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 hover:from-purple-500 hover:via-pink-500 hover:to-orange-500 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
        >
          🔄 Refresh Insights
        </button>
      </div>
    </div>
  );
};

export default AIInsights;

