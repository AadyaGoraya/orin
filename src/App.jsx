import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Chrome,
  Copy,
  Play,
  Sparkles,
} from 'lucide-react';
import { CHAPTERS } from './data/orinData';
import CosmicCanvas from './components/CosmicCanvas';
import DemoConsole from './components/DemoConsole';
import FilmModal from './components/FilmModal';
import OrinMascot from './components/OrinMascot';

export default function App() {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [filmOpen, setFilmOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [copiedPath, setCopiedPath] = useState(false);
  const heroRef = useRef(null);

  const active = CHAPTERS[chapterIdx];
  const prev = () => setChapterIdx((i) => (i - 1 + CHAPTERS.length) % CHAPTERS.length);
  const next = () => setChapterIdx((i) => (i + 1) % CHAPTERS.length);

  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || filmOpen) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filmOpen]);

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
      // ignore
    }
  };

  const jumpToDemo = () => {
    document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
  };

  const titleParts = active.title.split(' ');
  const leadWord = titleParts.slice(0, -1).join(' ');
  const accentWord = titleParts[titleParts.length - 1];

  return (
    <div className="bodi-app">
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
          <a href="#setup">Setup</a>
        </div>

        <a href="#demo" className="nav-pill">Watch the demo</a>
      </nav>

      {/* =========================================
          CINEMATIC HERO (3D Mascot + Parallax + Stardust)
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
                <Play size={13} fill="currentColor" /> Play film
              </button>
              <a href="#demo" className="btn-dark-pill">
                <span>Watch the full demo</span>
                <small>Every feature · No download needed</small>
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

        {/* Exact Bodi bottom 12-chapter scrubber */}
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
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={idx === chapterIdx}
                aria-label={`${ch.index}: ${ch.title}`}
                className={idx === chapterIdx ? 'is-active' : ''}
                onClick={() => setChapterIdx(idx)}
              />
            ))}
            <span className="chap-num">{CHAPTERS.length}</span>
          </div>

          <span className="chapter-section">{active.section}</span>
        </div>
      </header>

      {/* =========================================
          FULL INTERACTIVE DEMO
          ========================================= */}
      <DemoConsole />

      {/* =========================================
          SETUP (Chrome MV3 Extension)
          ========================================= */}
      <section id="setup" className="setup-section">
        <div className="setup-card">
          <div className="setup-intro">
            <span className="eyebrow-violet">
              <Chrome size={13} /> Setup · Chrome Extension (MV3)
            </span>
            <h2>Install Orin in 30 seconds.</h2>
            <p>
              The real Manifest V3 companion lives in <code>extension/</code> — creates amber
              Chrome tab groups, blocks distracting sites via <code>declarativeNetRequest</code>,
              and notifies you when your sprint ends.
            </p>
            <button type="button" className="path-copy-btn" onClick={copyExtPath}>
              <code>extension/</code>
              {copiedPath ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedPath ? 'Copied' : 'Copy path'}</span>
            </button>
          </div>

          <div className="setup-grid">
            <div className="setup-step">
              <span className="step-idx">01</span>
              <strong>Open Extensions</strong>
              <p>Visit <code>chrome://extensions</code> and toggle <strong>Developer mode</strong> on.</p>
            </div>
            <div className="setup-step">
              <span className="step-idx">02</span>
              <strong>Load Unpacked</strong>
              <p>Click <strong>Load unpacked</strong> and select the <code>extension/</code> folder.</p>
            </div>
            <div className="setup-step">
              <span className="step-idx">03</span>
              <strong>Start a Sprint</strong>
              <p>Click Orin in Chrome, text a task, and hit <strong>Start Focus</strong>.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span className="footer-brand">
          <Sparkles size={13} /> orin · AI productivity assistant
        </span>
        <span>Built by Aadya Singh</span>
      </footer>

      <FilmModal open={filmOpen} onClose={() => setFilmOpen(false)} onTryDemo={jumpToDemo} />
    </div>
  );
}
