import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, PenLine, Calendar, TrendingUp, Download, Menu, X, Sparkles, Trophy, Activity, BookOpen, Cloud, Gamepad2, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: "/dashboard", icon: Home, label: "Dashboard" },
    { path: "/mood-logger", icon: PenLine, label: "Log Mood" },
    { path: "/calendar", icon: Calendar, label: "Calendar" },
    { path: "/trends", icon: TrendingUp, label: "Trends" },
    { path: "/ai-insights", icon: Sparkles, label: "AI Insights" },
    { path: "/ai-advanced", icon: Brain, label: "AI Advanced" },
    { path: "/achievements", icon: Trophy, label: "Achievements" },
    { path: "/activity-correlation", icon: Activity, label: "Activities" },
    { path: "/mood-stories", icon: BookOpen, label: "Mood Stories" },
    { path: "/weather-trends", icon: Cloud, label: "Weather Trends" },
    { path: "/fun-games", icon: Gamepad2, label: "Fun & Games" },
    { path: "/export", icon: Download, label: "Export" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md shadow-sm">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="text-3xl">🌈</div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
              Mood Tracker
            </h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-testid="mobile-menu-button"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-white/80 backdrop-blur-xl shadow-lg flex-col p-6 z-40">
        <div className="flex items-center gap-3 mb-8">
          <div className="text-4xl">🌈</div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
              Mood Tracker
            </h1>
            <p className="text-xs text-gray-500">Track your emotions</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all duration-200 ${
                  isActive(item.path)
                    ? "bg-gradient-to-r from-orange-400 to-pink-400 text-white shadow-md"
                    : "text-gray-600 hover:bg-orange-100/50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Sidebar - Mobile */}
      {sidebarOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-white shadow-2xl flex flex-col p-6 z-50 transform transition-transform duration-300">
            <div className="flex items-center gap-3 mb-8 mt-16">
              <div className="text-4xl">🌈</div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                  Mood Tracker
                </h1>
                <p className="text-xs text-gray-500">Track your emotions</p>
              </div>
            </div>

            <nav className="flex-1 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    data-testid={`mobile-nav-${item.label.toLowerCase().replace(' ', '-')}`}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all duration-200 ${
                      isActive(item.path)
                        ? "bg-gradient-to-r from-orange-400 to-pink-400 text-white shadow-md"
                        : "text-gray-600 hover:bg-orange-100/50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main className="lg:ml-64 pt-20 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
};

export default Layout;

