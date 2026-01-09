import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RotateCcw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const SelfCareWheel = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [rotation, setRotation] = useState(0);

  const selfCareTasks = [
    { id: 1, task: '💧 पानी पिएं', description: 'एक गिलास पानी पिएं और हाइड्रेटेड रहें', emoji: '💧' },
    { id: 2, task: '🧹 कमरा साफ करें', description: 'अपने आस-पास की जगह को साफ और व्यवस्थित करें', emoji: '🧹' },
    { id: 3, task: '🎵 संगीत सुनें', description: 'अपनी पसंदीदा धुन सुनें और आराम करें', emoji: '🎵' },
    { id: 4, task: '👥 दोस्त से बात करें', description: 'किसी करीबी से बात करें और जुड़ें', emoji: '👥' },
    { id: 5, task: '🚶 टहलने जाएं', description: '10-15 मिनट की सैर करें और ताजी हवा लें', emoji: '🚶' },
    { id: 6, task: '📖 कुछ पढ़ें', description: 'एक अच्छी किताब या लेख पढ़ें', emoji: '📖' },
    { id: 7, task: '🧘 ध्यान करें', description: '5-10 मिनट का माइंडफुलनेस अभ्यास करें', emoji: '🧘' },
    { id: 8, task: '🍎 स्वस्थ खाना खाएं', description: 'एक पौष्टिक भोजन या स्नैक लें', emoji: '🍎' },
    { id: 9, task: '✍️ जर्नल लिखें', description: 'अपने विचारों और भावनाओं को लिखें', emoji: '✍️' },
    { id: 10, task: '🌱 पौधों की देखभाल करें', description: 'अपने पौधों को पानी दें या बगीचे में समय बिताएं', emoji: '🌱' },
    { id: 11, task: '🎨 कुछ रचनात्मक करें', description: 'ड्राइंग, पेंटिंग या कोई क्राफ्ट करें', emoji: '🎨' },
    { id: 12, task: '😴 आराम करें', description: 'कुछ मिनट आराम करें और अपने शरीर को आराम दें', emoji: '😴' }
  ];

  useEffect(() => {
    // Load completed tasks from localStorage
    const saved = localStorage.getItem('selfCareCompleted');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const today = new Date().toDateString();
        if (parsed.date === today) {
          setCompletedTasks(parsed.tasks || []);
        } else {
          // Reset for new day
          setCompletedTasks([]);
          localStorage.removeItem('selfCareCompleted');
        }
      } catch (e) {
        console.error('Error loading completed tasks:', e);
      }
    }
  }, []);

  const spinWheel = () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    const randomRotation = rotation + 1800 + Math.random() * 360; // Multiple spins + random
    setRotation(randomRotation);
    
    setTimeout(() => {
      const normalizedRotation = ((randomRotation % 360) + 360) % 360;
      const segmentAngle = 360 / selfCareTasks.length;
      const selectedIndex = Math.floor(normalizedRotation / segmentAngle);
      const task = selfCareTasks[selectedIndex];
      
      setSelectedTask(task);
      setIsSpinning(false);
      toast.success(`Selected: ${task.task}`);
    }, 3000);
  };

  const markComplete = (taskId) => {
    if (!completedTasks.includes(taskId)) {
      const newCompleted = [...completedTasks, taskId];
      setCompletedTasks(newCompleted);
      
      // Save to localStorage
      const today = new Date().toDateString();
      localStorage.setItem('selfCareCompleted', JSON.stringify({
        date: today,
        tasks: newCompleted
      }));
      
      toast.success('Task completed! Great job! 🎉');
    }
  };

  const resetDaily = () => {
    setCompletedTasks([]);
    setSelectedTask(null);
    localStorage.removeItem('selfCareCompleted');
    toast.info('Daily tasks reset!');
  };

  return (
    <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-bold text-gray-800">
            Self-Care Wheel 🎡
          </CardTitle>
          <Button
            onClick={resetDaily}
            variant="ghost"
            size="sm"
            className="text-xs"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Wheel */}
        <div className="relative w-full max-w-md mx-auto">
          <div className="relative w-full aspect-square">
            {/* Wheel Container */}
            <div
              className="absolute inset-0 rounded-full border-8 border-white shadow-2xl transition-transform duration-3000 ease-out"
              style={{
                transform: `rotate(${rotation}deg)`,
                background: `conic-gradient(
                  ${selfCareTasks.map((_, i) => {
                    const colors = [
                      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
                      '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
                      '#F8B88B', '#AED6F1', '#A9DFBF', '#F9E79F'
                    ];
                    return colors[i % colors.length];
                  }).join(', ')}
                )`
              }}
            >
              {/* Task Segments */}
              <div className="absolute inset-0">
                {selfCareTasks.map((task, index) => {
                  const angle = (360 / selfCareTasks.length) * index;
                  const segmentAngle = 360 / selfCareTasks.length;
                  return (
                    <div
                      key={task.id}
                      className="absolute inset-0"
                      style={{
                        transform: `rotate(${angle}deg)`,
                        transformOrigin: 'center'
                      }}
                    >
                      <div
                        className="absolute top-0 left-1/2 -translate-x-1/2 text-xs font-bold text-white whitespace-nowrap"
                        style={{
                          transform: `translateX(-50%) translateY(20px) rotate(${segmentAngle / 2}deg)`,
                          transformOrigin: 'center'
                        }}
                      >
                        {task.emoji}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Pointer */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
              <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-red-500"></div>
            </div>
          </div>
        </div>

        {/* Spin Button */}
        <div className="text-center">
          <Button
            onClick={spinWheel}
            disabled={isSpinning}
            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-6 px-8 rounded-full text-lg shadow-lg"
          >
            {isSpinning ? 'Spinning...' : '🎡 Spin the Wheel!'}
          </Button>
        </div>

        {/* Selected Task */}
        {selectedTask && (
          <div className="p-4 rounded-xl bg-white/80 backdrop-blur-sm border-2 border-green-200">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-3xl">{selectedTask.emoji}</span>
                  <h4 className="text-lg font-bold text-gray-800">{selectedTask.task}</h4>
                </div>
                <p className="text-sm text-gray-600">{selectedTask.description}</p>
              </div>
              <Button
                onClick={() => markComplete(selectedTask.id)}
                disabled={completedTasks.includes(selectedTask.id)}
                variant={completedTasks.includes(selectedTask.id) ? "outline" : "default"}
                size="sm"
                className="flex-shrink-0"
              >
                {completedTasks.includes(selectedTask.id) ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-1 text-green-500" />
                    Done
                  </>
                ) : (
                  'Complete'
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Completed Tasks Today */}
        {completedTasks.length > 0 && (
          <div className="p-4 rounded-xl bg-white/60 backdrop-blur-sm">
            <h5 className="text-sm font-bold text-gray-700 mb-2">
              Completed Today: {completedTasks.length}/{selfCareTasks.length}
            </h5>
            <div className="flex flex-wrap gap-2">
              {completedTasks.map(taskId => {
                const task = selfCareTasks.find(t => t.id === taskId);
                return task ? (
                  <span
                    key={taskId}
                    className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {task.emoji} {task.task.split(' ')[0]}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SelfCareWheel;

