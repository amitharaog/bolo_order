import { useEffect, useRef, useState } from 'react';
import type { AgentResult } from '../agent/agent';
import { CUSTOMERS } from '../domain/customers';
import { qtyLabel, rupees } from '../domain/invoice';
import { SAMPLES } from './samples';
import { MAX_SECONDS, toWav16k } from './wav';
import Hero from './Hero';

type Audio = { data: string; url: string; name: string; seconds: number };

const TOOL_LABEL: Record<string, string> = {
  search_catalog: 'Searched catalogue',
  get_customer: 'Looked up customer',
  submit_order: 'Submitted order',
};

export default function App() {
  const [customerId, setCustomerId] = useState<string>('');
  const [text, setText] = useState('');
  const [audio, setAudio] = useState<Audio | null>(null);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AgentResult | null>(null);
  const [copied, setCopied] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [view, setView] = useState<'home' | 'desk'>(() => (location.hash === '#desk' ? 'desk' : 'home'));
  useEffect(() => {
    const onHash = () => setView(location.hash === '#desk' ? 'desk' : 'home');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const openDesk = () => {
    location.hash = 'desk';
    setView('desk');
    window.scrollTo({ top: 0 });
  };
  const goHome = () => {
    history.pushState(null, '', location.pathname);
    setView('home');
    window.scrollTo({ top: 0 });
  };

  useEffect(() => () => window.clearInterval(timer.current), []);

  async function startRecording() {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
      const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        await useBlob(blob, 'Recorded voice note');
      };
      mr.start();
      rec.current = mr;
      setRecording(true);
      setElapsed(0);
      const t0 = Date.now();
      timer.current = window.setInterval(() => {
        const s = Math.floor((Date.now() - t0) / 1000);
        setElapsed(s);
        if (s >= MAX_SECONDS) stopRecording();
      }, 250);
    } catch {
      setError('Microphone not available. Allow mic access, or upload a WhatsApp voice note instead.');
    }
  }

  function stopRecording() {
    window.clearInterval(timer.current);
    rec.current?.state === 'recording' && rec.current.stop();
    setRecording(false);
  }

  async function useBlob(blob: Blob, name: string) {
    try {
      const { data, seconds } = await toWav16k(blob);
      setAudio({ data, url: URL.createObjectURL(blob), name, seconds });
      setText('');
      if (seconds > MAX_SECONDS) setError(`Only the first ${MAX_SECONDS} seconds will be used.`);
    } catch {
      setError("This browser couldn't read that audio file. Try Chrome, or record in the page instead.");
    }
  }

  async function onFile(f: File | undefined) {
    if (!f) return;
    setError('');
    if (f.size > 15_000_000) return setError('That file is too large for a voice note.');
    await useBlob(f, f.name);
  }

  async function submit() {
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ customerId: customerId || undefined, text: audio ? undefined : text, audio: audio ? { format: 'wav', data: audio.data } : undefined }),
      });
      const json = await res.json().catch(() => ({ error: `Server error ${res.status}` }));
      if (!res.ok) throw new Error(json.error || `Server error ${res.status}`);
      setResult(json);
    } catch (e: any) {
      setError(e.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  function loadSample(i: number) {
    const s = SAMPLES[i];
    setAudio(null);
    setText(s.text);
    setCustomerId(s.customerId ?? '');
    setResult(null);
  }

  const canSend = !busy && !recording && (!!audio || text.trim().length > 2);
  const waNumber = result?.customer?.phone.replace(/\D/g, '');

  return (
    <div className="page">
      {view === 'home' && <Hero onStart={openDesk} />}
      {view === 'desk' && (
        <button className="back" onClick={goHome}>
          ← bo·lo
        </button>
      )}
      <header className="top" id="desk">
        <div className="brand">
          <div className="logo">बो</div>
          <div>
            <h1>Bolo Order</h1>
            <p>Voice notes in, priced orders out. For kirana stores that take orders on WhatsApp.</p>
          </div>
        </div>
        <div className="store">
          <span className="dot" /> Sri Lakshmi Provisions · Jayanagar (demo store)
        </div>
      </header>

      <main className="grid">
        <section className="card input">
          <h2>1 · The customer's message</h2>
          <label className="field">
            <span>Who sent it</span>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Unknown number</option>
              {CUSTOMERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.language}
                </option>
              ))}
            </select>
          </label>

          <div className="voice">
            {!recording ? (
              <button className="mic" onClick={startRecording} disabled={busy}>
                <span className="mic-dot" /> Record voice note
              </button>
            ) : (
              <button className="mic live" onClick={stopRecording}>
                <span className="pulse" /> Stop · {elapsed}s
              </button>
            )}
            <label className="upload">
              Upload voice note
              <input type="file" accept="audio/*,.opus,.ogg,.m4a,.mp3,.wav" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
          </div>
          {audio && (
            <div className="clip">
              <audio controls src={audio.url} />
              <div className="clip-row">
                <span>{audio.name} · {Math.round(audio.seconds)}s</span>
                <button className="link" onClick={() => setAudio(null)}>Remove</button>
              </div>
            </div>
          )}

          <div className="or">or type / paste a WhatsApp message</div>
          <textarea
            value={text}
            disabled={!!audio}
            placeholder="e.g. Bhaiya do packet doodh, ek kilo cheeni aur paav kilo adrak bhej do"
            onChange={(e) => setText(e.target.value)}
            rows={4}
          />

          <div className="samples">
            <span>Try a sample:</span>
            {SAMPLES.map((s, i) => (
              <button key={s.label} className="chip" onClick={() => loadSample(i)} title={s.text}>
                {s.label}
              </button>
            ))}
          </div>

          <button className="primary" disabled={!canSend} onClick={submit}>
            {busy ? 'Agent is working…' : 'Take the order →'}
          </button>
          {error && <div className="error">{error}</div>}

          <div className="trust">
            <h3>What the AI can and can't do</h3>
            <ul>
              <li><b>AI:</b> listens, transcribes, picks catalogue items, converts "aadha kilo" to 0.5 kg, asks when unsure.</li>
              <li><b>Code:</b> every price, GST split, stock check and total. The AI never writes a rupee figure.</li>
              <li><b>Checks:</b> any SKU the AI didn't get from a catalogue search is thrown out and shown below.</li>
              <li><b>Human:</b> the shopkeeper sends the reply. Nothing goes to the customer automatically.</li>
            </ul>
          </div>
        </section>

        <section className="card output">
          <h2>2 · What the agent did</h2>
          {!result && !busy && <div className="empty">Record, upload or pick a sample, then press <b>Take the order</b>.</div>}
          {busy && (
            <div className="working">
              <div className="bar" />
              <p>Listening, searching the catalogue and checking stock…</p>
            </div>
          )}
          {result && (
            <>
              <div className="heard">
                <div className="meta">
                  <span className="tag">{result.language || 'language ?'}</span>
                  {result.customer && <span className="tag">{result.customer.name}</span>}
                  {result.deliveryNote && <span className="tag warm">🕒 {result.deliveryNote}</span>}
                  <span className="muted">{(result.ms / 1000).toFixed(1)}s · {result.model}</span>
                </div>
                <blockquote>{result.transcript}</blockquote>
              </div>

              <details className="trace" open>
                <summary>Agent steps ({result.trace.length} tool calls)</summary>
                <ol>
                  {result.trace.map((t) => (
                    <li key={t.step}>
                      <b>{TOOL_LABEL[t.tool] ?? t.tool}</b>
                      {t.tool !== 'submit_order' && <code>{String(t.args.query ?? '')}</code>}
                      <span className="muted">→ {t.result}</span>
                    </li>
                  ))}
                </ol>
              </details>

              <h3 className="sub">Order</h3>
              <table className="lines">
                <thead>
                  <tr>
                    <th>Heard</th>
                    <th>Item</th>
                    <th className="num">Qty</th>
                    <th className="num">Rate</th>
                    <th className="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {result.invoice.lines.map((l) => {
                    const conf = result.lines.find((x) => x.sku === l.sku)?.confidence ?? 1;
                    return (
                      <tr key={l.sku} className={!l.stockOk ? 'oos' : conf < 0.7 ? 'low' : ''}>
                        <td className="heardcell">“{l.heard}”</td>
                        <td>
                          {l.name} <span className="muted">· {l.size}</span>
                          {!l.stockOk && <div className="warn">{l.stock === 0 ? 'Out of stock' : `Only ${l.stock} in stock`}</div>}
                          {conf < 0.7 && l.stockOk && <div className="warn">Low confidence ({Math.round(conf * 100)}%): check</div>}
                        </td>
                        <td className="num">{qtyLabel(l.qty, l.unit)}</td>
                        <td className="num">{rupees(l.price)}</td>
                        <td className="num">{l.stockOk ? rupees(l.amount) : '–'}</td>
                      </tr>
                    );
                  })}
                  {!result.invoice.lines.length && (
                    <tr>
                      <td colSpan={5} className="muted">No items yet: see the questions below.</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  {result.invoice.taxByRate.filter((t) => t.rate > 0).map((t) => (
                    <tr key={t.rate} className="taxrow">
                      <td colSpan={4}>
                        incl. GST {t.rate}% on {rupees(t.taxable)} (CGST {rupees(t.cgst)} + SGST {rupees(t.sgst)})
                      </td>
                      <td className="num">{rupees(t.cgst + t.sgst)}</td>
                    </tr>
                  ))}
                  <tr className="total">
                    <td colSpan={4}>Total {result.invoice.roundOff !== 0 && <span className="muted">(round-off {rupees(result.invoice.roundOff)})</span>}</td>
                    <td className="num">{rupees(result.invoice.total)}</td>
                  </tr>
                </tfoot>
              </table>

              {(result.clarifications.length > 0 || result.rejected.length > 0 || result.invoice.problems.some((p) => p.problem === 'bad_quantity' || p.problem === 'unknown_sku')) && (
                <div className="flags">
                  {result.clarifications.map((c, i) => (
                    <div key={i} className="flag ask">
                      <b>Ask the customer</b> about “{c.heard}”: {c.question}
                    </div>
                  ))}
                  {result.rejected.map((r, i) => (
                    <div key={i} className="flag stop">
                      <b>Blocked by code</b> “{r.heard}” → {r.sku}: {r.why}
                    </div>
                  ))}
                  {result.invoice.problems
                    .filter((p) => p.problem === 'bad_quantity' || p.problem === 'unknown_sku')
                    .map((p, i) => (
                      <div key={i} className="flag stop">
                        <b>Blocked by code</b> {p.detail}
                      </div>
                    ))}
                </div>
              )}

              <h3 className="sub">3 · Reply to send on WhatsApp</h3>
              <div className="wa">
                <pre>{result.reply}</pre>
              </div>
              <div className="actions">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(result.reply);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                >
                  {copied ? 'Copied ✓' : 'Copy reply'}
                </button>
                <a className="btn wa-btn" target="_blank" rel="noreferrer" href={`https://wa.me/${waNumber ?? ''}?text=${encodeURIComponent(result.reply)}`}>
                  Open in WhatsApp
                </a>
                <button onClick={() => window.print()}>Print bill</button>
              </div>
              {result.replyNoteDropped && <p className="muted small">The AI's greeting contained a number, so code replaced it with a standard greeting.</p>}
            </>
          )}
        </section>
      </main>

      <footer className="foot">
        Built by Sai Amitha Gurre · Gemini agent with tool calls · prices, GST and stock computed in code ·{' '}
        <a href="https://github.com/amitharaog/bolo_order" target="_blank" rel="noreferrer">GitHub</a>
      </footer>
    </div>
  );
}
