import React, { useState, useEffect, useRef } from 'react';
import { Video, Play, Square, HelpCircle, SidebarOpen, Target, Timer, Activity, Dumbbell, Zap, Circle, ScanLine, MonitorPlay, Mic, MicOff } from 'lucide-react';

// --- VIDEO FILE MAP ---
const VIDEO_FILES = {
  "squats": "/videos/squats.mp4",             
  "bicep-curls": "/videos/bicep.mp4",         
  "shoulder-press": "/videos/shoulder.mp4",   
  "chest-press": "/videos/chest.mp4",         
  "lunges": "/videos/lunges.mp4",              
  "lateral-raises": "/videos/raises.mp4",      
  "push-ups": "/videos/pushups.mp4",          
  "tricep-dips": "/videos/tricep-dips.mp4",   
  "arm-circles": "/videos/arm-circles.mp4",    
  "plank-hold": "/videos/plank.mp4",
  "russian-twists": "/videos/russian-twists.mp4",   
  "leg-raises": "/videos/leg-raises.mp4",         
  "bicycle-crunches": "/videos/bicycle-crunches.mp4",   
  "superman-hold": "/videos/superman.mp4",      
  "calf_raises": "/videos/calf-raises.mp4",     
  "glute_bridge": "/videos/glute-bridges.mp4",
  "wall-sit": "/videos/wall-sit.mp4",     
  "box-jumps": "/videos/box-jumps.mp4",   
  "step-ups": "/videos/step-ups.mp4",     
  "donkey-kicks": "/videos/donkey-kicks.mp4",    
  "jumping-jacks": "/videos/jumping-jacks.mp4",   
  "mountain-climbers": "/videos/mountain-climbers.mp4",  
  "burpees": "/videos/burpees.mp4",              
  "high-knees": "/videos/high-knees.mp4",
  "bear-crawl": "/videos/bear-crawl.mp4",
  "side-plank": "/videos/side-plank.mp4",
  "shoulder-shrug": "/videos/shoulder-shrug.mp4",
  "pullups": "/videos/pullups.mp4",              
  "single-hand-tricep": "/videos/single-hand-tricep.mp4",
  "crunches": "/videos/crunches.mp4",
  "bridge": "/videos/bridge.mp4",
  "dead-bug": "/videos/dead-bug.mp4"
};

// Simplified UI Components
const Button = ({ children, onClick, disabled, variant = 'default', size = 'default', className = '', ...props }) => {
  const variants = {
    default: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-600 hover:bg-gray-700 text-white',
    destructive: 'bg-red-600 hover:bg-red-700 text-white',
    outline: 'border border-gray-300 hover:bg-gray-100 text-black',
    ghost: 'hover:bg-gray-100 text-black'
  };
  
  const sizes = {
    default: 'px-4 py-2',
    sm: 'px-3 py-1.5 text-sm',
    icon: 'p-2'
  };
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${variants[variant]} ${sizes[size] || sizes.default} rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = '' }) => (
  <div className={`bg-white/50 backdrop-blur-md rounded-xl shadow-sm border border-white/40 ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-blue-100 text-blue-700',
    outline: 'border border-gray-300 text-gray-900'
  };
  
  return (
    <span className={`${variants[variant]} px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${className}`}>
      {children}
    </span>
  );
};

// Exercise Data
const EXERCISES = [
  { id: "squats", name: "Squats", category: "Lower Body", difficulty: "beginner" },
  { id: "bicep-curls", name: "Bicep Curls", category: "Upper Body", difficulty: "beginner" },
  { id: "push-ups", name: "Push Ups", category: "Upper Body", difficulty: "intermediate" },
  { id: "plank-hold", name: "Plank Hold", category: "Core", difficulty: "beginner" },
  { id: "jumping-jacks", name: "Jumping Jacks", category: "Cardio", difficulty: "beginner" },
  { id: "mountain-climbers", name: "Mountain Climbers", category: "Cardio", difficulty: "intermediate" },
  { id: "lunges", name: "Lunges", category: "Lower Body", difficulty: "beginner" },
  { id: "shoulder-press", name: "Shoulder Press", category: "Upper Body", difficulty: "intermediate" },
  { id: "chest-press", name: "Chest Press", category: "Upper Body", difficulty: "intermediate" },
  { id: "lateral-raises", name: "Lateral Raises", category: "Upper Body", difficulty: "intermediate" },
  { id: "glute_bridge", name: "Glute Bridge", category: "Lower Body", difficulty: "beginner" },
  { id: "calf_raises", name: "Calf Raises", category: "Lower Body", difficulty: "beginner" },
  { id: "shoulder-shrug", name: "Shoulder Shrug", category: "Upper Body", difficulty: "beginner" },
  { id: "pullups", name: "Pull Ups", category: "Upper Body", difficulty: "advanced" },
  { id: "single-hand-tricep", name: "Single Arm Triceps", category: "Upper Body", difficulty: "intermediate" },
  { id: "crunches", name: "Crunches", category: "Core", difficulty: "beginner" },
  { id: "dead-bug", name: "Dead Bug", category: "Core", difficulty: "intermediate" }
];

// --- UPDATED VOICE STATUS COMPONENT ---
function VoiceStatus({ status, transcript }) {
  const statusConfig = {
    active: { color: 'bg-green-500', text: 'Ready', icon: <Mic className="w-4 h-4 text-white" /> },
    listening: { color: 'bg-red-500', text: 'Listening', icon: <Activity className="w-4 h-4 text-white animate-pulse" /> },
    processing: { color: 'bg-blue-500', text: 'Thinking', icon: <Activity className="w-4 h-4 text-white animate-spin" /> },
    error: { color: 'bg-gray-500', text: 'Error', icon: <MicOff className="w-4 h-4 text-white" /> },
    inactive: { color: 'bg-gray-300', text: 'Voice Off', icon: <MicOff className="w-4 h-4 text-white" /> }
  };
  
  const config = statusConfig[status] || statusConfig.inactive;
  
  return (
    <div className="flex flex-col items-end gap-2">
        {/* Status Badge */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ${config.color} shadow-sm`}>
            {config.icon}
            <span className="text-xs font-bold text-white uppercase tracking-wider">{config.text}</span>
        </div>
        
        {/* LIVE TRANSCRIPT OVERLAY */}
        {transcript && (
            <div className="bg-black/80 backdrop-blur text-white px-4 py-2 rounded-lg text-sm font-medium max-w-[200px] truncate animate-in fade-in slide-in-from-top-2">
                "{transcript}"
            </div>
        )}
    </div>
  );
}

