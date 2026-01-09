import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bell, Moon } from "lucide-react";
import { toast } from "sonner";

const SmartReminders = () => {
  const [showReminder, setShowReminder] = useState(false);
  const [lastMoodDate, setLastMoodDate] = useState(null);

  useEffect(() => {
    // Check if user hasn't logged mood in 2 days
    const checkReminder = () => {
      const lastDate = localStorage.getItem("lastMoodDate");
      if (lastDate) {
        const last = new Date(lastDate);
        const today = new Date();
        const daysDiff = Math.floor((today - last) / (1000 * 60 * 60 * 24));
        
        if (daysDiff >= 2) {
          setLastMoodDate(lastDate);
          setShowReminder(true);
        }
      } else {
        // First time user - show reminder after 1 day
        const firstVisit = localStorage.getItem("firstVisit");
        if (!firstVisit) {
          localStorage.setItem("firstVisit", new Date().toISOString());
        } else {
          const first = new Date(firstVisit);
          const today = new Date();
          const daysDiff = Math.floor((today - first) / (1000 * 60 * 60 * 24));
          if (daysDiff >= 1) {
            setShowReminder(true);
          }
        }
      }
    };

    checkReminder();
    
    // Check every hour
    const interval = setInterval(checkReminder, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDismiss = () => {
    setShowReminder(false);
    // Update last reminder time
    localStorage.setItem("lastReminderTime", new Date().toISOString());
  };

  const getReminderMessage = () => {
    if (!lastMoodDate) {
      return {
        title: "Welcome! 👋",
        message: "Start tracking your mood today to understand your emotional patterns better!",
        emoji: "🌟"
      };
    }
    
    const last = new Date(lastMoodDate);
    const today = new Date();
    const daysDiff = Math.floor((today - last) / (1000 * 60 * 60 * 24));
    
    if (daysDiff >= 3) {
      return {
        title: "We miss you! 💙",
        message: `It's been ${daysDiff} days since your last mood entry. How are you feeling today?`,
        emoji: "💭"
      };
    }
    
    return {
      title: "Time to check in! ⏰",
      message: "You haven't logged your mood in a while. Take a moment to reflect!",
      emoji: "📝"
    };
  };

  const reminder = getReminderMessage();

  return (
    <Dialog open={showReminder} onOpenChange={setShowReminder}>
      <DialogContent className="max-w-md border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-50">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-full">
              <Bell className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <DialogTitle className="text-2xl">{reminder.title}</DialogTitle>
              <DialogDescription className="text-base mt-2">
                {reminder.message}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <div className="py-4">
          <div className="text-center mb-4">
            <div className="text-6xl mb-2">{reminder.emoji}</div>
          </div>
          
          <div className="flex gap-3">
            <Button
              onClick={() => {
                window.location.href = "/mood-logger";
                handleDismiss();
              }}
              className="flex-1 bg-gradient-to-r from-blue-400 to-indigo-400 hover:from-blue-500 hover:to-indigo-500"
            >
              Log Mood Now
            </Button>
            <Button
              variant="outline"
              onClick={handleDismiss}
              className="border-blue-300 text-blue-700 hover:bg-blue-100"
            >
              Later
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SmartReminders;

