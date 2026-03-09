/**
 * MedVR — Patient Procedure Explainer
 * Handles: procedure selection, VR scene control,
 *          frame capture, AI explanation, TTS playback
 */

// ══════════════════════════════════════════
//  DATA — Procedures & Steps
// ══════════════════════════════════════════

const PROCEDURES = {
  cataract: {
    title: "Cataract Surgery",
    color: "#00B4D8",
    video: "videos/cataract.webm",
    videoId: "vid-cataract",
    steps: [
      {
        label: "Examining the cloudy lens",
        demo: "In this step, the ophthalmologist examines your eye's cloudy lens — called a cataract. The lens has become opaque over time, blocking light from reaching your retina. You'll be awake but won't feel pain; numbing eye drops are used. This is just an examination step — no cutting yet. Recovery begins the same day."
      },
      {
        label: "Making the micro-incision",
        demo: "The surgeon creates a tiny incision — just 2–3 mm — at the edge of your cornea. This is so small it usually seals on its own without stitches. You won't feel this due to local anesthetic drops. The incision gives access to the cataract beneath. Pain level is very low; most patients feel only mild pressure."
      },
      {
        label: "Ultrasound breaking the lens (Phacoemulsification)",
        demo: "A special ultrasound probe is inserted through the incision. It vibrates at high frequency to break the cloudy lens into tiny fragments. This painless technique is called phacoemulsification. The fragments are gently suctioned away. This is the most important step — it safely removes the cataract without disturbing the rest of your eye."
      },
      {
        label: "Removing lens fragments",
        demo: "The broken lens pieces are carefully suctioned out through the same tiny incision. This process takes about 10–15 minutes. You may see brief flashes of light — this is completely normal. The eye's natural capsule (a thin membrane) is kept intact to hold the new artificial lens in place."
      },
      {
        label: "Inserting artificial intraocular lens",
        demo: "A clear, foldable artificial lens — called an IOL (intraocular lens) — is folded and inserted through the micro-incision. It unfolds inside your eye and snaps into the natural capsule. This lens will last your lifetime. Vision improvement begins within hours to days. Recovery is 2–6 weeks for full healing. 98% of patients experience significantly better vision."
      }
    ]
  },

  angioplasty: {
    title: "Coronary Angioplasty",
    color: "#EF476F",
    video: "videos/angioplasty.webm",
    videoId: "vid-angioplasty",
    steps: [
      {
        label: "Catheter insertion at the wrist",
        demo: "A thin, flexible tube called a catheter is inserted into an artery in your wrist (or sometimes groin) through a small puncture — not a large cut. Local anesthetic numbs the area. This is NOT open-heart surgery. You'll be awake but relaxed with mild sedation. You won't feel pain in your chest at any point during this procedure."
      },
      {
        label: "Navigating through the artery",
        demo: "The catheter is carefully guided through your blood vessels toward your heart using live X-ray imaging (fluoroscopy). You won't feel the catheter moving — there are no pain nerves inside blood vessels. A special dye (contrast agent) may be injected so doctors can see the blockage clearly. You may feel a brief warm flush when dye is used — this is completely normal."
      },
      {
        label: "Crossing the blockage",
        demo: "A thin wire is threaded through the catheter and gently pushed past the blockage in the coronary artery. This blocked artery was restricting blood flow to your heart muscle, causing your symptoms. The wire creates a path for the balloon catheter to follow. This step requires great precision — your cardiologist has performed this hundreds or thousands of times."
      },
      {
        label: "Balloon inflation",
        demo: "A small balloon at the catheter tip is inflated for 30–60 seconds to compress the plaque and widen the artery. You may feel chest pressure or mild discomfort during inflation — this is normal and brief. The balloon is then deflated and repositioned if needed. This restores blood flow to your heart. The balloon itself is then removed."
      },
      {
        label: "Stent placement",
        demo: "A metal mesh tube called a stent is placed at the blockage site to keep the artery permanently open. Modern stents are often drug-coated to prevent re-narrowing. The stent remains in your body permanently — it becomes part of your artery wall within weeks. Recovery time is 1–2 days in hospital, with full activity resumption in 1–2 weeks. You'll take blood-thinning medication for several months."
      }
    ]
  },

  knee: {
    title: "Knee Replacement Surgery",
    color: "#06D6A0",
    video: "videos/knee_replacement.webm",
    videoId: "vid-knee",
    steps: [
      {
        label: "Assessing the damaged joint",
        demo: "Before surgery begins, your surgical team reviews the extent of cartilage damage and bone erosion from osteoarthritis. In a healthy knee, smooth cartilage cushions the bones. With arthritis, this cartilage wears away, causing bone-on-bone friction, severe pain, and limited mobility. Knee replacement is recommended when pain significantly affects your daily life and other treatments have failed."
      },
      {
        label: "Removing damaged cartilage and bone",
        demo: "The surgeon makes an incision (15–20 cm) down the front of your knee. You'll be under general or spinal anesthesia — completely pain-free. Using precise surgical instruments, the damaged cartilage surfaces are removed from the end of your thigh bone (femur) and shin bone (tibia). Bone is prepared flat and smooth for the implant to attach. Only the damaged surface layer is removed — most of your bone is preserved."
      },
      {
        label: "Placing the metal implants",
        demo: "Metal implant components — made of cobalt-chrome alloy — are attached to the prepared bone surfaces. A component fits the end of your femur (thigh bone) and another fits the top of your tibia (shin bone). These are secured with bone cement or press-fit technology that allows bone to grow into the implant over time. The metal surfaces will bear your weight for the rest of your life — typical implants last 20+ years."
      },
      {
        label: "Inserting the plastic spacer",
        demo: "A smooth polyethylene (medical-grade plastic) spacer is placed between the two metal components. This acts as your new cartilage — allowing the metal components to glide smoothly against each other. The spacer also provides stability and cushioning. Your surgeon tests the range of motion and makes precise adjustments to ensure the joint feels natural and balanced for your body."
      },
      {
        label: "Restoring joint movement",
        demo: "The incision is closed and the new joint is tested for full range of motion. You'll start physiotherapy within 24 hours of surgery — movement is essential for recovery. Most patients walk with assistance the day after surgery. Pain is well-managed with medication. Full recovery takes 3–6 months, but most patients are pain-free and mobile within 6–12 weeks. Over 90% report dramatically improved quality of life."
      }
    ]
  }
};

