# MedVR — Patient Procedure Explainer

A Google Cardboard–compatible WebVR app that helps hospital patients understand medical procedures using immersive 360° video and AI-powered voice explanations.

---

## Features

- 🥽 Google Cardboard / WebXR compatible (A-Frame)
- 🎬 360° procedure video playback (3 procedures)
- 🤖 AI step-by-step explanations (Claude Vision API)
- 🔊 Text-to-speech voice playback (Web Speech API)
- 👁 Gaze-based VR interaction (fuse cursor for Cardboard)
- 📱 Demo mode — works without any API key

---

## Procedures Included

| Procedure | Steps | Duration |
|---|---|---|
| Cataract Surgery | 5 steps | 30–45 min |
| Coronary Angioplasty | 5 steps | 1–2 hours |
| Knee Replacement | 5 steps | 2–3 hours |

---

## Quick Start

### 1. Add videos

Place your 360° MP4 videos in the `videos/` folder:

```
videos/
  cataract.mp4
  angioplasty.mp4
  knee_replacement.mp4
```

**Recommended free sources for medical animation videos:**
- [Nucleus Medical Media (YouTube)](https://www.youtube.com/@NucleusHealthVideos) — Search "cataract surgery animation"
- Download with `yt-dlp --format "bestvideo[ext=mp4]" <URL>`
- For true 360° video, search YouTube for "360 cataract surgery" etc.

> **Without real videos:** The app still works! It will display a placeholder screen and the AI will explain based on the step title and procedure context.

### 2. Serve the app

You **must** serve over HTTP — not as a local file (VR and camera APIs require HTTPS or localhost).

```bash
# Python
python3 -m http.server 8080

# Node.js
npx serve .

# VS Code: use Live Server extension
```

Then open: `http://localhost:8080`

### 3. For production / HTTPS

Deploy to any static host:
- **Netlify**: drag & drop the folder
- **Vercel**: `npx vercel`
- **GitHub Pages**: push to repo

---

## Using the App

### On Desktop (development/demo)
1. Open `http://localhost:8080`
2. Select a procedure
3. Choose **Demo Mode** (no API key needed) or enter OpenAI key
4. Use `← →` arrow keys to navigate steps
5. Press `Space` or click **Explain This Step** button

### On Mobile with Google Cardboard
1. Open the URL on your phone (must be HTTPS for VR)
2. Select procedure → enter API key or Demo Mode
3. Tap **Cardboard VR** button (top right)
4. Insert phone into Cardboard headset
5. **Gaze** at buttons for 1.5 seconds to activate them (fuse cursor)

---

## API Key Setup

The app uses the **Anthropic Claude API** for vision-based explanations.

1. Get your API key at [console.anthropic.com](https://console.anthropic.com)
2. Enter it on the API key screen (not stored anywhere)
3. The app calls `claude-sonnet-4-20250514` with the current video frame

**Demo mode** uses pre-written explanations for each step — no API key needed.

---

## Project Structure

```
vr-patient-explainer/
├── index.html      # Main app + A-Frame VR scene
├── script.js       # All logic: VR, AI, TTS, navigation
├── style.css       # Full UI styles
├── README.md       # This file
└── videos/
    ├── cataract.mp4
    ├── angioplasty.mp4
    └── knee_replacement.mp4
```

---

## Customisation

### Add a new procedure
In `script.js`, add to the `PROCEDURES` object:

```js
your_procedure: {
  title: "Your Procedure Name",
  color: "#hexcolor",
  video: "videos/your_video.mp4",
  videoId: "vid-yourprocedure",
  steps: [
    { label: "Step name", demo: "Pre-written explanation text..." },
    // ...
  ]
}
```

Also add `<video id="vid-yourprocedure" ...>` in the A-Frame `<a-assets>` block in `index.html`.

### Change AI prompt
In `script.js`, edit the `systemPrompt` and `userPrompt` variables in `getAIExplanation()`.

### Change voice speed/pitch
In `script.js`, edit `synthUtterance.rate` and `synthUtterance.pitch` in `speakText()`.

---

## Keyboard Shortcuts (Desktop)

| Key | Action |
|---|---|
| `→` | Next step |
| `←` | Previous step |
| `Space` / `Enter` | Explain current step |
| `Esc` | Close AI panel |

---

## Browser Compatibility

| Browser | VR Mode | AI | Voice |
|---|---|---|---|
| Chrome (Android) | ✅ | ✅ | ✅ |
| Safari (iOS) | ⚠️ Limited | ✅ | ✅ |
| Chrome (Desktop) | ✅ | ✅ | ✅ |
| Firefox | ✅ | ✅ | ✅ |

> **iOS Note:** WebXR is limited on Safari. For best Cardboard experience, use Chrome on Android.

---

## Disclaimer

This application is for **educational purposes only**. AI explanations should not replace professional medical advice. Always consult your physician.
