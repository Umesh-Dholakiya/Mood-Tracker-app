import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from "recharts";
import { format, parseISO } from "date-fns";
import { TrendingUp, BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BASIC_MOODS = [
  { type: "great", emoji: "😄", label: "Great", color: "#10b981" },
  { type: "good", emoji: "🙂", label: "Good", color: "#3b82f6" },
  { type: "okay", emoji: "😐", label: "Okay", color: "#f59e0b" },
  { type: "bad", emoji: "😔", label: "Bad", color: "#ef4444" },
  { type: "awful", emoji: "😢", label: "Awful", color: "#7f1d1d" },
];

const Trends = () => {
  const [moodStats, setMoodStats] = useState([]);

  useEffect(() => {
    fetchMoodStats();
  }, []);

  const fetchMoodStats = async () => {
    try {
      const response = await axios.get(`${API}/moods/stats`);
      setMoodStats(response.data);
    } catch (error) {
      console.error("Error fetching mood stats:", error);
      toast.error("Failed to load trends data");
    }
  };

  // Prepare chart data for last 7 days
  const getBarChartData = () => {
    const last7Days = moodStats.slice(0, 7).reverse();
    return last7Days.map((stat) => {
      const moodCounts = {};
      BASIC_MOODS.forEach((mood) => {
        moodCounts[mood.label] = 0;
      });

      stat.moods.forEach((mood) => {
        const moodConfig = BASIC_MOODS.find((m) => m.type === mood.mood_type);
        if (moodConfig) {
          moodCounts[moodConfig.label]++;
        }
      });

      return {
        date: format(parseISO(stat.date), "MMM dd"),
        ...moodCounts,
      };
    });
  };

  // Prepare pie chart data
  const getPieChartData = () => {
    const moodCounts = {};
    BASIC_MOODS.forEach((mood) => {
      moodCounts[mood.type] = 0;
    });

    moodStats.forEach((stat) => {
      stat.moods.forEach((mood) => {
        if (moodCounts[mood.mood_type] !== undefined) {
          moodCounts[mood.mood_type]++;
        }
      });
    });

    return BASIC_MOODS.map((mood) => ({
      name: mood.label,
      value: moodCounts[mood.type],
      color: mood.color,
      emoji: mood.emoji,
    })).filter((item) => item.value > 0);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-2xl shadow-xl border-2 border-orange-200">
          <p className="font-bold text-gray-800 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm font-medium">
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, emoji }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));

    if (percent < 0.05) return null;

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        className="text-2xl"
      >
        {emoji}
      </text>
    );
  };

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div data-testid="trends-header">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Mood Trends 📈
        </h1>
        <p className="text-gray-600 text-lg">
          Visualize your emotional patterns over time
        </p>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm" data-testid="bar-chart-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-orange-500" />
              <div>
                <CardTitle className="text-xl md:text-2xl" data-testid="bar-chart-title">
                  Daily Mood Distribution
                </CardTitle>
                <CardDescription>Last 7 days breakdown</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {moodStats.length === 0 ? (
              <div className="h-80 flex items-center justify-center" data-testid="no-data-message">
                <div className="text-center">
                  <div className="text-6xl mb-4">📊</div>
                  <p className="text-gray-500">No data to display yet</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={getBarChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {BASIC_MOODS.map((mood) => (
                    <Bar
                      key={mood.type}
                      dataKey={mood.label}
                      fill={mood.color}
                      radius={[10, 10, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Line Chart */}
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm" data-testid="line-chart-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-pink-500" />
              <div>
                <CardTitle className="text-xl md:text-2xl" data-testid="line-chart-title">
                  Mood Trends Over Time
                </CardTitle>
                <CardDescription>Weekly progression</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {moodStats.length === 0 ? (
              <div className="h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">📉</div>
                  <p className="text-gray-500">No data to display yet</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={getBarChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {BASIC_MOODS.map((mood) => (
                    <Line
                      key={mood.type}
                      type="monotone"
                      dataKey={mood.label}
                      stroke={mood.color}
                      strokeWidth={3}
                      dot={{ r: 5 }}
                      activeDot={{ r: 8 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm lg:col-span-2" data-testid="pie-chart-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <PieChartIcon className="w-8 h-8 text-purple-500" />
              <div>
                <CardTitle className="text-xl md:text-2xl" data-testid="pie-chart-title">
                  Overall Mood Distribution
                </CardTitle>
                <CardDescription>Total mood breakdown across all time</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {moodStats.length === 0 ? (
              <div className="h-96 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">🥚</div>
                  <p className="text-gray-500">No data to display yet</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <ResponsiveContainer width="100%" height={400} className="max-w-md">
                  <PieChart>
                    <Pie
                      data={getPieChartData()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(props) => <CustomPieLabel {...props} emoji={props.emoji} />}
                      outerRadius={150}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {getPieChartData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div className="space-y-3">
                  {getPieChartData().map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-orange-50 to-pink-50"
                    >
                      <div className="text-3xl">{item.emoji}</div>
                      <div className="flex-1">
                        <div className="font-bold" style={{ color: item.color }}>
                          {item.name}
                        </div>
                        <div className="text-sm text-gray-600">{item.value} entries</div>
                      </div>
                      <div
                        className="w-12 h-12 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Trends;

