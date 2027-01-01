import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Chrome,
  Copy,
  Download,
  ExternalLink,
  Github,
  Play,
  Sparkles,
} from 'lucide-react';
import { CHAPTERS } from './data/orinData';
import CosmicCanvas from './components/CosmicCanvas';
import DemoConsole from './components/DemoConsole';
import FilmModal from './components/FilmModal';
import OrinMascot from './components/OrinMascot';

const REPO_URL = 'https://github.com/AadyaGoraya/orin';
const EXT_TREE_URL = `${REPO_URL}/tree/main/extension`;
const BG_WORKER_URL = `${REPO_URL}/blob/main/extension/background.js`;
const MANIFEST_URL = `${REPO_URL}/blob/main/extension/manifest.json`;

const MV3_APIS = [
  { name: 'declarativeNetRequest', desc: 'Redirects blocked sites to blocked.html' },
  { name: 'chrome.tabGroups', desc: 'Groups task tabs into an amber Orin group' },
  { name: 'chrome.alarms', desc: 'Runs sprint end timers in the service worker' },
  { name: 'chrome.storage.local', desc: 'Local-first stats & custom blocklist' },
];

export default function App() {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [filmOpen, setFilmOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [copiedPath, setCopiedPath] = useState(false);
  const heroRef = useRef(null);

  const isNotFound =
    typeof window !== 'undefined' &&
    window.location.pathname !== '/' &&
    window.location.pathname !== '/index.html';

  const active = CHAPTERS[chapterIdx];
  const prev = () => setChapterIdx((i) => (i - 1 + CHAPTERS.length) % CHAPTERS.length);
  const next = () => setChapterIdx((i) => (i + 1) % CHAPTERS.length);

  useEffect(() => {
    if (isNotFound) return;
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || filmOpen) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filmOpen, isNotFound]);

  if (isNotFound) {
    return (
      <main className="orin-app not-found-page">
        <div className="not-found-card">
          <div className="shield-orin-wrap">
            <OrinMascot compact decorative pointer={{ x: 0, y: 0 }} />
          </div>
          <span className="eyebrow-violet">404 · Off the chart</span>
          <h1>Drifted past the map.</h1>
          <p>
            We couldn’t find <code>{window.location.pathname}</code>. Let Orin guide you back to
            the main harbor.
          </p>
          <div className="not-found-actions">
            <a href="/" className="btn-cream">Back to Orin</a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn-glass-link">
              <Github size={14} /> View on GitHub
            </a>
          </div>
        </div>
      </main>
    );
  }

  const handleHeroMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx, y: ny });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const copyExtPath = async () => {
    try {
      await navigator.clipboard.writeText('extension/');
      setCopiedPath(true);
      setTimeout(() => setCopiedPath(false), 1800);
    } catch {
      // Fallback for non-secure or restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = 'extension/';
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedPath(true);
      setTimeout(() => setCopiedPath(false), 1800);
    }
  };

  const jumpToDemo = () => {
    document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
  };

  const titleParts = active.title.split(' ');
  const leadWord = titleParts.slice(0, -1).join(' ');
  const accentWord = titleParts[titleParts.length - 1];

  return (
    <div className="orin-app">
      {/* Frosted floating top navbar */}
      <nav className="top-nav" aria-label="Primary">
        <a href="#top" className="brand">
          <span className="brand-badge brand-badge-orin">
            <OrinMascot compact decorative pointer={{ x: 0, y: 0 }} />
          </span>
          <span>orin</span>
        </a>

        <div className="nav-center">
          <a href="#top" onClick={() => setChapterIdx(0)}>Overview</a>
          <a href="#top" onClick={() => setChapterIdx(1)}>How it works</a>
          <a href="#setup">Extension</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="nav-ext-link">
            <Github size={14} /> GitHub
          </a>
        </div>

        <a href="#demo" className="nav-pill">Try live demo</a>
      </nav>

      {/* =========================================
          CINEMATIC HERO (Mascot + Parallax + Stardust)
          ========================================= */}
      <header
        id="top"
        ref={heroRef}
        className="hero"
        onPointerMove={handleHeroMove}
        onPointerLeave={resetTilt}
      >
        <div className="hero-stage-bg">
          <div className="aurora aurora-violet" aria-hidden="true" />
          <div className="aurora aurora-magenta" aria-hidden="true" />
          <div className="aurora aurora-amber-center" aria-hidden="true" />
          <div className="hero-scrim-soft" aria-hidden="true" />
          <CosmicCanvas />
          <div
            className="cursor-glow"
            style={{
              transform: `translate3d(${(tilt.x * 260).toFixed(1)}px, ${(tilt.y * 180).toFixed(1)}px, 0)`,
            }}
            aria-hidden="true"
          />
        </div>

        <div className="hero-split">
          <div className="hero-content">
            <span className="hero-badge">
              <span className="pulse-dot" /> {active.badge}
            </span>

            <h1 className="hero-title" key={active.id}>
              {leadWord && <>{leadWord} </>}
              <span className="title-shimmer">{accentWord}</span>
            </h1>

            <p className="hero-subtitle">{active.subtitle}</p>

            <div className="hero-actions">
              <button type="button" className="btn-cream" onClick={() => setFilmOpen(true)}>
                <Play size={13} fill="currentColor" /> Play story
              </button>
              <a href="#demo" className="btn-dark-pill">
                <span>Try the live demo</span>
                <small>Client-side sandbox · No download</small>
              </a>
            </div>
          </div>

          <div
            className="hero-orin-col"
            style={{
              transform: `translate3d(${(tilt.x * 14).toFixed(1)}px, ${(tilt.y * 10).toFixed(1)}px, 0)`,
            }}
          >
            <OrinMascot chapterIdx={chapterIdx} pointer={tilt} />
            <div className="poke-hint">click me — I talk!</div>
          </div>
        </div>

        {/* Bottom 12-chapter scrubber */}
        <div className="chapter-bar">
          <div className="chapter-left">
            <button type="button" onClick={prev} aria-label="Previous slide">
              <ArrowLeft size={14} />
            </button>
            <button type="button" onClick={next} aria-label="Next slide">
              <ArrowRight size={14} />
            </button>
            <span>Use arrow keys to explore</span>
          </div>

          <div className="chapter-dots" role="tablist" aria-label="Story chapters">
            <span className="chap-num">{active.index}</span>
            <span className="chap-sep" aria-hidden="true">/</span>
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={idx === chapterIdx}
                aria-label={`${ch.index}: ${ch.title}`}
                className={idx === chapterIdx ? 'is-active' : ''}
                onClick={() => setChapterIdx(idx)}
              >
                <span className="dot-visual" aria-hidden="true" />
              </button>
            ))}
            <span className="chap-num">{CHAPTERS.length}</span>
          </div>

          <span className="chapter-section">{active.section}</span>
        </div>
      </header>

      <main id="main-content">
        {/* =========================================
            FULL INTERACTIVE DEMO
            ========================================= */}
        <DemoConsole />

        {/* =========================================
            SETUP & ARCHITECTURE (Chrome MV3 Extension)
            ========================================= */}
        <section id="setup" className="setup-section">
          <div className="setup-card">
            <div className="setup-intro">
              <span className="eyebrow-violet">
                <Chrome size={13} /> Real Chrome Extension · Manifest V3
              </span>
              <h2>Install Orin in 30 seconds.</h2>
              <p>
                Download the packaged MV3 extension below or inspect the source in{' '}
                <code>extension/</code> — built with zero external runtime dependencies.
              </p>
              <div className="setup-actions">
                <a href="/orin-extension.zip" download="orin-extension.zip" className="btn-cream-sm-link">
                  <Download size={14} /> Download .zip
                </a>
                <a href={EXT_TREE_URL} target="_blank" rel="noreferrer" className="btn-glass-link">
                  <Github size={14} /> View extension source <ExternalLink size={12} />
                </a>
                <button type="button" className="path-copy-btn" onClick={copyExtPath}>
                  <code>extension/</code>
                  {copiedPath ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedPath ? 'Copied!' : 'Copy path'}</span>
                </button>
              </div>
            </div>

            <div className="setup-right-col">
              <div className="setup-grid">
                <div className="setup-step">
                  <span className="step-idx">01</span>
                  <strong>Open Extensions</strong>
                  <p>
                    Visit <code>chrome://extensions</code> and enable{' '}
                    <strong className="nowrap-inline">Developer mode</strong>.
                  </p>
                </div>
                <div className="setup-step">
                  <span className="step-idx">02</span>
                  <strong>Load Unpacked</strong>
                  <p>
                    Unzip the download, click <strong>Load unpacked</strong>, and select the{' '}
                    <code>extension/</code> folder.
                  </p>
                </div>
                <div className="setup-step">
                  <span className="step-idx">03</span>
                  <strong>Start a Sprint</strong>
                  <p>
                    Open Orin in Chrome, type a task, and click{' '}
                    <strong className="nowrap-inline">Start Focus.</strong>
                  </p>
                </div>
              </div>

              <div className="arch-strip">
                <div className="arch-head">
                  <span className="arch-label">Under the hood · MV3 APIs</span>
                  <div className="arch-links">
                    <a href={BG_WORKER_URL} target="_blank" rel="noreferrer">
                      background.js <ExternalLink size={11} />
                    </a>
                    <a href={MANIFEST_URL} target="_blank" rel="noreferrer">
                      manifest.json <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
                <div className="arch-grid">
                  {MV3_APIS.map((api) => (
                    <div key={api.name} className="arch-pill">
                      <code>{api.name}</code>
                      <span>{api.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="ext-preview-panel">
            <div className="ext-preview-head">
              <span className="ext-preview-label">
                <span className="pulse-dot" /> Real Chrome MV3 extension in action
              </span>
              <span className="ext-preview-meta">Tab group + Focus Shield redirect</span>
            </div>
            <video
              className="ext-preview-video"
              src="/assets/orin-extension-demo.mp4"
              poster="/assets/orin-extension-poster.jpg"
              controls
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="Screen recording of the Orin Chrome extension creating an orange React tab group and redirecting a blocked site to the Sail back in Focus Shield"
            />
          </div>
        </section>
      </main>

      <footer className="footer">
        <span className="footer-brand">
          <Sparkles size={13} /> orin · Chrome focus &amp; workspace assistant
        </span>
        <div className="footer-links">
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            <Github size={13} /> Source on GitHub
          </a>
          <span aria-hidden="true">·</span>
          <span>Built by Aadya Singh</span>
        </div>
      </footer>

      <FilmModal open={filmOpen} onClose={() => setFilmOpen(false)} onTryDemo={jumpToDemo} />
    </div>
  );
}
