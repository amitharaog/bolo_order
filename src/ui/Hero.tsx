import { useEffect, useRef, useState } from 'react';

// Editorial parallax hero: giant serif headline, grayscale script "imagery",
// soft blurred blobs, slide counter. Layers move with the pointer and on scroll.

const SLIDES = [
  { kicker: 'T H E   K I R A N A', title: 'BOLO', sub: 'Just say it.', glyph: 'ಅಕ್ಕಿ', glyph2: 'आटा', note: 'A customer sends a voice note in any Indian language: Hindi, Kannada, Telugu, Tamil, Bengali and more. Nobody types a thing.' },
  { kicker: 'T H E   A G E N T', title: 'LISTENS', sub: 'and asks when unsure.', glyph: 'పాలు', glyph2: 'அரிசி', note: 'It searches the catalogue for every item it heard, resolves "the usual", and turns "aadha kilo" into 0.5 kg.' },
  { kicker: 'T H E   C O D E', title: 'COUNTS', sub: 'every rupee.', glyph: '₹', glyph2: 'GST', note: 'Prices, GST and stock are computed in code. The shopkeeper checks the bill and sends it on WhatsApp.' },
];

export default function Hero({ onStart }: { onStart: () => void }) {
  const [i, setI] = useState(0);
  const [p, setP] = useState({ x: 0, y: 0 });
  const [scroll, setScroll] = useState(0);
  const paused = useRef(false);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x0: number; y0: number; id: number; axis?: 'x' | 'y' } | null>(null);
  const lastWheel = useRef(0);
  const N = SLIDES.length;
  const go = (n: number) => {
    paused.current = true; // the user is in control now: stop auto-advance until they leave
    setI(((n % N) + N) % N);
  };

  useEffect(() => {
    const t = window.setInterval(() => !paused.current && setI((n) => (n + 1) % SLIDES.length), 5500);
    const onScroll = () => setScroll(window.scrollY);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setI((n) => (n + 1) % N);
      if (e.key === 'ArrowLeft') setI((n) => (n + N - 1) % N);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearInterval(t);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const s = SLIDES[i];
  const isControl = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest('button, a, input');
  const move = (depth: number) => ({ transform: `translate3d(${p.x * depth}px, ${p.y * depth + scroll * depth * 0.08}px, 0)` });

  return (
    <section
      className={`hero ${dragging ? 'dragging' : ''}`}
      onPointerDown={(e) => {
        if (isControl(e.target)) return;
        drag.current = { x0: e.clientX, y0: e.clientY, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const mx = e.clientX - d.x0, my = e.clientY - d.y0;
        if (!d.axis && Math.hypot(mx, my) > 8) {
          d.axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
          if (d.axis === 'x') {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            setDragging(true);
          }
        }
        if (d.axis === 'x') setDx(mx);
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (!d || d.axis !== 'x') return;
        const w = (e.currentTarget as HTMLElement).clientWidth;
        const moved = e.clientX - d.x0;
        if (moved < -Math.min(80, w * 0.15)) go(i + 1);
        else if (moved > Math.min(80, w * 0.15)) go(i - 1);
        setDx(0);
        setDragging(false);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setDx(0);
        setDragging(false);
      }}
      onWheel={(e) => {
        if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
        const now = Date.now();
        if (now - lastWheel.current < 700) return;
        lastWheel.current = now;
        go(i + (e.deltaX > 0 ? 1 : -1));
      }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => {
        paused.current = false;
        setP({ x: 0, y: 0 });
      }}
    >
      <nav className="hero-nav">
        <span className="hero-logo">bo·lo</span>
        <span className="hero-links">
          {['Speak', 'Understand', 'Bill'].map((label, k) => (
            <a key={label} className={k === i ? 'on' : ''} onClick={() => go(k)}>
              {label}
            </a>
          ))}
        </span>
        <button className="hero-open" onClick={onStart}>
          Open order desk <span>→</span>
        </button>
      </nav>

      <div className="blob b1" style={move(-40)} />
      <div className="blob b2" style={move(30)} />
      <div className="blob b3" style={move(-18)} />

      <div className="hero-track">
        {SLIDES.map((sl, k) => (
          <div
            key={k}
            className={`hero-stage ${k === i ? 'active' : ''}`}
            aria-hidden={k !== i}
            style={{ transform: `translate3d(calc(${(k - i) * 100}% + ${dx}px), 0, 0)` }}
          >
            <div className="glyph g1" style={move(26)} lang="kn">{sl.glyph}</div>
            <div className="glyph g2" style={move(-14)}>{sl.glyph2}</div>
            <div className="hero-kicker" style={move(6)}>{sl.kicker}</div>
            <h2 className="hero-title" style={move(12)}>{sl.title}</h2>
            <div className="hero-sub" style={move(18)}>{sl.sub}</div>
          </div>
        ))}
      </div>

      <div className="hero-foot">
        <div className="hero-note">
          <p key={i}>{s.note}</p>
          <button className="hero-cta" onClick={onStart}>
            TRY IT <span>⟶</span>
          </button>
        </div>
        <button className="hero-badge" style={move(-10)} onClick={onStart} aria-label="Open the Bolo Order desk">
          <span>VOICE</span>
          <b>→</b>
          <span>BILL</span>
        </button>
        <div className="hero-count">
          <span className="swipe-hint">⟵ swipe ⟶</span>
          <span className="num">*{String(i + 1).padStart(2, '0')}</span>
          <span className="dots">
            {SLIDES.map((_, k) => (
              <i key={k} className={k === i ? 'on' : ''} />
            ))}
          </span>
        </div>
      </div>
    </section>
  );
}
