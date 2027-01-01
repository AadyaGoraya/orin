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
import {
  formatMMSS,
  isValidDomain,
  normalizeDomain,
  planWorkspaceFromTask,
} from '../utils/focusEngine';
import OrinMascot from './OrinMascot';

const STORAGE_KEY = 'orin_focus_state_v2';

const SAMPLE_STATS = {
  isSample: true,
  minutesToday: 45,
  sessions: 2,
  history: [
    { id: 1, task: 'Build Express REST API routes', minutes: 25, at: '11:20 AM' },
    { id: 2, task: 'Write DSA notes & graphs', minutes: 20, at: '10:15 AM' },
  ],
};

function loadInitialState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && typeof raw === 'object') return raw;
  } catch {
    // ignore storage errors
  }
  return null;
}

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
  const savedRef = useRef(null);
  if (savedRef.current === null) savedRef.current = loadInitialState() || false;
  const initial = savedRef.current || null;

  const [taskInput, setTaskInput] = useState(
    typeof initial?.taskInput === 'string' && initial.taskInput.trim()
      ? initial.taskInput
      : TASK_PRESETS[0]
  );
  const [plan, setPlan] = useState(() => {
    if (initial?.plan && Array.isArray(initial.plan.tabs) && Number.isFinite(initial.plan.minutes)) {
      return initial.plan;
    }
    return planWorkspaceFromTask(TASK_PRESETS[0]);
  });
  const [blocklist, setBlocklist] = useState(() => {
    if (!Array.isArray(initial?.blocklist)) return DEFAULT_BLOCKLIST;
    if (initial.blocklist.some((d) => d.domain === 'pinterest.com')) return initial.blocklist;
    return [
      ...initial.blocklist,
      { domain: 'pinterest.com', label: 'Pinterest', enabled: true },
    ];
  });
  const [newDomain, setNewDomain] = useState('');
  const [blockError, setBlockError] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [tabError, setTabError] = useState('');
  const [showShield, setShowShield] = useState(false);
  const [soundOn, setSoundOn] = useState(() =>
    typeof initial?.soundOn === 'boolean' ? initial.soundOn : true
  );

  const [secondsLeft, setSecondsLeft] = useState(() => plan.minutes * 60);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState(() => {
    if (initial?.stats && Array.isArray(initial.stats.history)) return initial.stats;
    return SAMPLE_STATS;
  });
  const [toast, setToast] = useState('');
  const completedRef = useRef(false);
  const shieldTriggerRef = useRef(null);
  const shieldActionRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ blocklist, stats, taskInput, plan, soundOn })
      );
    } catch {
      // ignore
    }
  }, [blocklist, stats, taskInput, plan, soundOn]);

  useEffect(() => {
    if (!showShield) return;
    const prevFocus = document.activeElement;
    shieldActionRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowShield(false);
      } else if (e.key === 'Tab') {
        // Minimal focus trap between close button and CTA inside shield modal
        const modal = shieldActionRef.current?.closest('.shield-modal');
        if (!modal) return;
        const focusable = Array.from(modal.querySelectorAll('button, [href], input'));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [showShield]);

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
            setStats((prev) => {
              const baseMinutes = prev.isSample ? 0 : prev.minutesToday;
              const baseSessions = prev.isSample ? 0 : prev.sessions;
              const baseHistory = prev.isSample ? [] : prev.history;
              return {
                isSample: false,
                minutesToday: baseMinutes + plan.minutes,
                sessions: baseSessions + 1,
                history: [
                  {
                    id: Date.now(),
                    task: plan.task,
                    minutes: plan.minutes,
                    at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                  ...baseHistory,
                ].slice(0, 6),
              };
            });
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
    const trimmed = String(raw || '').trim();
    if (!trimmed) {
      notify('Type a short task first (e.g. "Study React hooks for 30 mins").');
      return;
    }
    const next = planWorkspaceFromTask(trimmed);
    setTaskInput(trimmed);
    setPlan(next);
    setTabError('');
    setRunning(false);
    setSecondsLeft(next.minutes * 60);
    notify(`Workspace ready: ${next.category} (${next.minutes}m).`);
  };

  const openWorkspaceTabs = () => {
    if (plan.tabs.length === 0) return;
    let opened = 0;
    for (const t of plan.tabs) {
      if (window.open(t.url, '_blank', 'noopener,noreferrer')) opened += 1;
    }
    notify(
      opened < plan.tabs.length
        ? `Opened ${opened}/${plan.tabs.length} — allow popups for full group launch.`
        : `Opened ${opened} workspace ${opened === 1 ? 'tab' : 'tabs'}!`
    );
  };

  const addCustomTab = (e) => {
    e.preventDefault();
    const raw = customUrl.trim();
    if (!raw) {
      setTabError('Enter a domain or URL (e.g. docs.vite.dev).');
      return;
    }
    if (/^(javascript|data|vbscript):/i.test(raw)) {
      setTabError('Only http:// or https:// website URLs are allowed.');
      return;
    }
    if (/\s/.test(raw)) {
      setTabError('URLs cannot contain spaces. Try e.g. docs.vite.dev.');
      return;
    }
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname.includes('.')) {
        setTabError('Enter a valid website domain (e.g. docs.vite.dev).');
        return;
      }
      const host = parsed.hostname.replace(/^www\./, '');
      if (plan.tabs.some((t) => t.url === parsed.href)) {
        setTabError(`${host} is already in this workspace.`);
        return;
      }
      setPlan((p) => ({
        ...p,
        tabs: [...p.tabs, { title: host, url: parsed.href, kind: 'Custom' }],
      }));
      setCustomUrl('');
      setTabError('');
    } catch {
      setTabError('Enter a valid website domain or URL (e.g. docs.vite.dev).');
    }
  };

  const toggleDomain = (domain) => {
    setBlocklist((prev) =>
      prev.map((d) => (d.domain === domain ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const addDomain = (e) => {
    e.preventDefault();
    const raw = newDomain.trim();
    if (!raw) {
      setBlockError('Enter a domain to block (e.g. twitch.tv).');
      return;
    }
    if (!isValidDomain(raw)) {
      setBlockError('Enter a valid domain like twitch.tv or news.ycombinator.com.');
      return;
    }
    const clean = normalizeDomain(raw);
    if (blocklist.some((d) => d.domain === clean)) {
      setBlockError(`${clean} is already in your blocklist.`);
      return;
    }
    setBlocklist((prev) => [...prev, { domain: clean, label: clean, enabled: true }]);
    setNewDomain('');
    setBlockError('');
  };

  const removeDomain = (domain) => {
    setBlocklist((prev) => prev.filter((d) => d.domain !== domain));
  };

  const resetDemoStats = () => {
    setStats({ isSample: false, minutesToday: 0, sessions: 0, history: [] });
    notify('Session stats cleared.');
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
  const tabCount = plan.tabs.length;

  return (
    <section id="demo" className="demo-section">
      <div className="demo-wrap">
        <div className="demo-head">
          <span className="eyebrow-violet">Client-side sandbox · No download needed</span>
          <h2>
            Try Orin <span className="title-shimmer">live.</span>
          </h2>
          <p>
            Interactive browser simulation powered by a local keyword &amp; duration planner.
            Try a task, customize your workspace tabs and blocklist, and run a real focus timer.
          </p>
        </div>

        {/* Glowing command bar */}
        <div className="task-bar-glow">
          <div className="task-bar">
            <input
              id="orin-task-input"
              name="task"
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
              <span className="group-pill" title={plan.task}>{plan.category || plan.groupName}</span>
            </div>

            {tabCount > 0 ? (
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
            ) : (
              <div className="empty-state">
                <p>No workspace tabs yet. Add a URL below or click a preset above to rebuild.</p>
              </div>
            )}

            <form className="mini-add" onSubmit={addCustomTab} noValidate>
              <input
                id="orin-custom-url"
                name="customUrl"
                type="text"
                placeholder="Add URL (e.g. docs.vite.dev)"
                aria-label="Add workspace website URL"
                aria-invalid={Boolean(tabError)}
                aria-describedby={tabError ? 'tab-url-error' : undefined}
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value);
                  if (tabError) setTabError('');
                }}
              />
              <button type="submit" aria-label="Add tab"><Plus size={14} /></button>
            </form>
            {tabError && (
              <p id="tab-url-error" className="field-error" role="alert">
                {tabError}
              </p>
            )}

            <button
              type="button"
              className="btn-glass-full"
              onClick={openWorkspaceTabs}
              disabled={tabCount === 0}
            >
              {tabCount === 0
                ? 'Add a tab to launch'
                : `Open ${tabCount} Workspace ${tabCount === 1 ? 'Tab' : 'Tabs'}`}
              {tabCount > 0 && <ExternalLink size={13} />}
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
                  aria-label={soundOn ? 'Mute completion chime' : 'Unmute completion chime'}
                  aria-pressed={soundOn}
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
              <svg width="176" height="176" viewBox="0 0 176 176" aria-hidden="true">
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
                <span className="timer-sub" title={plan.task}>{plan.groupName}</span>
              </div>
            </div>

            <div className="dur-pills" role="group" aria-label="Sprint duration">
              {[25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={plan.minutes === m}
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
                <span>{stats.isSample ? 'sample min' : 'min today'}</span>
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
              <button
                ref={shieldTriggerRef}
                type="button"
                className="preview-btn"
                onClick={() => setShowShield(true)}
              >
                Preview shield
              </button>
            </div>

            <ul className="block-list">
              {blocklist.map((item) => (
                <li key={item.domain}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    aria-label={`Block ${item.label}`}
                    className={`switch-row ${item.enabled ? 'is-on' : ''}`}
                    onClick={() => toggleDomain(item.domain)}
                  >
                    <span className="switch-track" aria-hidden="true"><span className="switch-thumb" /></span>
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

            <form className="mini-add" onSubmit={addDomain} noValidate>
              <input
                id="orin-block-domain"
                name="blockDomain"
                type="text"
                placeholder="Block a site (e.g. twitch.tv)"
                aria-label="Add domain to blocklist"
                aria-invalid={Boolean(blockError)}
                aria-describedby={blockError ? 'block-domain-error' : undefined}
                value={newDomain}
                onChange={(e) => {
                  setNewDomain(e.target.value);
                  if (blockError) setBlockError('');
                }}
              />
              <button type="submit" aria-label="Add blocked domain"><Plus size={14} /></button>
            </form>
            {blockError && (
              <p id="block-domain-error" className="field-error" role="alert">
                {blockError}
              </p>
            )}
          </div>
        </div>

        {/* Subtle Recent Focus Sessions Strip */}
        <div className="history-strip">
          <div className="hist-head">
            <span className="hist-label">Recent sprints</span>
            {stats.isSample && <span className="sample-pill">Sample data</span>}
          </div>
          {stats.history.length > 0 ? (
            <div className="hist-items">
              {stats.history.slice(0, 4).map((h) => (
                <span key={h.id} className="hist-chip">
                  <CheckCircle2 size={12} className="ic-mint" />
                  {h.task} · <strong>{h.minutes}m</strong>
                </span>
              ))}
            </div>
          ) : (
            <span className="hist-empty">Complete a sprint above to log your first session.</span>
          )}
          {stats.history.length > 0 && (
            <button type="button" className="hist-reset" onClick={resetDemoStats}>
              {stats.isSample ? 'Clear sample' : 'Reset'}
            </button>
          )}
        </div>
      </div>

      {/* Focus Shield Preview Modal */}
      {showShield && (
        <div
          className="modal-backdrop"
          onClick={() => setShowShield(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="shield-modal-title"
        >
          <div className="shield-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowShield(false)}
              aria-label="Close focus shield preview"
            >
              <X size={17} />
            </button>
            <div className="shield-orin-wrap">
              <OrinMascot compact decorative pointer={{ x: 0, y: 0 }} />
            </div>
            <h3 id="shield-modal-title">Sail back in.</h3>
            <p>
              This site is paused while you focus on <strong>{plan.groupName}</strong>.
              Orin’s keeping your lantern lit until you’re done.
            </p>
            <button
              ref={shieldActionRef}
              type="button"
              className="btn-cream"
              onClick={() => setShowShield(false)}
            >
              Back to work
            </button>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </section>
  );
}
