import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, RefreshCw } from "lucide-react";

const DailyAffirmation = ({ currentMood }) => {
  const [affirmation, setAffirmation] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);

  const affirmations = {
    'great': [
      'आप शानदार कर रहे हैं! चमकते रहें! ✨',
      'हर दिन एक नई शुरुआत है। इसे गिनें! 🌟',
      'आपकी सकारात्मक ऊर्जा संक्रामक है! 😊',
      'आज आपका दिन है! इसे जीएं! 🎉'
    ],
    'good': [
      'छोटे कदम बड़े बदलाव लाते हैं। चलते रहें! 💪',
      'आप सही रास्ते पर हैं! 🎯',
      'प्रगति, पूर्णता नहीं। आप बढ़िया कर रहे हैं! 🌈',
      'आपकी यात्रा महत्वपूर्ण है। जारी रखें! 🚀'
    ],
    'happy': [
      'खुशी आपके अंदर है। इसे महसूस करें! 😊',
      'आपकी खुशी दूसरों को प्रेरित करती है! 🌈',
      'इस पल का आनंद लें! यह आपका है! 🎊',
      'आप जहां हैं, वहीं होना चाहिए। 🌟'
    ],
    'excited': [
      'इस ऊर्जा को कार्रवाई में बदलें! ⚡',
      'आपकी उत्सुकता संक्रामक है! 🎉',
      'बड़े सपने देखें और उन्हें पूरा करें! 🌟',
      'आपकी उत्सुकता आपकी ताकत है! 💪'
    ],
    'calm': [
      'इस शांति को बनाए रखें। ☮️',
      'आप शांत और केंद्रित हैं। 🧘',
      'शांति आपके अंदर है। इसे महसूस करें। 🌸',
      'आप शांतिपूर्ण और शक्तिशाली हैं। 💙'
    ],
    'okay': [
      'एक छोटी सकारात्मक कार्रवाई आज़माएं। ✨',
      'थोड़ी सी चलने से मदद मिल सकती है। 🚶',
      'आप वहीं हैं जहाँ होने चाहिए। 🌟',
      'हर भावना वैध है। अपनी भावनाओं का सम्मान करें। 💙'
    ],
    'sad': [
      'यह दुख भी गुजर जाएगा। आप मजबूत हैं! 💪',
      'हर बादल के पीछे सूरज छुपा होता है। ☀️',
      'आपने अब तक 100% बुरे दिनों को पार किया है। 🌈',
      'यह भावना अस्थायी है। बेहतर दिन आने वाले हैं। 💙'
    ],
    'anxious': [
      'गहरी सांस लें। आप इसे संभाल सकते हैं। 🧘',
      'चिंता अस्थायी है, आपकी ताकत स्थायी है। 💪',
      'जो आप नियंत्रित कर सकते हैं, उस पर ध्यान दें। 🌸',
      'आप सुरक्षित हैं। इस पल में रहें। 💙'
    ],
    'angry': [
      'आपकी भावनाएं वैध हैं। उन्हें संसाधित करने का समय लें। 💭',
      'इस ऊर्जा को कुछ सकारात्मक में बदलें। ⚡',
      'गुस्सा महसूस करना ठीक है। मायने रखता है कि आप कैसे प्रतिक्रिया देते हैं। 🌸',
      'गहरी सांस लें। आप शांत हो सकते हैं। 🧘'
    ],
    'bad': [
      'कठिन समय टिकते नहीं, लेकिन मजबूत लोग टिकते हैं। 💪',
      'बुरे दिन होना ठीक है। कल एक नई शुरुआत है। 🌅',
      'यह भी गुजर जाएगा। आप लचीले हैं! 🌈',
      'आप मजबूत हैं। आप इसे पार करेंगे। 💙'
    ],
    'awful': [
      'आपको अपने साथ दयालु होने की अनुमति है। 💝',
      'मदद मांगने में कोई शर्म नहीं है। 🤗',
      'हर रात के बाद एक नया सवेरा आता है। ☀️',
      'आप अकेले नहीं हैं। मैं यहां हूं आपके लिए। 💙'
    ],
    'default': [
      'आप वहीं हैं जहाँ होने चाहिए। प्रक्रिया पर भरोसा करें। 🌟',
      'हर भावना वैध है। अपनी भावनाओं का सम्मान करें। 💙',
      'आत्म-जागरूकता विकास की पहली सीढ़ी है। 📊',
      'आप बढ़ रहे हैं, और यही मायने रखता है। 🌱'
    ]
  };

  useEffect(() => {
    generateAffirmation();
  }, [currentMood]);

  const generateAffirmation = () => {
    const moodType = currentMood?.type || 'default';
    const moodAffirmations = affirmations[moodType] || affirmations['default'];
    const randomAffirmation = moodAffirmations[Math.floor(Math.random() * moodAffirmations.length)];
    setAffirmation(randomAffirmation);
    setShowAnimation(true);
    setTimeout(() => setShowAnimation(false), 1000);
  };

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            Daily Affirmation
          </h3>
          <Button
            onClick={generateAffirmation}
            variant="ghost"
            size="sm"
            className="hover:bg-white/50"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        
        {affirmation && (
          <div className={`text-center p-4 rounded-xl bg-white/80 backdrop-blur-sm border-2 border-yellow-200 transition-all duration-300 ${
            showAnimation ? 'scale-105' : 'scale-100'
          }`}>
            <p className="text-base font-medium text-gray-800 leading-relaxed">
              "{affirmation}"
            </p>
          </div>
        )}

        <p className="text-xs text-gray-500 text-center mt-3">
          Click refresh for a new affirmation
        </p>
      </CardContent>
    </Card>
  );
};

export default DailyAffirmation;