// ══════════════════════════════════════════
//  STATE
// ══════════════════════════════════════════

let currentProcedure   = null;   // key into PROCEDURES
let currentStepIndex   = 0;
let openAIKey          = '';
let demoMode           = false;
let lastAIResponse     = '';
let synthUtterance     = null;
let isExplaining       = false;

// ══════════════════════════════════════════
//  SCREEN MANAGEMENT
// ══════════════════════════════════════════

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
    s.style.opacity = '0';
  });
  const screen = document.getElementById(id);
  screen.style.display = 'flex';
  requestAnimationFrame(() => {
    screen.classList.add('active');
    screen.style.opacity = '1';
  });
}

// ══════════════════════════════════════════
//  PROCEDURE SELECTION
// ══════════════════════════════════════════

function selectProcedure(key) {
  currentProcedure = key;
  showScreen('api-screen');
}

function saveApiKey() {
  const input = document.getElementById('api-key-input').value.trim();
  if (!input || !input.startsWith('AIza')) {
    showNotification('Enter a valid Gemini API key (starts with AIza)', 'warn');
    return;
  }
  openAIKey = input;
  demoMode  = false;
  initVRScene();
  showScreen('vr-screen');
}

function skipApiKey() {
  demoMode = true;
  openAIKey = '';
  initVRScene();
  showScreen('vr-screen');
}

function goBack() {
  stopSpeech();
  closeAiPanel();
  showScreen('landing-screen');
}

// ══════════════════════════════════════════
//  VR SCENE INITIALISATION
// ══════════════════════════════════════════

