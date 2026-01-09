import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, X } from "lucide-react";
import { format } from "date-fns";

const REFLECTION_PROMPTS = [
  {
    id: "daily_best",
    question: "Aaj ka sabse achha moment kya tha?",
    english: "What was the best moment of today?",
    type: "daily"
  },
  {
    id: "grateful",
    question: "Aap kis cheez ke liye grateful hain?",
    english: "What are you grateful for?",
    type: "daily"
  },
  {
    id: "learned",
    question: "Aapne aaj kya seekha?",
    english: "What did you learn today?",
    type: "daily"
  },
  {
    id: "challenge",
    question: "Aaj aapke saamne kya challenge aaya?",
    english: "What challenge did you face today?",
    type: "daily"
  },
  {
    id: "week_highlights",
    question: "Is hafte ke top 3 highlights kya the?",
    english: "What were the top 3 highlights of this week?",
    type: "weekly"
  },
  {
    id: "week_growth",
    question: "Is hafte aapne kya growth dekhi?",
    english: "What growth did you see this week?",
    type: "weekly"
  },
  {
    id: "week_gratitude",
    question: "Is hafte ke liye aap kiske liye grateful hain?",
    english: "What are you grateful for this week?",
    type: "weekly"
  }
];

const ReflectionPrompts = ({ onReflectionSubmit }) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState(null);
  const [response, setResponse] = useState("");
  const [lastPromptDate, setLastPromptDate] = useState(null);
  const [promptType, setPromptType] = useState("daily");

  useEffect(() => {
    // Check if we should show a prompt
    const checkAndShowPrompt = () => {
      const today = format(new Date(), "yyyy-MM-dd");
      const lastDate = localStorage.getItem("lastReflectionDate");
      const lastType = localStorage.getItem("lastReflectionType");

      // Show daily prompt once per day
      if (lastDate !== today) {
        const dailyPrompts = REFLECTION_PROMPTS.filter(p => p.type === "daily");
        const randomDaily = dailyPrompts[Math.floor(Math.random() * dailyPrompts.length)];
        setCurrentPrompt(randomDaily);
        setPromptType("daily");
        setShowPrompt(true);
      }
      // Show weekly prompt on Sundays
      else if (new Date().getDay() === 0 && lastType !== "weekly") {
        const weeklyPrompts = REFLECTION_PROMPTS.filter(p => p.type === "weekly");
        const randomWeekly = weeklyPrompts[Math.floor(Math.random() * weeklyPrompts.length)];
        setCurrentPrompt(randomWeekly);
        setPromptType("weekly");
        setShowPrompt(true);
      }
    };

    // Check immediately
    checkAndShowPrompt();

    // Also check periodically (every hour)
    const interval = setInterval(checkAndShowPrompt, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = () => {
    if (response.trim()) {
      const today = format(new Date(), "yyyy-MM-dd");
      localStorage.setItem("lastReflectionDate", today);
      localStorage.setItem("lastReflectionType", promptType);
      
      if (onReflectionSubmit) {
        onReflectionSubmit({
          prompt: currentPrompt,
          response: response.trim(),
          date: today,
          type: promptType
        });
      }
      
      setResponse("");
      setShowPrompt(false);
      setCurrentPrompt(null);
    }
  };

  const handleSkip = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    localStorage.setItem("lastReflectionDate", today);
    localStorage.setItem("lastReflectionType", promptType);
    setResponse("");
    setShowPrompt(false);
    setCurrentPrompt(null);
  };

  const handleManualOpen = (type = "daily") => {
    const prompts = REFLECTION_PROMPTS.filter(p => p.type === type);
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    setCurrentPrompt(randomPrompt);
    setPromptType(type);
    setShowPrompt(true);
  };

  return (
    <>
      {/* Manual Trigger Button - Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <Button
          onClick={() => handleManualOpen("daily")}
          className="rounded-full w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:via-pink-500 shadow-lg hover:shadow-xl transition-all"
          title="Daily Reflection"
        >
          <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
        </Button>
      </div>

      {/* Reflection Dialog */}
      <Dialog open={showPrompt} onOpenChange={setShowPrompt}>
        <DialogContent className="max-w-lg mx-4 border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-500" />
                <DialogTitle className="text-2xl text-gray-800">
                  Daily Reflection
                </DialogTitle>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSkip}
                className="rounded-full"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <DialogDescription className="text-base text-gray-700 pt-2">
              {currentPrompt && (
                <>
                  <p className="font-semibold mb-1">{currentPrompt.question}</p>
                  <p className="text-sm text-gray-600 italic">({currentPrompt.english})</p>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <Textarea
              placeholder="Apne thoughts share karein..."
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              className="min-h-[120px] border-2 border-purple-200 focus:border-purple-400 rounded-xl text-base resize-none"
              rows={5}
            />
            
            <div className="flex gap-3">
              <Button
                onClick={handleSubmit}
                disabled={!response.trim()}
                className="flex-1 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:via-pink-500 text-white font-bold rounded-xl"
              >
                Submit ✨
              </Button>
              <Button
                onClick={handleSkip}
                variant="outline"
                className="border-purple-300 text-purple-700 hover:bg-purple-100 rounded-xl"
              >
                Skip
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReflectionPrompts;

