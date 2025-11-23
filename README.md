**File:** `README.md`

````markdown
# 🏋️‍♂️ Gym AI Assistant

A smart, voice-activated personal trainer that runs entirely in your browser. This application uses computer vision (TensorFlow.js) to track your movements via webcam, count your reps in real-time, check your form, and respond to voice commands.

## ✨ Features

* **Real-time Pose Detection**: Uses MoveNet Thunder for high-accuracy body tracking.
* **Smart Rep Counting**: Mathematical logic calculates angles and distances to count reps for 30+ exercises.
* **Form Correction**: Provides audio feedback (e.g., "Go lower", "Keep back straight") if your form breaks.
* **Voice Control**: Completely hands-free operation. Say "Start workout", "Next exercise", or set timers.
* **Zero Latency Voice**: Custom "Anti-Echo" logic ensures the AI never listens to itself speaking.
* **Privacy First**: All processing happens locally in the browser. No video is sent to the cloud.
* **Modern UI**: Clean light-mode dashboard with high-contrast dark video feeds for better visibility.

## 🛠️ Tech Stack

* **Frontend**: React (Vite)
* **Styling**: Tailwind CSS
* **Icons**: Lucide React
* **AI/CV**: TensorFlow.js / MoveNet (Pose Detection)
* **Voice**: Web Speech API (SpeechRecognition & SpeechSynthesis)

vercel link for GYM Assistant Ai :- gym-assistant-ai.vercel.app

## 🚀 Installation & Setup

### 1. Prerequisites
Ensure you have **Node.js** (v16+) installed on your machine.

### 2. Clone or Create Project
If you haven't already, create a new Vite project:
```bash
npm create vite@latest gym-ai -- --template react
cd gym-ai
````

### 3\. Install Dependencies

Install the required packages for React, Icons, and TensorFlow:

```bash
npm install lucide-react @tensorflow/tfjs-core @tensorflow/tfjs-converter @tensorflow/tfjs-backend-webgl @tensorflow-models/pose-detection
```

*Note: You also need Tailwind CSS configured.*

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 4\. Add Project Files

Ensure the following files (provided in the source code) are in your `src` folder:

  * `App.jsx`
  * `main.jsx`
  * `index.css`
  * `exercises.js`
  * `voice.js`
  * `ai_local.js`

### 5\. Run the App

```bash
npm run dev
```

Open your browser to `http://localhost:5173` (or the port shown in terminal).

## 🗣️ Voice Commands

The AI is always listening (unless it is speaking). You can use these commands:

| Command Category | Examples |
| :--- | :--- |
| **Controls** | "Start workout", "Stop exercise", "Pause", "Resume" |
| **Navigation** | "Next exercise", "Skip", "Previous" |
| **Selection** | "Select Squats", "Switch to Bicep Curls", "Chest Press" |
| **Tools** | "Timer 30 seconds", "Set timer for 1 minute" |
| **Help** | "Open help", "What can I say?", "Show tips" |

## 📂 Project Structure

  * **`App.jsx`**: The main UI layout. Handles the webcam feed, video player, and state management (reps, duration).
  * **`exercises.js`**: The "Math Brain". Contains the geometry logic to calculate angles (e.g., elbow angle for curls) and count reps based on state machines.
  * **`voice.js`**: The "Mouth & Ears". Handles text-to-speech and microphone input. Includes logic to turn off the mic while speaking to prevent feedback loops.
  * **`ai_local.js`**: The "Interpreter". Takes raw text from the voice recognition and maps it to specific actions (e.g., mapping "bench press" -\> `chest-press`).

## 🔧 Troubleshooting

**1. Camera not working?**

  * Ensure you have allowed camera permissions in the browser.
  * Check if another app (Zoom, Teams) is using the camera.

**2. Voice not working?**

  * Use **Google Chrome** or **Microsoft Edge** (best support for Web Speech API).
  * Ensure microphone permissions are granted.

**3. Reps not counting?**

  * Make sure your full body is visible for leg exercises (Squats, Lunges).
  * Make sure your upper body is visible for arm exercises.
  * The AI requires a "full range of motion" to count a rep.

## 📝 License

This project is open-source. Feel free to modify and improve\!

```
```