function initVRScene() {
  const proc = PROCEDURES[currentProcedure];
  currentStepIndex = 0;

  // HUD title
  document.getElementById('hud-title').textContent = proc.title;

  // Build step indicator dots
  const dotsEl = document.getElementById('step-indicators');
  dotsEl.innerHTML = '';
  proc.steps.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'step-dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => goToStep(i);
    dotsEl.appendChild(dot);
  });

  updateStepLabel();

  // Load video source if available
  const videoEl = document.getElementById(proc.videoId);
  if (videoEl) {
    videoEl.src = proc.video;
    videoEl.load();
    // Try to play; on mobile needs user gesture
    videoEl.play().catch(() => {});
  }

  // Point VR videosphere to correct video
  const sphere = document.getElementById('vr-videosphere');
  if (sphere) sphere.setAttribute('src', '#' + proc.videoId);

  // Update VR text overlays
  setVRText('vr-proc-title', proc.title);
  setVRText('vr-step-label', `Step 1 — ${proc.steps[0].label}`);

  // Rebuild VR dots
  buildVRDots();

  // Register A-Frame click handlers
  registerVRHandlers();
}

function setVRText(entityId, value) {
  const el = document.getElementById(entityId);
  if (el) el.setAttribute('text', 'value', value);
}

function buildVRDots() {
  const proc = PROCEDURES[currentProcedure];
  const container = document.getElementById('vr-dots');
  if (!container) return;
  container.innerHTML = '';
  const totalW = proc.steps.length * 0.2;
  proc.steps.forEach((_, i) => {
    const dot = document.createElement('a-sphere');
    dot.setAttribute('radius', '0.05');
    dot.setAttribute('position', `${-totalW/2 + i*0.2} 0 0`);
    dot.setAttribute('material', `color: ${i === 0 ? '#00B4D8' : '#1a3a5c'}; shader: flat`);
    dot.setAttribute('id', `vr-dot-${i}`);
    container.appendChild(dot);
  });
}

function updateVRDots() {
  const proc = PROCEDURES[currentProcedure];
  proc.steps.forEach((_, i) => {
    const dot = document.getElementById(`vr-dot-${i}`);
    if (dot) dot.setAttribute('material', `color: ${i === currentStepIndex ? '#00B4D8' : '#1a3a5c'}; shader: flat`);
  });
}

function registerVRHandlers() {
  // Explain button
  const explainBtn = document.getElementById('vr-explain-btn');
  if (explainBtn) {
    explainBtn.removeEventListener('click', triggerExplanation);
    explainBtn.addEventListener('click', triggerExplanation);
  }

  // Prev / Next
  const prevBtn = document.getElementById('vr-prev-btn');
  if (prevBtn) {
    prevBtn.removeEventListener('click', prevStep);
    prevBtn.addEventListener('click', prevStep);
  }
  const nextBtn = document.getElementById('vr-next-btn');
  if (nextBtn) {
    nextBtn.removeEventListener('click', nextStep);
    nextBtn.addEventListener('click', nextStep);
  }
}

// ══════════════════════════════════════════
//  STEP NAVIGATION
// ══════════════════════════════════════════

function goToStep(index) {
  const proc = PROCEDURES[currentProcedure];
  if (index < 0 || index >= proc.steps.length) return;

  currentStepIndex = index;
  updateStepLabel();
  updateStepDots();
  updateVRDots();

  const step = proc.steps[index];
  setVRText('vr-step-label', `Step ${index + 1} — ${step.label}`);

  // Seek video to approximate position for each step
  const videoEl = document.getElementById(proc.videoId);
  if (videoEl && videoEl.duration) {
    const fraction = index / proc.steps.length;
    videoEl.currentTime = videoEl.duration * fraction;
  }

  closeAiPanel();
  stopSpeech();
}

function prevStep() { goToStep(currentStepIndex - 1); }
function nextStep() { goToStep(currentStepIndex + 1); }

function updateStepLabel() {
  const proc = PROCEDURES[currentProcedure];
  document.getElementById('step-label').textContent =
    `Step ${currentStepIndex + 1} of ${proc.steps.length}`;
}

function updateStepDots() {
  const proc = PROCEDURES[currentProcedure];
  const dots = document.querySelectorAll('.step-dot');
  dots.forEach((d, i) => {
    d.className = 'step-dot';
    if (i < currentStepIndex) d.classList.add('done');
    if (i === currentStepIndex) d.classList.add('active');
  });
}

// ══════════════════════════════════════════
//  FRAME CAPTURE
// ══════════════════════════════════════════

