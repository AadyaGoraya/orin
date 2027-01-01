import { useEffect, useState } from 'react';
import { Check, Layers, Lock, Pause, Play, Sparkles, X } from 'lucide-react';
import OrinMascot from './OrinMascot';

const SCENES = [
  {
    step: '01',
    icon: Sparkles,
    title: 'Text Orin a task',
    line: '“Study React hooks for 45 mins”',
    tag: 'Natural language → plan',
  },
  {
    step: '02',
    icon: Layers,
    title: 'Workspace ready in Chrome',
    line: 'Grouped tabs: React Docs · MDN · GitHub',
    tag: 'Amber Orin tab group',
  },
  {
    step: '03',
    icon: Lock,
    title: 'Distractions gently paused',
    line: 'YouTube, Instagram, X & Reddit redirected',
    tag: 'declarativeNetRequest',
  },
  {
    step: '04',
    icon: Check,
    title: 'Focus tracked & rewarded',
    line: '45 min deep work logged · streak +1',
    tag: 'Local-first stats',
  },
];

export default function FilmModal({ open, onClose, onTryDemo }) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!open) return;
    setIdx(0);
    setPlaying(true);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !playing) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % SCENES.length), 2800);
    return () => clearInterval(id);
  }, [open, playing]);

  if (!open) return null;
  const s = SCENES[idx];
  const Icon = s.icon;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Orin story preview">
      <div className="film-panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close story preview">
          <X size={17} />
        </button>

        <div className="film-visual film-visual-orin">
          <OrinMascot compact pointer={{ x: 0, y: 0 }} />
          <div className="film-live-pill">
            <span className="pulse-dot" /> Scene {s.step} / 04 · {s.tag}
          </div>
        </div>

        <div className="film-body">
          <div className="film-scene-icon">
            <Icon size={18} />
          </div>
          <h3>{s.title}</h3>
          <p>{s.line}</p>

          <div className="film-scrubber">
            {SCENES.map((sc, i) => (
              <button
                key={sc.step}
                type="button"
                aria-label={`Jump to scene ${sc.step}`}
                className={`scrub-bar ${i === idx ? 'is-active' : i < idx ? 'is-past' : ''}`}
                onClick={() => setIdx(i)}
              >
                <span />
              </button>
            ))}
          </div>

          <div className="film-controls">
            <button type="button" className="btn-glass-sm" onClick={() => setPlaying((p) => !p)}>
              {playing ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Resume</>}
            </button>
            <button
              type="button"
              className="btn-cream-sm"
              onClick={() => {
                onClose();
                onTryDemo();
              }}
            >
              Try the live demo →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