// Stats Panel Component
function StatsPanel({ repCount, duration, currentExercise }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <Card className="p-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-100 shrink-0">
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500">Reps</p>
            <p className="text-2xl font-bold text-black">{repCount}</p>
          </div>
        </div>
      </Card>

      <Card className="p-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-green-100 shrink-0">
            <Timer className="w-5 h-5 text-green-600" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500">Duration</p>
            <p className="text-2xl font-bold text-black">{duration}</p>
          </div>
        </div>
      </Card>

      <Card className="p-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-purple-100 shrink-0">
            <Activity className="w-5 h-5 text-purple-600" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500">Exercise</p>
            <p className="text-lg font-bold truncate text-black leading-tight">{currentExercise || "None"}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Sidebar Component
function ExerciseSidebar({ exercises, selectedExercise, onSelectExercise, isOpen }) {
  const groupedExercises = exercises.reduce((acc, exercise) => {
    if (!acc[exercise.category]) {
      acc[exercise.category] = [];
    }
    acc[exercise.category].push(exercise);
    return acc;
  }, {});

  const difficultyColors = {
    beginner: "bg-green-100 text-green-700",
    intermediate: "bg-yellow-100 text-yellow-700",
    advanced: "bg-red-100 text-red-700"
  };

  if (!isOpen) return null;

  return (
    <div className="w-72 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden transition-all duration-300">
      <div className="border-b border-gray-200 p-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-100 shrink-0">
            <Dumbbell className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-bold text-base text-black">Gym Assistant</h2>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Workout AI</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin scrollbar-thumb-gray-200">
        {Object.entries(groupedExercises).map(([category, categoryExercises]) => (
          <div key={category} className="mb-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2 px-1">
              <Activity className="w-3 h-3" />
              {category}
            </h3>
            <div className="space-y-1">
              {categoryExercises.map((exercise) => (
                <button
                  key={exercise.id}
                  onClick={() => onSelectExercise(exercise.id)}
                  className={`w-full py-2 px-3 rounded-md text-left transition-all duration-200 ease-in-out flex items-center justify-between group relative ${
                    selectedExercise === exercise.id
                      ? 'bg-blue-50 border border-blue-400 shadow-sm z-10'
                      : 'bg-white border border-transparent hover:bg-gray-50 hover:border-blue-200 hover:shadow-md hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Circle
                      className={`w-1.5 h-1.5 shrink-0 transition-colors ${
                        selectedExercise === exercise.id
                          ? 'fill-blue-600 text-blue-600'
                          : 'fill-gray-300 text-gray-300 group-hover:fill-blue-400 group-hover:text-blue-400'
                      }`}
                    />
                    <span className={`truncate text-sm font-medium transition-colors ${
                        selectedExercise === exercise.id ? 'text-blue-900' : 'text-gray-700 group-hover:text-blue-700'
                    }`}>
                        {exercise.name}
                    </span>
                  </div>
                  <div className={`${difficultyColors[exercise.difficulty]} text-[10px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity ${selectedExercise === exercise.id ? 'opacity-100' : ''}`}>
                    {exercise.difficulty.charAt(0).toUpperCase()}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-gray-200 bg-gray-50 shrink-0">
        <div className="text-[10px] text-gray-500 space-y-1">
          <p className="flex items-center gap-1"><Zap className="w-3 h-3"/> Say "Hey Gym" to start</p>
          <p className="text-blue-600 font-semibold">{exercises.length} exercises ready</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Encapsulates the entire camera setup and detection loop.
 */
const setupPoseDetection = async ({
  videoEl, canvas, selectedExercise, repCounterRef,
  setIsPoseDetected, setFeedback, setRepCount, isWorkoutActive
}) => {
  if (!isWorkoutActive) return;
  
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: "user" },
      audio: false
    });
  } catch (error) {
    console.error('[Camera] Error:', error);
    setFeedback('Error: Camera permission denied.');
    window.VoiceAssistant?.speak('Camera permission denied');
    return;
  }
  
  videoEl.srcObject = stream;
  videoEl.muted = true;
  videoEl.playsInline = true;
  videoEl.autoplay = true;

  await new Promise((resolve) => {
    const onReady = () => {
      videoEl.removeEventListener('loadeddata', onReady);
      videoEl.play().catch(e => console.warn(e));
      resolve();
    };
    if (videoEl.readyState >= 2) onReady();
    else videoEl.addEventListener('loadeddata', onReady);
  });

  const ctx = canvas.getContext('2d');
  canvas.width = videoEl.videoWidth || 640;
  canvas.height = videoEl.videoHeight || 480;

  if (!window.poseDetection) {
    setFeedback('Error: Pose detection not available');
    return;
  }

  const detector = await window.poseDetection.createDetector(
    window.poseDetection.SupportedModels.MoveNet,
    { modelType: window.poseDetection.movenet.modelType.SINGLEPOSE_THUNDER }
  );

  setFeedback("Camera ready. Begin your workout.");
  window.VoiceAssistant?.speak("Camera ready. Begin!");

  const detectPose = async () => {
    if (!videoEl || !isWorkoutActive) {
      if (stream) stream.getTracks().forEach(track => track.stop());
      return;
    }

    try {
      const poses = await detector.estimatePoses(videoEl).catch(err => null);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

      if (poses && poses.length > 0) {
        setIsPoseDetected(true);
        const keypoints = poses[0].keypoints || [];

        keypoints.forEach(kp => {
          if (kp.score > 0.35) {
            ctx.fillStyle = '#00FF99';
            ctx.beginPath();
            ctx.arc(kp.x, kp.y, 5, 0, 2 * Math.PI);
            ctx.fill();
          }
        });

        if (window.Exercises?.run && selectedExercise) {
          window.Exercises.run(
            selectedExercise,
            keypoints,
            repCounterRef.current,
            (msg) => setFeedback(msg),
            (msg) => window.VoiceAssistant?.speak(msg)
          );
          setRepCount(repCounterRef.current.count);
        }

      } else {
        setIsPoseDetected(false);
      }
    } catch (error) {
      console.error('[Camera] Detection error:', error);
    }
    requestAnimationFrame(detectPose);
  };
  detectPose();
};

// Main App Component
export default function GymAssistant() {
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [isPoseDetected, setIsPoseDetected] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [duration, setDuration] = useState('0:00');
  const [feedback, setFeedback] = useState('Select an exercise to begin');
  const [voiceStatus, setVoiceStatus] = useState('inactive');
  const [liveTranscript, setLiveTranscript] = useState(''); // NEW STATE
  const [showHelp, setShowHelp] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [demoVideoSrc, setDemoVideoSrc] = useState(null);
  const demoVideoRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const startTimeRef = useRef(null);
  const repCounterRef = useRef({ count: 0 });
  const selectedExerciseRef = useRef(selectedExercise);

  // Sync ref
  useEffect(() => {
    selectedExerciseRef.current = selectedExercise;
  }, [selectedExercise]);

  const playDemoVideo = (exId) => {
    const file = VIDEO_FILES[exId];
    if (!file) {
      setDemoVideoSrc(null);
      return;
    }
    setDemoVideoSrc(file);
    setTimeout(() => {
        if (demoVideoRef.current) {
            demoVideoRef.current.loop = true;
            demoVideoRef.current.muted = true;
            demoVideoRef.current.play().catch(console.error);
        }
    }, 50);
  };

  const handleSelectExercise = (exerciseId) => {
    setSelectedExercise(exerciseId);
    playDemoVideo(exerciseId);
    const exercise = EXERCISES.find(e => e.id === exerciseId);
    setFeedback(`${exercise.name} selected. Press Start when ready.`);
    window.VoiceAssistant?.speak(`${exercise.name} selected`);
  };

  const handleStart = async () => {
    const ex = selectedExerciseRef.current;
    if (!ex) {
      setFeedback("Please select an exercise first!");
      window.VoiceAssistant?.speak("Please select an exercise first");
      return;
    }

    setIsWorkoutActive(true);
    startTimeRef.current = Date.now();
    setRepCount(0);
    repCounterRef.current = { count: 0 };
    setFeedback("Starting workout... Get ready!");
    window.VoiceAssistant?.speak("Starting workout. Get into position.");

    setTimeout(async () => {
      await setupPoseDetection({
        videoEl: videoRef.current,
        canvas: canvasRef.current,
        selectedExercise: ex,
        repCounterRef,
        setIsPoseDetected,
        setFeedback,
        setRepCount,
        isWorkoutActive: true
      });
    }, 3000);
  };

  const handleStop = () => {
    setIsWorkoutActive(false);
    setIsPoseDetected(false);
    const finalDuration = duration;
    setFeedback(`Workout stopped. Duration: ${finalDuration}`);
    window.VoiceAssistant?.speak(`Workout stopped. You trained for ${finalDuration}`);
    if (videoRef.current) videoRef.current.srcObject = null;
    if (demoVideoRef.current) demoVideoRef.current.pause();
  };

  // --- UPDATED INITIALIZATION WITH CALLBACKS ---
  useEffect(() => {
    const checkScriptsLoaded = setInterval(() => {
      if (window.VoiceAssistant && window.poseDetection && window.Exercises && window.AILocal) {
        clearInterval(checkScriptsLoaded);
        
        try {
          // Initialize Voice with React Callbacks
          window.VoiceAssistant.init({
            onStatus: (status) => setVoiceStatus(status),
            onTranscript: (text) => setLiveTranscript(text)
          });
          console.log('[App] Voice initialized with hooks');
        } catch (error) {
          console.error('[App] Voice init error:', error);
          setVoiceStatus('error');
        }

        window.GymAssistantModule = window.GymAssistantModule || { showingHelp: false, updateDom: () => {} };
        
        window.GymUI = {
          startExercise: handleStart,
          stopExercise: handleStop,
          setExercise: (ex) => {
            setSelectedExercise(ex);
            selectedExerciseRef.current = ex;
            playDemoVideo(ex);
            const exerciseName = EXERCISES.find(e => e.id === ex)?.name || ex;
            setFeedback(`${exerciseName} selected`);
            window.VoiceAssistant?.speak(`${exerciseName} selected`);
          },
          setFeedback: (msg) => setFeedback(msg),
          startTimer: (seconds) => {
            setFeedback(`⏱️ Timer: ${seconds}s`);
            window.VoiceAssistant?.speak(`Timer set for ${seconds} seconds`);
          },
          showExerciseTips: () => {
             const tips = "Keep your form strict, move with control, and breathe properly.";
             setFeedback(`💡 Tips: ${tips}`);
             window.VoiceAssistant?.speak(tips);
          },
          nextExercise: () => {
            const currentIndex = EXERCISES.findIndex(e => e.id === selectedExerciseRef.current);
            const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % EXERCISES.length;
            const next = EXERCISES[nextIndex];
            setSelectedExercise(next.id);
            selectedExerciseRef.current = next.id;
            playDemoVideo(next.id);
            setFeedback(`${next.name} selected`);
            window.VoiceAssistant?.speak(`${next.name} selected`);
          }
        };

        window.GymAssistantModule.updateDom = () => {
          setShowHelp(!!window.GymAssistantModule.showingHelp);
        };
      }
    }, 100);

    return () => clearInterval(checkScriptsLoaded);
  }, []); // Run once on mount

  // Timer Effect
  useEffect(() => {
    if (!isWorkoutActive) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const mins = Math.floor(elapsed / 60);
      const secs = elapsed % 60;
      setDuration(`${mins}:${secs.toString().padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [isWorkoutActive]);

  const selectedExerciseName = selectedExercise 
    ? EXERCISES.find(e => e.id === selectedExercise)?.name 
    : null;

  if (showHelp) {
    return (
      <div className="fixed inset-0 bg-black text-white p-12 overflow-y-auto z-50">
        <h1 className="text-4xl font-bold mb-8">Gym Assistant Help</h1>
        <h2 className="text-2xl font-bold mt-6 mb-4 text-cyan-400">📊 Voice Commands</h2>
        <div className="space-y-2 text-lg">
          <p>Say: "Start squats"</p>
          <p>Say: "Stop exercise"</p>
          <p>Say: "Timer 30 seconds"</p>
        </div>
        <Button onClick={() => setShowHelp(false)} className="mt-12" variant="default">
          ← Return to Workout
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-transparent overflow-hidden">
      <ExerciseSidebar
        exercises={EXERCISES}
        selectedExercise={selectedExercise}
        onSelectExercise={handleSelectExercise}
        isOpen={sidebarOpen}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="border-b border-gray-200 bg-white shrink-0">
          <div className="flex items-center justify-between p-3 gap-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <SidebarOpen className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <Video className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h1 className="font-bold text-lg text-black leading-none">Gym Assistant</h1>
                  {selectedExerciseName && (
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{selectedExerciseName}</Badge>
                      {isWorkoutActive && (
                        <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider animate-pulse">Active</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* UPDATED VOICE STATUS */}
              <VoiceStatus status={voiceStatus} transcript={liveTranscript} />
              
              <Card className="p-1.5">
                <div className="flex items-center gap-2">
                  <Button
                    variant={isWorkoutActive ? "secondary" : "default"}
                    onClick={handleStart}
                    disabled={isWorkoutActive || !selectedExercise}
                    size="sm"
                  >
                    <Play className="w-3 h-3" />
                    Start
                  </Button>
                  <Button
                    variant={isWorkoutActive ? "destructive" : "secondary"}
                    onClick={handleStop}
                    disabled={!isWorkoutActive}
                    size="sm"
                  >
                    <Square className="w-3 h-3" />
                    Stop
                  </Button>
                  <Button variant="outline" onClick={() => setShowHelp(true)} size="sm">
                    <HelpCircle className="w-3 h-3" />
                    Help
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 flex flex-col gap-4 overflow-y-auto">
          <div className="shrink-0">
             <StatsPanel repCount={repCount} duration={duration} currentExercise={selectedExerciseName} />
          </div>

          <div className="flex-1 min-h-[400px] flex w-full gap-4">
            <div className="w-1/2 relative bg-black rounded-xl overflow-hidden border-2 border-dashed border-gray-300 shadow-inner">
              <video ref={videoRef} style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }} playsInline muted autoPlay />
              <canvas ref={canvasRef} className="w-full h-full object-cover" />

              {!isWorkoutActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/95">
                  <div className="text-center space-y-3">
                    <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                      <Video className="w-8 h-8 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-black">Camera Ready</h3>
                      <p className="text-sm text-gray-500">Press Start to begin</p>
                    </div>
                  </div>
                </div>
              )}

              {isWorkoutActive && (
                <div className="absolute top-3 right-3">
                  <div className="px-2 py-1 bg-red-600 rounded flex items-center gap-1.5 shadow-sm">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                    <span className="text-[10px] text-white font-bold tracking-wider">LIVE</span>
                  </div>
                </div>
              )}

              {isPoseDetected && (
                <div className="absolute bottom-3 left-3">
                   <div className="px-2 py-1 bg-blue-600/90 backdrop-blur rounded flex items-center gap-1.5 shadow-sm">
                      <ScanLine className="w-3 h-3 text-white" />
                      <span className="text-[10px] text-white font-bold tracking-wider">DETECTED</span>
                    </div>
                </div>
              )}
            </div>

            <div id="video-panel" className="w-1/2 relative bg-gray-900 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                <video
                  id="demo-video"
                  ref={demoVideoRef}
                  src={demoVideoSrc || undefined}
                  className={`w-full h-full object-contain transition-opacity duration-300 ${demoVideoSrc ? 'opacity-100' : 'opacity-0'}`}
                  loop
                  muted
                  autoPlay
                  playsInline
                  poster="https://placehold.co/640x480/1f2937/FFFFFF?text=Instruction+Video"
                />

                {!demoVideoSrc && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-50/95">
                        <div className="text-center space-y-3">
                            <MonitorPlay className="w-10 h-10 mx-auto text-gray-400" />
                            <h3 className="text-base font-bold text-gray-900">No Video</h3>
                            <p className="text-xs text-gray-500">Select an exercise</p>
                        </div>
                    </div>
                )}
            </div>
          </div>

          <Card className="shrink-0 p-4 border-l-4 border-l-blue-500">
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-800">{feedback}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}