function captureCurrentFrame() {
  const proc = PROCEDURES[currentProcedure];
  const videoEl = document.getElementById(proc.videoId);
  const canvas   = document.getElementById('capture-canvas');
  const ctx      = canvas.getContext('2d');

  if (videoEl && videoEl.readyState >= 2) {
    canvas.width  = videoEl.videoWidth  || 640;
    canvas.height = videoEl.videoHeight || 360;
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.7).split(',')[1]; // base64
  }

  // Fallback: draw a placeholder with step text
  canvas.width = 640; canvas.height = 360;
  ctx.fillStyle = '#001a2c';
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = '#00B4D8';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(proc.title, 320, 160);
  ctx.fillStyle = '#ffffff';
  ctx.font = '16px sans-serif';
  ctx.fillText(proc.steps[currentStepIndex].label, 320, 200);
  return canvas.toDataURL('image/jpeg', 0.7).split(',')[1];
}

// ══════════════════════════════════════════
//  AI EXPLANATION
// ══════════════════════════════════════════

async function triggerExplanation() {
  if (isExplaining) return;
  isExplaining = true;

  const btn = document.getElementById('explain-btn-2d');
  btn.disabled = true;

  showAiPanel('Analyzing procedure step...');
  stopSpeech();

  try {
    const explanation = demoMode
      ? await getDemoExplanation()
      : await getAIExplanation();

    lastAIResponse = explanation;
    displayAiResponse(explanation);
    speakText(explanation);
  } catch (err) {
    console.error('Explanation error:', err);
    const fallback = PROCEDURES[currentProcedure].steps[currentStepIndex].demo;
    lastAIResponse = fallback;
    displayAiResponse(fallback + '\n\n⚠️ (AI unavailable — showing pre-written explanation)');
    speakText(fallback);
  }

  btn.disabled = false;
  isExplaining = false;
}

async function getDemoExplanation() {
  // Simulate loading delay
  await delay(800);
  return PROCEDURES[currentProcedure].steps[currentStepIndex].demo;
}

async function getAIExplanation() {
  const imageBase64 = captureCurrentFrame();
  const proc = PROCEDURES[currentProcedure];
  const step = proc.steps[currentStepIndex];

  const prompt = `You are a medical explainer for hospital patients.
I am a patient about to undergo ${proc.title}.
This step is called: "${step.label}".
Explain what is happening, pain level, risks, and recovery.
Use simple language. Keep it under 120 words.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${openAIKey}`,
    
    {
       method: 'POST',
       headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': AIzaSyBvjLKYbOZtVh2FymoyCL0J7Qkya32fQuk
    },
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            {
              inline_data: {
                mime_type: 'image/jpeg',
                data: imageBase64        // ← base64 screenshot goes here
              }
            },
            {
              text: prompt               // ← your question goes here
            }
          ]
        }]
      })
    }
  );

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

// ══════════════════════════════════════════
//  AI PANEL UI
// ══════════════════════════════════════════

function showAiPanel(statusText) {
  const panel = document.getElementById('ai-panel');
  const status = document.getElementById('ai-status');
  const textEl = document.getElementById('ai-text');
  const replayBtn = document.getElementById('replay-btn');

  status.textContent = statusText;
  textEl.textContent = '';
  replayBtn.classList.add('hidden');

  panel.classList.remove('hidden');
}

function displayAiResponse(text) {
  const status  = document.getElementById('ai-status');
  const textEl  = document.getElementById('ai-text');
  const replayBtn = document.getElementById('replay-btn');

  status.textContent = 'AI Explanation';
  textEl.textContent = '';
  replayBtn.classList.remove('hidden');

  // Type-writer effect
  let i = 0;
  const interval = setInterval(() => {
    if (i < text.length) {
      textEl.textContent += text[i++];
    } else {
      clearInterval(interval);
    }
  }, 18);
}

function closeAiPanel() {
  document.getElementById('ai-panel').classList.add('hidden');
  stopSpeech();
}

// ══════════════════════════════════════════
//  VOICE / TTS
// ══════════════════════════════════════════

function speakText(text) {
  if (!window.speechSynthesis) return;
  stopSpeech();

  synthUtterance = new SpeechSynthesisUtterance(text);
  synthUtterance.rate  = 0.92;
  synthUtterance.pitch = 1.0;
  synthUtterance.volume = 1.0;

  // Prefer a natural-sounding English voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v =>
    v.name.includes('Samantha') ||
    v.name.includes('Karen')    ||
    v.name.includes('Daniel')   ||
    (v.lang.startsWith('en') && !v.name.includes('Google'))
  ) || voices.find(v => v.lang.startsWith('en'));
  if (preferred) synthUtterance.voice = preferred;

  window.speechSynthesis.speak(synthUtterance);
}

