import { useEffect, useRef, useState } from 'react';

// Editorial parallax hero: giant serif headline, grayscale script "imagery",
// soft blurred blobs, slide counter. Layers move with the pointer and on scroll.

const SLIDES = [
  { kicker: 'T H E   K I R A N A', title: 'BOLO', sub: 'Just say it.', glyph: 'ಅಕ್ಕಿ', glyph2: 'आटा', note: 'A customer sends a voice note in Kannada, Hindi or English. Nobody types a thing.' },
  { kicker: 'T H E   A G E N T', title: 'LISTENS', sub: 'and asks when unsure.', glyph: 'ಹಾಲು', glyph2: 'चीनी', note: 'It searches the catalogue for every item it heard, resolves "the usual", and turns "aadha kilo" into 0.5 kg.' },
  { kicker: 'T H E   C O D E', title: 'COUNTS', sub: 'every rupee.', glyph: '₹', glyph2: 'GST', note: 'Prices, GST and stock are computed in code. The shopkeeper checks the bill and sends it on WhatsApp.' },
];

export default function Hero({ onStart }: { onStart: () => void }) {
  const [i, setI] = useState(0);
  const [p, setP] = useState({ x: 0, y: 0 });
  const [scroll, setScroll] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    const t = window.setInterval(() => !paused.current && setI((n) => (n + 1) % SLIDES.length), 5500);
    const onScroll = () => setScroll(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearInterval(t);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const s = SLIDES[i];
  const move = (depth: number) => ({ transform: `translate3d(${p.x * depth}px, ${p.y * depth + scroll * depth * 0.08}px, 0)` });

  return (
    <section
      className="hero"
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
          <a onClick={onStart}>Order desk</a>
          <a href="https://github.com/amitharaog/bolo_order#evaluation" target="_blank" rel="noreferrer">Evaluation</a>
          <a href="https://github.com/amitharaog/bolo_order" target="_blank" rel="noreferrer">GitHub</a>
        </span>
        <span className="hero-burger" aria-hidden>
          <i />
          <i />
        </span>
      </nav>

      <div className="blob b1" style={move(-40)} />
      <div className="blob b2" style={move(30)} />
      <div className="blob b3" style={move(-18)} />

      <div className="hero-stage" key={i}>
        <div className="glyph g1" style={move(26)} lang="kn">{s.glyph}</div>
        <div className="glyph g2" style={move(-14)}>{s.glyph2}</div>
        <div className="hero-kicker" style={move(6)}>{s.kicker}</div>
        <h2 className="hero-title" style={move(12)}>{s.title}</h2>
        <div className="hero-sub" style={move(18)}>{s.sub}</div>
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
          <button aria-label="Previous" onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)}>‹</button>
          <button aria-label="Next" onClick={() => setI((i + 1) % SLIDES.length)}>›</button>
          <span className="num">*{String(i + 1).padStart(2, '0')}</span>
          <span className="dots">
            {SLIDES.map((_, k) => (
              <i key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} />
            ))}
          </span>
        </div>
      </div>
    </section>
  );
}
