import { useEffect, useId, useState } from 'react';
import { Volume2 } from 'lucide-react';

const QUIPS = [
  'Mind holding my star? I’m sorting your tabs.',
  'Sailing past YouTube… nothing to see there.',
  'Paper hats hate stormy distraction tabs.',
  'Just one quiet voyage, then we drop anchor.',
  'Tell me where we’re going — I brought the lantern.',
  'Boop my hat again and I’ll hide Instagram.',
];

const CHAPTER_LINES = [
  'Hello! I’m Orin. Tell me a task and I’ll chart the course.',
  'Just write it simply — I’ll figure out the rest.',
  'Gathering your maps and tabs for the trip.',
  'Tucking away the noisy corners quietly.',
  'Lantern’s lit. Ready when you are!',
  'Every tab tucked neatly into one warm harbor.',
  'Drifted off course? Let’s sail right back.',
  'Your waters, your rules, your quiet list.',
  'Calm voyages and real rests — no rushing.',
  'Every focused minute stays in your logbook.',
  'Everything stays right inside your browser.',
  'Ready in 30 seconds — shall we set sail?',
];

const VOICE_MODES = [
  { id: 'kid', label: 'Cute Kid' },
  { id: 'chirp', label: 'Story Chirp' },
  { id: 'toy', label: 'Playful Toy' },
];

const PREFERRED_VOICES = [
  'microsoft ana',
  'flo (english (us))',
  'flo (english (uk))',
  'sandy (english (us))',
  'sandy (english (uk))',
  'shelley (english (uk))',
  'shelley (english (us))',
  'junior',
  'google uk english female',
  'moira',
  'tara',
  'karen',
  'tessa',
  'samantha',
  'google us english',
];

const BANNED_VOICES = /(albert|bad news|bahh|bells|boing|cellos|fred|good news|grandma|grandpa|jester|organ|superstar|ralph|reed|rocko|eddy|trinoids|whisper|wobble|zarvox|daniel|alex|aman|rishi)/i;

function pickSweetVoice(voices = []) {
  const english = voices.filter((v) => /^en/i.test(v.lang) && !BANNED_VOICES.test(v.name));
  for (const target of PREFERRED_VOICES) {
    const found = english.find((v) => v.name.toLowerCase().includes(target));
    if (found) return found;
  }
  return english[0] || voices[0] || null;
}

function getAudioCtx() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  return AudioCtx ? new AudioCtx() : null;
}

function playLanternChime() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    [659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.08 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.26);
    });
  } catch {
    // ignore autoplay restriction
  }
}

function playStoryChirp(text, onDone) {
  try {
    const ctx = getAudioCtx();
    if (!ctx) {
      setTimeout(onDone, 1200);
      return;
    }
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 987.77];
    const clean = text.replace(/[^a-zA-Z0-9\s]/g, '').trim().slice(0, 42);
    let t = ctx.currentTime + 0.02;

    for (let i = 0; i < clean.length; i += 2) {
      const ch = clean[i];
      if (ch === ' ') {
        t += 0.055;
        continue;
      }
      const code = ch.toLowerCase().charCodeAt(0);
      const freq = scale[code % scale.length] * (ch === ch.toUpperCase() ? 1.12 : 1);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * (1.06 + (code % 3) * 0.03), t + 0.055);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.06, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
      t += 0.078;
    }
    setTimeout(onDone, Math.max(700, Math.round((t - ctx.currentTime) * 1000) + 120));
  } catch {
    setTimeout(onDone, 1200);
  }
}