function stopSpeech() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

function replayVoice() {
  if (lastAIResponse) speakText(lastAIResponse);
}

// Voices may load async on some browsers
window.speechSynthesis?.addEventListener?.('voiceschanged', () => {});

// ══════════════════════════════════════════
//  VR — ENTER CARDBOARD
// ══════════════════════════════════════════

// ══════════════════════════════════════════
//  WEBXR ANDROID SETUP
// ══════════════════════════════════════════

let xrSession   = null;
let xrRefSpace  = null;

async function initWebXR() {
  console.log('Initialising WebXR...');

  // Check if WebXR exists
  if (!navigator.xr) {
    console.warn('WebXR not found — polyfill may not have loaded');
    showNotification('WebXR not available on this browser', 'warn');
    return;
  }

  // Check immersive-vr support (Cardboard / headset)
  try {
    const vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
    console.log('immersive-vr supported:', vrSupported);

    if (vrSupported) {
      showNotification('✓ VR headset supported', 'info');
      document.getElementById('enter-vr-btn').style.background = '#06D6A0';
    } else {
      showNotification('VR not supported — try Chrome on Android', 'warn');
    }
  } catch (err) {
    console.error('WebXR check failed:', err);
  }
}

async function enterVR() {
  const scene = document.getElementById('vr-scene');

  // Already in VR — exit
  if (scene.is('vr-mode')) {
    exitVR();
    return;
  }

  // Request gyroscope permission on iOS
  if (typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function') {
    try {
      const perm = await DeviceOrientationEvent.requestPermission();
      if (perm !== 'granted') {
        showNotification('Gyroscope permission denied', 'warn');
        return;
      }
    } catch (err) {
      console.warn('Orientation permission error:', err);
    }
  }

  // Try native WebXR first
  if (navigator.xr) {
    try {
      const supported = await navigator.xr.isSessionSupported('immersive-vr');

      if (supported) {
        // Request WebXR session with Cardboard support
        xrSession = await navigator.xr.requestSession('immersive-vr', {
          requiredFeatures: ['viewer'],
          optionalFeatures: ['local-floor', 'bounded-floor']
        });

        console.log('WebXR session started:', xrSession);

        xrSession.addEventListener('end', () => {
          console.log('WebXR session ended');
          xrSession  = null;
          xrRefSpace = null;
          onExitVR();
        });

        // Hand off to A-Frame to render into the WebXR session
        scene.enterVR();
        onEnterVR();
        return;
      }
    } catch (err) {
      console.warn('WebXR session failed:', err);
      // Fall through to A-Frame fallback
    }
  }

  // Fallback — A-Frame handles it (device orientation mode)
  console.log('Falling back to A-Frame VR mode');
  scene.enterVR();
  onEnterVR();
}

function exitVR() {
  if (xrSession) {
    xrSession.end();
  } else {
    const scene = document.getElementById('vr-scene');
    scene.exitVR();
  }
  onExitVR();
}

function onEnterVR() {
  // Hide 2D UI when inside headset
  document.getElementById('hud-overlay').style.display    = 'none';
  document.getElementById('explain-overlay').style.display = 'none';
  document.getElementById('ai-panel').classList.add('hidden');

  // Update button text
  document.getElementById('enter-vr-btn').innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="7" width="20" height="14" rx="3" stroke="white" stroke-width="2"/>
      <path d="M2 14H22" stroke="white" stroke-width="2"/>
    </svg>
    Exit VR
  `;
}

function onExitVR() {
  // Restore 2D UI
  document.getElementById('hud-overlay').style.display    = 'block';
  document.getElementById('explain-overlay').style.display = 'block';

  // Restore button text
  document.getElementById('enter-vr-btn').innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="7" width="20" height="14" rx="3" stroke="white" stroke-width="2"/>
      <circle cx="8.5" cy="14" r="2.5" stroke="white" stroke-width="1.5"/>
      <circle cx="15.5" cy="14" r="2.5" stroke="white" stroke-width="1.5"/>
    </svg>
    Cardboard VR
  `;
}

