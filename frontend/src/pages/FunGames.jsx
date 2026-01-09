import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Target, Zap, Heart, Star } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FunGames = () => {
  const [moodStreak, setMoodStreak] = useState(0);
  const [totalMoods, setTotalMoods] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [emojiMatchScore, setEmojiMatchScore] = useState(0);
  const [showEmojiGame, setShowEmojiGame] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [moodsRes, achievementsRes] = await Promise.all([
        axios.get(`${API}/moods`),
        axios.get(`${API}/achievements`)
      ]);
      
      setTotalMoods(moodsRes.data.length);
      if (achievementsRes.data) {
        setMoodStreak(achievementsRes.data.current_streak || 0);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Emoji Matching Game
  const EmojiMatchGame = () => {
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [moves, setMoves] = useState(0);
    const [gameStarted, setGameStarted] = useState(false);

    const emojiPairs = [
      '😊', '😄', '😍', '🤩', '😎', '🥳',
      '🎉', '🎊', '🌟', '⭐', '💫', '✨'
    ];

    const startGame = () => {
      const gameCards = [...emojiPairs, ...emojiPairs]
        .sort(() => Math.random() - 0.5)
        .map((emoji, index) => ({ id: index, emoji, flipped: false }));
      
      setCards(gameCards);
      setFlipped([]);
      setMatched([]);
      setMoves(0);
      setGameStarted(true);
    };

    const handleCardClick = (cardId) => {
      if (flipped.length === 2 || matched.includes(cardId) || flipped.includes(cardId)) return;

      const newFlipped = [...flipped, cardId];
      setFlipped(newFlipped);

      if (newFlipped.length === 2) {
        setMoves(moves + 1);
        const [first, second] = newFlipped;
        if (cards[first].emoji === cards[second].emoji) {
          setMatched([...matched, first, second]);
          setFlipped([]);
          if (matched.length + 2 === cards.length) {
            toast.success(`Game Complete! Moves: ${moves + 1}`);
            setGameScore(gameScore + 100);
          }
        } else {
          setTimeout(() => setFlipped([]), 1000);
        }
      }
    };

    return (
      <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-6 h-6 text-purple-500" />
            Emoji Memory Match
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!gameStarted ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">Match the emoji pairs!</p>
              <Button onClick={startGame} className="bg-gradient-to-r from-purple-500 to-pink-500">
                Start Game
              </Button>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-medium">Moves: {moves}</span>
                <span className="text-sm font-medium">
                  Matched: {matched.length / 2} / {emojiPairs.length}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {cards.map((card) => {
                  const isFlipped = flipped.includes(card.id) || matched.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      onClick={() => handleCardClick(card.id)}
                      className={`aspect-square rounded-xl border-2 transition-all duration-300 ${
                        isFlipped
                          ? 'bg-white border-purple-400'
                          : 'bg-purple-200 border-purple-300 hover:bg-purple-300'
                      }`}
                    >
                      {isFlipped ? (
                        <span className="text-3xl">{card.emoji}</span>
                      ) : (
                        <span className="text-2xl">❓</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {matched.length === cards.length && (
                <div className="mt-4 text-center">
                  <Button onClick={startGame} variant="outline">
                    Play Again
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // Mood Guessing Game
  const MoodGuessingGame = () => {
    const [currentMood, setCurrentMood] = useState(null);
    const [options, setOptions] = useState([]);
    const [score, setScore] = useState(0);
    const [round, setRound] = useState(0);
    const [gameActive, setGameActive] = useState(false);

    const allMoods = [
      { type: 'great', emoji: '😄', label: 'Great' },
      { type: 'good', emoji: '🙂', label: 'Good' },
      { type: 'happy', emoji: '😊', label: 'Happy' },
      { type: 'sad', emoji: '😢', label: 'Sad' },
      { type: 'anxious', emoji: '😰', label: 'Anxious' },
      { type: 'angry', emoji: '😠', label: 'Angry' },
      { type: 'excited', emoji: '🤩', label: 'Excited' },
      { type: 'calm', emoji: '😌', label: 'Calm' }
    ];

    const startGame = () => {
      setScore(0);
      setRound(0);
      setGameActive(true);
      nextQuestion();
    };

    const nextQuestion = () => {
      const randomMood = allMoods[Math.floor(Math.random() * allMoods.length)];
      setCurrentMood(randomMood);
      
      // Create options with correct answer + 3 random wrong answers
      const wrongOptions = allMoods
        .filter(m => m.type !== randomMood.type)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      
      const allOptions = [randomMood, ...wrongOptions].sort(() => Math.random() - 0.5);
      setOptions(allOptions);
    };

    const handleAnswer = (selectedMood) => {
      if (selectedMood.type === currentMood.type) {
        setScore(score + 10);
        toast.success('Correct! +10 points 🎉');
      } else {
        toast.error('Wrong! Try again.');
      }
      
      setRound(round + 1);
      if (round < 9) {
        setTimeout(nextQuestion, 1000);
      } else {
        setGameActive(false);
        toast.success(`Game Over! Final Score: ${score + (selectedMood.type === currentMood.type ? 10 : 0)}`);
        setGameScore(gameScore + score);
      }
    };

    return (
      <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-blue-500" />
            Mood Guessing Game
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!gameActive ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">Guess the mood from emoji!</p>
              <Button onClick={startGame} className="bg-gradient-to-r from-blue-500 to-cyan-500">
                Start Game
              </Button>
            </div>
          ) : (
            <div>
              <div className="text-center mb-6">
                <div className="text-8xl mb-4">{currentMood?.emoji}</div>
                <p className="text-sm text-gray-600 mb-2">Round {round + 1}/10</p>
                <p className="text-lg font-bold">Score: {score}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {options.map((mood) => (
                  <Button
                    key={mood.type}
                    onClick={() => handleAnswer(mood)}
                    variant="outline"
                    className="h-16 text-lg"
                  >
                    {mood.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="page-transition max-w-6xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Fun & Games 🎮
        </h1>
        <p className="text-gray-600 text-lg">
          Play games, earn points, and have fun while tracking your mood!
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-100 to-orange-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-800">Mood Streak</p>
                <p className="text-3xl font-bold text-orange-900 mt-2">
                  {moodStreak} 🔥
                </p>
              </div>
              <Trophy className="w-12 h-12 text-orange-600 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-pink-100 to-pink-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-pink-800">Total Moods</p>
                <p className="text-3xl font-bold text-pink-900 mt-2">
                  {totalMoods} 📝
                </p>
              </div>
              <Heart className="w-12 h-12 text-pink-600 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-100 to-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-800">Game Score</p>
                <p className="text-3xl font-bold text-purple-900 mt-2">
                  {gameScore} ⭐
                </p>
              </div>
              <Star className="w-12 h-12 text-purple-600 opacity-70" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EmojiMatchGame />
        <MoodGuessingGame />
      </div>

      {/* Achievement Badges */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Your Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {moodStreak >= 7 && (
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200">
                <div className="text-4xl mb-2">🔥</div>
                <p className="text-sm font-bold">7 Day Streak</p>
              </div>
            )}
            {totalMoods >= 20 && (
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200">
                <div className="text-4xl mb-2">📝</div>
                <p className="text-sm font-bold">20 Moods Logged</p>
              </div>
            )}
            {gameScore >= 100 && (
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
                <div className="text-4xl mb-2">🎮</div>
                <p className="text-sm font-bold">Gamer</p>
              </div>
            )}
            {moodStreak >= 30 && (
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
                <div className="text-4xl mb-2">⭐</div>
                <p className="text-sm font-bold">30 Day Master</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FunGames;

