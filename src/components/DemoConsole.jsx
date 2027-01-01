import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DEFAULT_BLOCKLIST, TASK_PRESETS } from '../data/orinData';
import { formatMMSS, planWorkspaceFromTask } from '../utils/focusEngine';
import OrinMascot from './OrinMascot';

const STORAGE_KEY = 'orin_bodi_focus_v1';

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.14 + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.65);
    });
  } catch {
    // ignore autoplay restriction
  }
}

export default function DemoConsole() {
  const [taskInput, setTaskInput] = useState(TASK_PRESETS[0]);
  const [plan, setPlan] = useState(() => planWorkspaceFromTask(TASK_PRESETS[0]));
  const [blocklist, setBlocklist] = useState(DEFAULT_BLOCKLIST);
  const [newDomain, setNewDomain] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [showShield, setShowShield] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [secondsLeft, setSecondsLeft] = useState(plan.minutes * 60);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState({
    minutesToday: 45,
    sessions: 2,
    history: [
      { id: 1, task: 'Build Express REST API routes', minutes: 25, at: '11:20 AM' },
      { id: 2, task: 'Write DSA notes & graphs', minutes: 20, at: '10:15 AM' },
    ],
  });
  const [toast, setToast] = useState('');
  const completedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved) {
        if (saved.blocklist) setBlocklist(saved.blocklist);
        if (saved.stats) setStats(saved.stats);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ blocklist, stats }));
    } catch {
      // ignore
    }
  }, [blocklist, stats]);

  useEffect(() => {
    if (!running) return;
    completedRef.current = false;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            if (soundOn) playSoftChime();
            setStats((prev) => ({
              minutesToday: prev.minutesToday + plan.minutes,
              sessions: prev.sessions + 1,
              history: [
                {
                  id: Date.now(),
                  task: plan.task,
                  minutes: plan.minutes,
                  at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
                ...prev.history,
              ].slice(0, 6),
            }));
            notify(`Sprint complete! +${plan.minutes} min logged.`);
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, plan.minutes, plan.task, soundOn]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  };

  const handlePlan = (raw = taskInput) => {
    const next = planWorkspaceFromTask(raw);
    setTaskInput(raw);
    setPlan(next);
    setRunning(false);
    setSecondsLeft(next.minutes * 60);
    notify(`Workspace ready for "${next.groupName}" (${next.minutes}m).`);
  };

  const openWorkspaceTabs = () => {
    let opened = 0;
    for (const t of plan.tabs) {
      if (window.open(t.url, '_blank', 'noopener,noreferrer')) opened += 1;
    }
    notify(
      opened < plan.tabs.length
        ? `Opened ${opened}/${plan.tabs.length} — allow popups for full group launch.`
        : `Opened ${opened} workspace tabs!`
    );
  };

  const addCustomTab = (e) => {
    e.preventDefault();
    const raw = customUrl.trim();
    if (!raw) return;
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      setPlan((p) => ({
        ...p,
        tabs: [...p.tabs, { title: host, url, kind: 'Custom' }],
      }));
      setCustomUrl('');
    } catch {
      notify('Enter a valid website domain or URL.');
    }
  };

  const toggleDomain = (domain) => {
    setBlocklist((prev) =>
      prev.map((d) => (d.domain === domain ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const addDomain = (e) => {
    e.preventDefault();
    const clean = newDomain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
    if (!clean || blocklist.some((d) => d.domain === clean)) return;
    setBlocklist((prev) => [...prev, { domain: clean, label: clean, enabled: true }]);
    setNewDomain('');
  };

  const removeDomain = (domain) => {
    setBlocklist((prev) => prev.filter((d) => d.domain !== domain));
  };

  const setDuration = (mins) => {
    setRunning(false);
    setPlan((p) => ({ ...p, minutes: mins }));
    setSecondsLeft(mins * 60);
  };

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const progress = plan.minutes ? 1 - secondsLeft / (plan.minutes * 60) : 0;
  const r = 72;
  const circ = 2 * Math.PI * r;
  const activeBlocks = blocklist.filter((d) => d.enabled).length;

  return (
    <section id="demo" className="demo-section">
      <div className="demo-wrap">
        <div className="demo-head">
          <span className="eyebrow-violet">Every feature · No download needed</span>
          <h2>
            Try Orin <span className="title-shimmer">live.</span>
          </h2>
          <p>
            Text a task, launch your grouped Chrome workspace, flip distraction shields on or off,
            and run a real focus sprint.
          </p>
        </div>

        {/* Glowing command bar */}
        <div className="task-bar-glow">
          <div className="task-bar">
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handlePlan()}
              placeholder="Text Orin a task…"
              aria-label="Text Orin a task"
            />
            <button type="button" className="btn-cream" onClick={() => handlePlan()}>
              <Sparkles size={14} /> Prep Workspace
            </button>
          </div>
        </div>

        <div className="preset-pills">
          {TASK_PRESETS.map((p) => (
            <button key={p} type="button" onClick={() => handlePlan(p)}>
              {p}
            </button>
          ))}
        </div>

        {/* 3-Column Bento Glass Grid */}
        <div className="demo-grid">
          {/* 1. Chrome Workspace */}
          <div className="glass-card" onPointerMove={handleCardMove}>
            <div className="card-head">
              <span><Layers size={15} className="ic-amber" /> Chrome Workspace</span>
              <span className="group-pill">{plan.groupName}</span>
            </div>

            <ul className="tab-list">
              {plan.tabs.map((t, idx) => (
                <li key={`${t.url}-${idx}`}>
                  <div className="tab-meta-wrap">
                    <span className="tab-dot" />
                    <div>
                      <strong>{t.title}</strong>
                      <small>{t.kind}</small>
                    </div>
                  </div>
                  <div className="tab-right">
                    <a href={t.url} target="_blank" rel="noreferrer" aria-label={`Open ${t.title}`}>
                      <ExternalLink size={13} />
                    </a>
                    <button
                      type="button"
                      aria-label={`Remove ${t.title}`}
                      onClick={() =>
                        setPlan((p) => ({ ...p, tabs: p.tabs.filter((_, i) => i !== idx) }))
                      }
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <form className="mini-add" onSubmit={addCustomTab}>
              <input
                type="text"
                placeholder="Add URL (e.g. docs.vite.dev)"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
              <button type="submit" aria-label="Add tab"><Plus size={14} /></button>
            </form>

            <button type="button" className="btn-glass-full" onClick={openWorkspaceTabs}>
              Open {plan.tabs.length} Workspace Tabs <ExternalLink size={13} />
            </button>
          </div>

          {/* 2. Focus Tracker */}
          <div className={`glass-card timer-card ${running ? 'is-running' : ''}`} onPointerMove={handleCardMove}>
            <div className="card-head">
              <span>Focus Tracker</span>
              <div className="head-right">
                <button
                  type="button"
                  className="icon-tiny"
                  aria-label="Toggle completion chime"
                  title={soundOn ? 'Chime on' : 'Chime muted'}
                  onClick={() => setSoundOn((v) => !v)}
                >
                  {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
                </button>
                <span className={`live-tag ${running ? 'is-on' : ''}`}>
                  {running ? 'Focusing' : 'Ready'}
                </span>
              </div>
            </div>

            <div className="ring-wrap">
              <svg width="176" height="176" viewBox="0 0 176 176">
                <defs>
                  <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f9d866" />
                    <stop offset="55%" stopColor="#e879f9" />
                    <stop offset="100%" stopColor="#818cf8" />
                  </linearGradient>
                </defs>
                <circle cx="88" cy="88" r={r} className="ring-bg" />
                <circle
                  cx="88"
                  cy="88"
                  r={r}
                  className="ring-fg"
                  stroke="url(#ringGrad)"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - progress)}
                />
              </svg>
              <div className="ring-center">
                <span className="timer-digits">{formatMMSS(secondsLeft)}</span>
                <span className="timer-sub">{plan.groupName}</span>
              </div>
            </div>

            <div className="dur-pills">
              {[25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={plan.minutes === m ? 'is-active' : ''}
                  onClick={() => setDuration(m)}
                >
                  {m}m
                </button>
              ))}
            </div>

            <div className="timer-actions">
              <button type="button" className="btn-cream" onClick={() => setRunning((r0) => !r0)}>
                {running ? <><Pause size={14} /> Pause</> : <><Play size={14} fill="currentColor" /> Start Focus</>}
              </button>
              <button
                type="button"
                className="btn-icon-sq"
                aria-label="Reset timer"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(plan.minutes * 60);
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>

            <div className="mini-stats">
              <div>
                <strong>{stats.minutesToday}</strong>
                <span>min today</span>
              </div>
              <div>
                <strong>{stats.sessions}</strong>
                <span>sessions</span>
              </div>
              <div>
                <strong>{activeBlocks}</strong>
                <span>blocked</span>
              </div>
            </div>
          </div>

          {/* 3. Distraction Blocker */}
          <div className="glass-card" onPointerMove={handleCardMove}>
            <div className="card-head">
              <span><Shield size={15} className="ic-violet" /> Distraction Blocker</span>
              <button type="button" className="preview-btn" onClick={() => setShowShield(true)}>
                Preview shield
              </button>
            </div>

            <ul className="block-list">
              {blocklist.map((item) => (
                <li key={item.domain}>
                  <button
                    type="button"
                    className={`switch-row ${item.enabled ? 'is-on' : ''}`}
                    onClick={() => toggleDomain(item.domain)}
                  >
                    <span className="switch-track"><span className="switch-thumb" /></span>
                    <span>{item.label}</span>
                  </button>
                  <button
                    type="button"
                    className="del-tiny"
                    aria-label={`Remove ${item.domain}`}
                    onClick={() => removeDomain(item.domain)}
                  >
                    <Trash2 size={12} />
                  </button>
                </li>
              ))}
            </ul>

            <form className="mini-add" onSubmit={addDomain}>
              <input
                type="text"
                placeholder="Block a site (e.g. twitch.tv)"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
              />
              <button type="submit" aria-label="Add blocked domain"><Plus size={14} /></button>
            </form>
          </div>
        </div>

        {/* Subtle Recent Focus Sessions Strip */}
        {stats.history.length > 0 && (
          <div className="history-strip">
            <span className="hist-label">Recent sprints</span>
            <div className="hist-items">
              {stats.history.slice(0, 4).map((h) => (
                <span key={h.id} className="hist-chip">
                  <CheckCircle2 size={12} className="ic-mint" />
                  {h.task} · <strong>{h.minutes}m</strong>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Focus Shield Preview Modal */}
      {showShield && (
        <div className="modal-backdrop" onClick={() => setShowShield(false)} role="dialog" aria-modal="true">
          <div className="shield-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setShowShield(false)} aria-label="Close">
              <X size={17} />
            </button>
            <div className="shield-orin-wrap">
              <OrinMascot compact pointer={{ x: 0, y: 0 }} />
            </div>
            <h3>Sail back in.</h3>
            <p>
              This site is paused while you focus on <strong>{plan.groupName}</strong>.
              Orin’s keeping your lantern lit until you’re done.
            </p>
            <button type="button" className="btn-cream" onClick={() => setShowShield(false)}>
              Back to work
            </button>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </section>
  );
}