export default function OrinMascot({
  chapterIdx = 0,
  pointer = { x: 0, y: 0 },
  compact = false,
  decorative = false,
}) {
  const uid = useId().replace(/:/g, '');
  const id = (name) => `${name}-${uid}`;
  const [speaking, setSpeaking] = useState(false);
  const [bounce, setBounce] = useState(false);
  const [quipIdx, setQuipIdx] = useState(-1);
  const [bubbleText, setBubbleText] = useState(CHAPTER_LINES[0]);
  const [voiceMode, setVoiceMode] = useState(() => {
    try {
      const saved = localStorage.getItem('orin_voice_mode');
      return VOICE_MODES.some((m) => m.id === saved) ? saved : 'kid';
    } catch {
      return 'kid';
    }
  });
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem('orin_voice_mode', voiceMode);
    } catch {
      // ignore
    }
  }, [voiceMode]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    setQuipIdx(-1);
    setBubbleText(CHAPTER_LINES[chapterIdx] || CHAPTER_LINES[0]);
    setSpeaking(true);
    const t = setTimeout(() => setSpeaking(false), 1800);
    return () => clearTimeout(t);
  }, [chapterIdx]);

  const speakLine = (text, mode = voiceMode) => {
    setSpeaking(true);
    if (mode === 'chirp') {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      playStoryChirp(text, () => setSpeaking(false));
      return;
    }

    playLanternChime();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const allVoices = voices.length ? voices : window.speechSynthesis.getVoices();
      const chosen = pickSweetVoice(allVoices);
      const isKidNative = chosen && /junior|ana/i.test(chosen.name);

      const parts = text
        .split(/(?<=[.!?—])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const queue = parts.length ? parts : [text];
      let idx = 0;

      const speakNext = () => {
        if (idx >= queue.length) {
          setSpeaking(false);
          return;
        }
        const chunk = queue[idx];
        const isExclaim = /!/.test(chunk);
        const u = new SpeechSynthesisUtterance(chunk);
        if (chosen) u.voice = chosen;

        if (mode === 'toy') {
          u.pitch = isKidNative ? 1.4 : isExclaim ? 1.84 : 1.7;
          u.rate = isExclaim ? 1.08 : 1.02;
        } else {
          u.pitch = isKidNative ? (isExclaim ? 1.24 : 1.15) : isExclaim ? 1.56 : 1.48;
          u.rate = isExclaim ? 0.99 : 0.94;
        }
        u.onend = () => {
          idx += 1;
          speakNext();
        };
        u.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(u);
      };

      setTimeout(speakNext, 130);
    } else {
      playStoryChirp(text, () => setSpeaking(false));
    }
  };

  const handlePoke = () => {
    const next = (quipIdx + 1) % QUIPS.length;
    setQuipIdx(next);
    setBubbleText(QUIPS[next]);
    setBounce(true);
    setSpeaking(true);
    setTimeout(() => setBounce(false), 540);
    setTimeout(() => setSpeaking(false), 2000);
  };

  const speakOutLoud = (e) => {
    e.stopPropagation();
    speakLine(bubbleText, voiceMode);
  };

  const cycleVoiceMode = (e) => {
    e.stopPropagation();
    const curIdx = VOICE_MODES.findIndex((m) => m.id === voiceMode);
    const nextMode = VOICE_MODES[(curIdx + 1) % VOICE_MODES.length].id;
    setVoiceMode(nextMode);
    speakLine(bubbleText, nextMode);
  };

  const activeVoiceLabel = VOICE_MODES.find((m) => m.id === voiceMode)?.label || 'Cute Kid';
  const px = Math.max(-5, Math.min(5, pointer.x * 12));
  const py = Math.max(-3.5, Math.min(3.5, pointer.y * 8));

  const svgEl = (
    <svg
      viewBox="0 0 440 430"
      xmlns="http://www.w3.org/2000/svg"
      className="orin-svg"
      aria-hidden={decorative || undefined}
    >
      <defs>
        {/* Subtle storybook gouache / cold-press paper texture */}
        <filter id={id('paperEdge')} x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.9" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={id('softGlow')} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Warm storybook parchment for folded paper-boat hat */}
        <linearGradient id={id('paperFront')} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="58%" stopColor="#f2e4c7" />
          <stop offset="100%" stopColor="#d8c39b" />
        </linearGradient>
        <linearGradient id={id('paperLeft')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#efe1c2" />
          <stop offset="100%" stopColor="#cab389" />
        </linearGradient>
        <linearGradient id={id('paperPeak')} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="65%" stopColor="#efe0c0" />
          <stop offset="100%" stopColor="#cfba93" />
        </linearGradient>

        {/* Warm mustard raincoat (iconic Oliver Jeffers / Little Prince contrast!) */}
        <linearGradient id={id('coatMain')} x1="0.72" y1="0.08" x2="0.18" y2="0.95">
          <stop offset="0%" stopColor="#ffd772" />
          <stop offset="36%" stopColor="#eba938" />
          <stop offset="76%" stopColor="#c97b1e" />
          <stop offset="100%" stopColor="#8a4b12" />
        </linearGradient>
        <linearGradient id={id('coatShade')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a05a17" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#a05a17" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id('faceGrad')} cx="62%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#fff4e6" />
          <stop offset="65%" stopColor="#f5d9be" />
          <stop offset="100%" stopColor="#deb696" />
        </radialGradient>
        <linearGradient id={id('scarfIndigo')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7265c9" />
          <stop offset="55%" stopColor="#433a7a" />
          <stop offset="100%" stopColor="#26204c" />
        </linearGradient>
        <radialGradient id={id('starHalo')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6bd" stopOpacity="0.95" />
          <stop offset="28%" stopColor="#fcd15b" stopOpacity="0.48" />
          <stop offset="62%" stopColor="#f59e0b" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('moonAura')} cx="54%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#fce29a" stopOpacity="0.22" />
          <stop offset="46%" stopColor="#b088f9" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('cloudGrad')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6f0ff" />
          <stop offset="60%" stopColor="#cbc2e6" />
          <stop offset="100%" stopColor="#8f83b8" />
        </linearGradient>
      </defs>

      {/* Soft cosmic storybook aura behind Orin */}
      <ellipse cx="226" cy="218" rx="188" ry="172" fill={`url(#${id('moonAura')})`} />

      {/* Tiny drifting background storybook stars */}
      <circle cx="88" cy="112" r="2.2" fill="#ffe9a6" opacity="0.72">
        <animate attributeName="opacity" values="0.72;0.2;0.72" dur="3.1s" repeatCount="indefinite" />
      </circle>
      <circle cx="388" cy="186" r="2" fill="#e9d5ff" opacity="0.65">
        <animate attributeName="opacity" values="0.65;0.18;0.65" dur="2.7s" repeatCount="indefinite" />
      </circle>
      <path d="M96 254 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5 z" fill="#e879f9" opacity="0.6">
        <animate attributeName="opacity" values="0.6;0.15;0.6" dur="3.6s" repeatCount="indefinite" />
      </path>

      {/* Gentle floating motion */}
      <g className="orin-float">
        {/* Soft sleeping paper-cloud raft under Orin's boots */}
        <g transform="translate(0 8)" opacity="0.9">
          <path
            d="M118 368 C116 350, 140 340, 160 348 C170 330, 206 326, 224 342 C240 332, 270 338, 278 352 C298 348, 314 360, 306 376 C296 386, 134 388, 122 378 Z"
            fill={`url(#${id('cloudGrad')})`}
            filter={`url(#${id('paperEdge')})`}
          />
          <path d="M138 368 Q214 378 292 368" fill="none" stroke="#fff9ff" strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
        </g>

        {/* Little dark ink rain-boots peeking beneath the coat */}
        <g className="orin-boots">
          <path d="M180 326 L180 350 Q180 360 164 360 Q152 360 152 351 Q152 345 166 344 L166 326 Z" fill="#231f38" />
          <path d="M224 326 L224 352 Q224 362 242 362 Q254 362 254 353 Q254 346 239 345 L239 326 Z" fill="#231f38" />
          <ellipse cx="163" cy="350" rx="5" ry="2" fill="#6b6496" opacity="0.45" />
          <ellipse cx="243" cy="352" rx="5" ry="2" fill="#6b6496" opacity="0.45" />
        </g>

        {/* Indigo storybook neck-scarf tail fluttering softly behind */}
        <g className="orin-scarf">
          <path
            d="M162 222 C134 238, 114 260, 108 286 L132 292 C138 268, 152 248, 174 234 Z"
            fill={`url(#${id('scarfIndigo')})`}
            filter={`url(#${id('paperEdge')})`}
          />
          <path d="M116 270 L138 276" stroke="#f7cf73" strokeWidth="3.2" opacity="0.72" />
          <path d="M110 282 L134 288" stroke="#f7cf73" strokeWidth="2.4" opacity="0.52" />
        </g>

        {/* Left coat sleeve hanging gently */}
        <g className="orin-arm-l">
          <path
            d="M156 230 C138 250, 128 276, 134 294 C138 302, 154 298, 160 286 L168 242 Z"
            fill="#c98021"
            filter={`url(#${id('paperEdge')})`}
          />
          <circle cx="144" cy="296" r="8.5" fill="#f3d2b3" />
        </g>

        {/* Iconic A-line mustard raincoat silhouette (hand-painted edge!) */}
        <g filter={`url(#${id('paperEdge')})`}>
          <path
            d="M162 222 C142 256, 134 300, 142 332 C164 342, 248 342, 272 330 C280 296, 266 254, 244 222 Z"
            fill={`url(#${id('coatMain')})`}
          />
          <path
            d="M162 222 C142 256, 134 300, 142 332 C164 342, 248 342, 272 330 C280 296, 266 254, 244 222 Z"
            fill={`url(#${id('coatShade')})`}
          />
          {/* Subtle hand-drawn coat seam + pocket + wooden toggles */}
          <path d="M204 236 L204 336" stroke="#854813" strokeWidth="1.9" strokeLinecap="round" opacity="0.48" />
          <path d="M160 326 Q206 334 256 324" fill="none" stroke="#fff2c2" strokeWidth="1.6" strokeDasharray="5 7" opacity="0.34" />
          <rect x="218" y="286" width="24" height="19" rx="5" fill="#cf8523" opacity="0.52" stroke="#8d4f16" strokeWidth="1.4" />
          <circle cx="204" cy="256" r="4.2" fill="#4f2c14" />
          <circle cx="204" cy="280" r="4.2" fill="#4f2c14" />
          <circle cx="204" cy="304" r="4.2" fill="#4f2c14" />
          <circle cx="202.8" cy="254.8" r="1.2" fill="#9c6a43" />
          <circle cx="202.8" cy="278.8" r="1.2" fill="#9c6a43" />
        </g>

        {/* Right arm reaching out holding the glowing matchstick star lantern */}
        <g className="orin-arm-r">
          <path
            d="M242 232 C266 238, 294 236, 314 222 C322 216, 316 202, 304 206 C284 212, 264 218, 244 216 Z"
            fill="#e5a031"
            filter={`url(#${id('paperEdge')})`}
          />
          <circle cx="314" cy="212" r="8.5" fill="#f7dec2" />

          {/* Slender wooden matchstick / lantern wand */}
          <line x1="316" y1="224" x2="346" y2="146" stroke="#5b3b28" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="316" y1="224" x2="346" y2="146" stroke="#9e7250" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />

          {/* Warm radiating lantern glow */}
          <circle cx="348" cy="140" r={speaking ? '64' : '54'} fill={`url(#${id('starHalo')})`}>
            <animate attributeName="r" values="48;60;48" dur={speaking ? '0.9s' : '3.2s'} repeatCount="indefinite" />
          </circle>

          {/* The glowing 4-point storybook star */}
          <g className="orin-star" transform="translate(348 140)" filter={`url(#${id('softGlow')})`}>
            <path
              d="M0 -24 C3 -9, 9 -3, 24 0 C9 3, 3 9, 0 24 C-3 9, -9 3, -24 0 C-9 -3, -3 -9, 0 -24 Z"
              fill="#fff7c2"
            />
            <circle cx="0" cy="0" r="6" fill="#ffffff" />
          </g>

          {/* Tiny golden ember flecks rising from the star */}
          <circle cx="332" cy="108" r="2" fill="#ffe68c" opacity="0.8">
            <animate attributeName="cy" values="112;90;112" dur="3.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.85;0.1;0.85" dur="3.4s" repeatCount="indefinite" />
          </circle>
          <circle cx="368" cy="102" r="1.6" fill="#fde68a" opacity="0.7">
            <animate attributeName="cy" values="108;86;108" dur="2.9s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.7;0.08;0.7" dur="2.9s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Indigo cozy scarf wrap around collar */}
        <path
          d="M156 212 C178 232, 232 232, 250 212 C254 222, 250 232, 242 236 C220 246, 186 246, 162 236 C154 232, 152 222, 156 212 Z"
          fill={`url(#${id('scarfIndigo')})`}
          filter={`url(#${id('paperEdge')})`}
        />
        <path d="M174 228 Q204 238 234 228" fill="none" stroke="#f7cf73" strokeWidth="2.4" strokeDasharray="6 7" opacity="0.7" />

        {/* Sweet, quiet storybook face tucked under the hat */}
        <g>
          {/* Wispy dark ink hair tufts peeking out */}
          <path d="M148 168 Q138 184 150 202 Q156 184 156 170 Z" fill="#2b2238" />
          <path d="M254 166 Q266 182 256 200 Q248 182 248 168 Z" fill="#2b2238" />

          {/* Tiny soft rounded ears */}
          <circle cx="152" cy="186" r="10.5" fill="#ecc4a4" />
          <circle cx="256" cy="186" r="10.5" fill="#f2d1b5" />

          {/* Warm peach face oval */}
          <ellipse cx="204" cy="180" rx="52" ry="44" fill={`url(#${id('faceGrad')})`} />

          {/* Soft terracotta blush (subtle picture-book watercolor!) */}
          <ellipse cx="170" cy="193" rx="11.5" ry="6.5" fill="#eb8d84" opacity="0.48" />
          <ellipse cx="238" cy="193" rx="11.5" ry="6.5" fill="#eb8d84" opacity="0.52" />

          {/* Expressive ink eyebrows */}
          <path d="M172 162 Q180 156 188 161" fill="none" stroke="#2d2336" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
          <path d="M220 161 Q228 156 236 162" fill="none" stroke="#2d2336" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />

          {/* Quiet curious ink-dot eyes tracking cursor */}
          <g className="orin-blink">
            <g transform={`translate(${px.toFixed(1)} ${py.toFixed(1)})`}>
              <circle cx="182" cy="180" r="8.2" fill="#1e1829" />
              <circle cx="185" cy="177" r="2.7" fill="#fff9e6" />
              <circle cx="226" cy="180" r="8.2" fill="#1e1829" />
              <circle cx="229" cy="177" r="2.7" fill="#fff9e6" />
            </g>
          </g>

          {/* Animated speaking mouth */}
          <g transform="translate(204 198)">
            {speaking ? (
              <ellipse cx="0" cy="1" rx="6.5" ry="7.2" fill="#7c2e38" className="orin-mouth-talk" />
            ) : (
              <path
                d="M-8 0 Q0 7 8 0"
                fill="none"
                stroke="#4a2e2c"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            )}
          </g>
        </g>

        {/* THE ICONIC FOLDED ORIGAMI PAPER-BOAT HAT */}
        <g className="orin-hat" transform="rotate(-6 204 128)" filter={`url(#${id('paperEdge')})`}>
          {/* Rear folded triangle peak */}
          <path d="M138 148 L204 54 L270 148 Z" fill={`url(#${id('paperPeak')})`} />
          <path d="M204 54 L204 148" stroke="#cbb58e" strokeWidth="1.6" opacity="0.6" />

          {/* Subtle drawn star emblem printed on the newspaper hat! */}
          <path
            d="M204 92 l2.8 6 6.2 2.8 -6.2 2.8 -2.8 6 -2.8 -6 -6.2 -2.8 6.2 -2.8 z"
            fill="#d9a043"
            opacity="0.72"
          />

          {/* Faint handwritten print lines (classic storybook paper-hat charm!) */}
          <line x1="176" y1="116" x2="196" y2="116" stroke="#b9a37e" strokeWidth="1.3" opacity="0.4" />
          <line x1="214" y1="122" x2="234" y2="122" stroke="#b9a37e" strokeWidth="1.3" opacity="0.4" />

          {/* Outer upturned paper-boat hull brim */}
          <path d="M98 134 L310 134 L274 176 Q204 166 134 176 Z" fill={`url(#${id('paperFront')})`} />
          {/* Subtle underside fold shadow */}
          <path d="M98 134 L134 176 L176 154 Z" fill={`url(#${id('paperLeft')})`} opacity="0.65" />
          <path d="M310 134 L274 176 L232 154 Z" fill="#cab38a" opacity="0.42" />
          {/* Crisp paper fold line */}
          <path d="M98 134 L310 134" stroke="#fffdf7" strokeWidth="2" opacity="0.82" />
          <path d="M134 176 Q204 166 274 176" fill="none" stroke="#a68f68" strokeWidth="1.6" opacity="0.58" />
        </g>
      </g>
    </svg>
  );

  return (
    <div className={`orin-stage ${compact ? 'is-compact' : ''}`}>
      {!compact && (
        <div className={`orin-bubble ${speaking ? 'is-speaking' : ''}`} role="status" aria-live="polite">
          <span>{bubbleText}</span>
          <button
            type="button"
            className="bubble-voice"
            onClick={speakOutLoud}
            title="Hear Orin say this"
            aria-label="Hear Orin say this"
          >
            <Volume2 size={12} />
          </button>
          <i className="bubble-tail" aria-hidden="true" />
        </div>
      )}

      {decorative ? (
        <span className="orin-icon-wrap">{svgEl}</span>
      ) : (
        <button
          type="button"
          className={`orin-btn ${bounce ? 'is-bouncing' : ''} ${speaking ? 'is-talking' : ''}`}
          onClick={handlePoke}
          aria-label="Say hi to Orin"
          title="Click me!"
        >
          {svgEl}
        </button>
      )}

      {!compact && (
        <button
          type="button"
          className="voice-mode-pill"
          onClick={cycleVoiceMode}
          title="Tap to switch Orin's voice style"
        >
          <span>Voice: <strong>{activeVoiceLabel}</strong></span>
          <span className="vm-dot" aria-hidden="true">·</span>
          <span>switch</span>
        </button>
      )}
    </div>
  );
}
