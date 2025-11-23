// Load TensorFlow and other scripts dynamically
const scripts = [
  'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.13.0/dist/tf.min.js',
  'https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection/dist/pose-detection.min.js',
  '/utils/exercises.js',
  '/utils/ai_local.js',
  '/utils/voice.js'
];

scripts.forEach(src => {
  const script = document.createElement('script');
  script.src = src;
  document.head.appendChild(script);
});