// ── A-Frame VR event listeners ─────────────
document.addEventListener('DOMContentLoaded', () => {
  const scene = document.getElementById('vr-scene');
  if (!scene) return;

  scene.addEventListener('enter-vr', onEnterVR);
  scene.addEventListener('exit-vr',  onExitVR);

  // Run WebXR check after A-Frame loads
  scene.addEventListener('loaded', () => {
    console.log('A-Frame scene loaded');
    initWebXR();
  });
});

// ══════════════════════════════════════════
//  WEBXR EXPLICIT SETUP
// ══════════════════════════════════════════

async function initWebXR() {
  // Check if WebXR is available
  if (!navigator.xr) {
    console.warn('WebXR not available — falling back to A-Frame device orientation');
    return;
  }

  // Check Cardboard (immersive-vr) support
  const vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
  console.log('WebXR immersive-vr supported:', vrSupported);

  if (vrSupported) {
    // Show VR button
    document.getElementById('enter-vr-btn').style.display = 'flex';
    showNotification('VR headset detected ✓', 'info');
  } else {
    // Fallback to inline (gyroscope only, no split screen)
    const inlineSupported = await navigator.xr.isSessionSupported('inline');
    console.log('WebXR inline supported:', inlineSupported);
    showNotification('Cardboard VR not detected — using gyroscope mode', 'info');
  }

  // Listen for VR session start/end
  const scene = document.getElementById('vr-scene');
  if (scene) {
    scene.addEventListener('enter-vr', () => {
      console.log('Entered VR mode');
      document.getElementById('explain-overlay').style.display = 'none';
      document.getElementById('hud-overlay').style.display = 'none';
    });

    scene.addEventListener('exit-vr', () => {
      console.log('Exited VR mode');
      document.getElementById('explain-overlay').style.display = 'block';
      document.getElementById('hud-overlay').style.display = 'block';
    });
  }
}

// Run WebXR init when VR screen is shown
const originalInitVRScene = initVRScene;
window.initVRScene = function() {
  originalInitVRScene();
  setTimeout(initWebXR, 500); // wait for A-Frame to load
};

// ══════════════════════════════════════════
//  UTILITY
// ══════════════════════════════════════════

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function showNotification(msg, type = 'info') {
  const n = document.createElement('div');
  n.style.cssText = `
    position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
    background: ${type === 'warn' ? '#EF476F' : '#0077B6'};
    color: white; padding: 12px 24px; border-radius: 10px;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    z-index: 9999; box-shadow: 0 8px 30px rgba(0,0,0,0.4);
    animation: slideUp 0.3s ease;
  `;
  n.textContent = msg;
  document.body.appendChild(n);
  setTimeout(() => n.remove(), 3000);
}

// ══════════════════════════════════════════
//  A-FRAME CUSTOM COMPONENT — rounded-rect
// ══════════════════════════════════════════
// Enables rounded rectangle primitives in A-Frame

AFRAME.registerGeometry('rounded-rect', {
  schema: {
    width:  { default: 1 },
    height: { default: 1 },
    radius: { default: 0.1 }
  },
  init(data) {
    const shape = new THREE.Shape();
    const w = data.width / 2, h = data.height / 2, r = Math.min(data.radius, w, h);
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const geo = new THREE.ShapeGeometry(shape);
    this.geometry = geo;
  }
});

// ══════════════════════════════════════════
//  KEYBOARD SHORTCUTS (desktop dev)
// ══════════════════════════════════════════

document.addEventListener('keydown', e => {
  if (document.getElementById('vr-screen').classList.contains('active')) {
    if (e.key === 'ArrowRight') nextStep();
    if (e.key === 'ArrowLeft')  prevStep();
    if (e.key === ' ' || e.key === 'Enter') triggerExplanation();
    if (e.key === 'Escape') closeAiPanel();
  }
});

// ══════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════

// Pre-load voices
if (window.speechSynthesis) window.speechSynthesis.getVoices();

// Show landing screen
showScreen('landing-screen');

console.log('%cMedVR Patient Explainer loaded 🏥', 'color: #00B4D8; font-weight: bold; font-size: 14px');
console.log('Keyboard shortcuts in VR view: ← → navigate steps, Space = explain, Esc = close panel');
