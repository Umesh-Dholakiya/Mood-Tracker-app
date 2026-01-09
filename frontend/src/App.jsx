import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "@/App.css";
import Layout from "@/components/Layout.jsx";
import Dashboard from "@/pages/Dashboard.jsx";
import MoodLogger from "@/pages/MoodLogger.jsx";
import CalendarView from "@/pages/CalendarView.jsx";
import Trends from "@/pages/Trends.jsx";
import Export from "@/pages/Export.jsx";
import AIInsights from "@/pages/AIInsights.jsx";
import AIAdvancedFeatures from "@/pages/AIAdvancedFeatures.jsx";
import Achievements from "@/pages/Achievements.jsx";
import ActivityCorrelation from "@/pages/ActivityCorrelation.jsx";
import MoodStories from "@/pages/MoodStories.jsx";
import WeatherTrends from "@/pages/WeatherTrends.jsx";
import FunGames from "@/pages/FunGames.jsx";
import ReflectionPrompts from "@/components/ReflectionPrompts.jsx";
import SmartReminders from "@/components/SmartReminders.jsx";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mood-logger" element={<MoodLogger />} />
          <Route path="/calendar" element={<CalendarView />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/ai-insights" element={<AIInsights />} />
          <Route path="/ai-advanced" element={<AIAdvancedFeatures />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/activity-correlation" element={<ActivityCorrelation />} />
          <Route path="/mood-stories" element={<MoodStories />} />
          <Route path="/weather-trends" element={<WeatherTrends />} />
          <Route path="/fun-games" element={<FunGames />} />
          <Route path="/export" element={<Export />} />
        </Routes>
        <ReflectionPrompts />
        <SmartReminders />
      </Layout>
      <Toaster position="top-right" richColors />
    </BrowserRouter>
  );
}

export default App;

