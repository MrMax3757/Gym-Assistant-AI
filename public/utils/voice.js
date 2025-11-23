// voice.js – High Performance Voice Assistant
var VoiceAssistant = (function () {

    let recognition = null;
    let isRecognitionActive = false;
    let isSystemSpeaking = false; // Prevents hearing itself
    
    // Callbacks for React UI
    let onTranscriptUpdate = null;
    let onStatusUpdate = null;

    // Beep sound for command confirmation
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    function playSuccessTone() {
        if (audioContext.state === 'suspended') audioContext.resume();
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        // High pitch "ding"
        osc.frequency.setValueAtTime(880, audioContext.currentTime); // A5
        gain.gain.setValueAtTime(0.1, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.1);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.1);
    }

    // Initialize with callbacks from React
    function init(callbacks = {}) {
        console.log("[VoiceAssistant] Initializing...");
        
        if (callbacks.onTranscript) onTranscriptUpdate = callbacks.onTranscript;
        if (callbacks.onStatus) onStatusUpdate = callbacks.onStatus;

        unlockAudio();
        initRecognition();
        start();
        updateUI("active", "🎤 Ready");
    }

    function unlockAudio() {
        const unlock = () => {
            if (audioContext.state === 'suspended') audioContext.resume();
            document.removeEventListener("click", unlock);
            document.removeEventListener("touchstart", unlock);
        };
        document.addEventListener("click", unlock);
        document.addEventListener("touchstart", unlock);
    }

    function initRecognition() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
            updateUI("error", "❌ Not Supported");
            return;
        }

        recognition = new SR();
        recognition.lang = "en-US";
        recognition.continuous = true; 
        recognition.interimResults = true; 
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            if (isSystemSpeaking) {
                recognition.stop();
                return;
            }
            isRecognitionActive = true;
            updateUI("listening", "🎤 Listening...");
        };

        recognition.onresult = handleSpeech;

        recognition.onerror = (e) => {
            if (e.error === "no-speech") return;

            // If we are speaking, this error is expected/ignored
            if (isSystemSpeaking) return;
            
            console.warn("[Voice] Error:", e.error);
            isRecognitionActive = false;

            if (e.error === "not-allowed") {
                updateUI("error", "❌ Mic Denied");
            } else {
                updateUI("processing", "⚡ Restarting...");
                setTimeout(restartRecognition, 200);
            }
        };

        recognition.onend = () => {
            isRecognitionActive = false;
            // Only restart if we are NOT currently speaking via TTS
            if (!isSystemSpeaking) {
                setTimeout(restartRecognition, 300);
            }
        };
    }

    function restartRecognition() {
        if (isRecognitionActive || isSystemSpeaking) return;
        try { recognition.start(); } 
        catch (e) { console.error("Restart failed", e); }
    }

    function updateUI(status, text) {
        if (onStatusUpdate) onStatusUpdate(status);
        if (onTranscriptUpdate && text) onTranscriptUpdate(text);
    }

    function handleSpeech(e) {
        if (isSystemSpeaking) return;

        const latest = e.results[e.results.length - 1];
        const transcript = latest[0].transcript.toLowerCase().trim();
        const isFinal = latest.isFinal;

        if (onTranscriptUpdate) {
            onTranscriptUpdate(transcript + (isFinal ? "" : "...")); 
        }

        if (isFinal) {
            console.log("[Voice] Final:", transcript);
            try {
                if (window.AILocal) {
                    const result = window.AILocal.handleTranscript(transcript);
                    
                    if (result.actions && result.actions.length > 0) {
                        playSuccessTone(); 
                        updateUI("processing", "✅ Command Executed");
                        
                        // Execute actions
                        result.actions.forEach(act => execute(act));

                        // Handle Reply
                        if (result.reply) {
                            speak(result.reply);
                        } else {
                            setTimeout(() => { updateUI("listening", ""); }, 1500);
                        }
                    }
                }
            } catch (err) {
                console.error(err);
            }
        }
    }

    function execute(act) {
        if (!window.GymUI) return;
        
        switch (act.type) {
            case "start": window.GymUI.startExercise(); break;
            case "stop": window.GymUI.stopExercise(); break;
            case "next": window.GymUI.nextExercise(); break;
            case "set_exercise": window.GymUI.setExercise(act.exercise); break;
            case "timer": window.GymUI.startTimer(act.unit === "minutes" ? act.value * 60 : act.value); break;
            case "tips": window.GymUI.showExerciseTips(); break;
            case "open_help": 
                if (window.GymAssistantModule) {
                    window.GymAssistantModule.showingHelp = true;
                    window.GymAssistantModule.updateDom();
                } 
                break;
            case "close_help":
                if (window.GymAssistantModule) {
                    window.GymAssistantModule.showingHelp = false;
                    window.GymAssistantModule.updateDom();
                } 
                break;
        }
    }

    function speak(text) {
        // 1. Stop listening to prevent self-triggering
        isSystemSpeaking = true;
        if (isRecognitionActive) {
            try { recognition.stop(); } catch(e){}
        }

        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.volume = 1;
        u.rate = 1;
        u.pitch = 1;

        // 2. Restart listening only after speaking finishes
        u.onend = () => {
            isSystemSpeaking = false;
            updateUI("listening", ""); 
            restartRecognition();
        };
        
        u.onerror = () => {
            isSystemSpeaking = false;
            updateUI("listening", ""); 
            restartRecognition();
        };

        speechSynthesis.speak(u);
    }

    function start() { try { recognition.start(); } catch(e){} }
    function stop() { try { recognition.stop(); } catch(e){} }

    return { init, start, stop, speak };
})();