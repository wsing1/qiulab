import { useEffect, useId, useRef, useState } from 'react';
import { Duck } from './Graphics';
import { limit } from './art/PaintStage';
import { useArtSound } from './art/artSound';
import vermeer from './assets/vermeer.jpg';

const storageKey = 'qiulab.press.progress';
const milestones = [10, 50, 100];
const foley = ['toy'];
const emptyProgress = { count: 0, unlocked: [] };
let sessionProgress = emptyProgress;

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Number.isSafeInteger(saved?.count) || saved.count < 0) return emptyProgress;
    const unlocked = Array.isArray(saved.unlocked) ? saved.unlocked : [];
    return { count: saved.count, unlocked: milestones.filter((step) => step <= saved.count && unlocked.includes(step)) };
  } catch {
    return sessionProgress;
  }
}

function PaintedEye({ eye }) {
  const aperture = useId();
  const paper = useId();
  const outline = 'M329 364L346 359 354 352 386 353 404 362 401 385 390 395 369 394 357 390 340 387 333 381Z';
  return <svg ref={eye} className="press-eye" viewBox="326 349 81 49" aria-hidden="true">
    <defs>
      <clipPath id={paper}><path d={outline} /></clipPath>
      <clipPath id={aperture}><path d="M346 370Q370 355 388 375Q377 387 358 381Z" /></clipPath>
    </defs>
    <path d={outline} fill="#f2efe6" stroke="#f2efe6" strokeWidth="3.5" />
    <image href={vermeer} width="800" height="948" clipPath={`url(#${paper})`} />
    <g clipPath={`url(#${aperture})`}>
      <image className="press-eye-moving" href={vermeer} width="800" height="948" />
    </g>
  </svg>;
}

export function PressGame({ open, closeCertificate, sound, visible }) {
  const [progress, setProgress] = useState(readProgress);
  const [effect, setEffect] = useState(null);
  const timer = useRef(null);
  const dialog = useRef(null);
  const eye = useRef(null);
  const confirmationTitle = useId();
  const confirmationNote = useId();
  const pressSound = useArtSound(sound.getAudio, foley, visible);

  useEffect(() => {
    function sync(event) {
      if (event.key === storageKey || event.key === null) {
        setProgress(readProgress());
        if (event.newValue === null) {
          clearTimeout(timer.current);
          setEffect(null);
        }
      }
    }
    window.addEventListener('storage', sync);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (visible) return;
    clearTimeout(timer.current);
    setEffect(null);
    dialog.current?.close();
  }, [visible]);

  useEffect(() => {
    if (effect !== 'eye') return;
    function follow(event) {
      const graphic = eye.current;
      if (!graphic) return;
      const { x, y, width, height } = graphic.getBoundingClientRect();
      graphic.style.setProperty('--eye-x', `${limit((event.clientX - x - width / 2) / 40, -4, 4)}px`);
      graphic.style.setProperty('--eye-y', `${limit((event.clientY - y - height / 2) / 54, -2.1, 2.1)}px`);
    }
    window.addEventListener('pointermove', follow, { passive: true });
    return () => window.removeEventListener('pointermove', follow);
  }, [effect]);

  function press() {
    const current = readProgress();
    const count = current.count + 1;
    const unlockedNow = milestones.includes(count) && !current.unlocked.includes(count);
    const unlocked = unlockedNow ? [...current.unlocked, count] : current.unlocked;
    const next = { count, unlocked };
    sessionProgress = next;
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { /* Keep the count in this session when storage is unavailable. */ }
    setProgress(next);
    if (!unlockedNow) return;
    if (count === 100) {
      open('certificate');
      return;
    }
    clearTimeout(timer.current);
    setEffect(count === 10 ? 'duck' : 'eye');
    timer.current = setTimeout(() => setEffect(null), count === 10 ? 1850 : 4700);
    if (count === 10) pressSound.emit('toy', { level: .25, cooldown: 0 });
  }

  function resetCounter() {
    sessionProgress = emptyProgress;
    try { localStorage.removeItem(storageKey); }
    catch { /* Reset the session copy even if browser storage is unavailable. */ }
    clearTimeout(timer.current);
    pressSound.stopAll();
    setEffect(null);
    setProgress(emptyProgress);
    dialog.current.close();
    closeCertificate();
  }

  return <div className="utility-body press-body">
    <div className="utility-note press-note">
      <output aria-live="polite">Pressed: {progress.count}</output>
      {effect === 'eye' && <PaintedEye eye={eye} />}
    </div>
    <div className="press-controls">
      <div className="press-button-mount">
        {effect === 'duck' && <div className="press-duck" aria-hidden="true"><Duck /></div>}
        <button type="button" className="button button--coral" onClick={press}>Do Not Press</button>
      </div>
      <div className="press-options">
        {progress.unlocked.includes(100) && <button type="button" onClick={() => open('certificate')}>Certificate</button>}
        <button type="button" onClick={() => dialog.current.showModal()}>Reset counter</button>
      </div>
    </div>
    <dialog className="press-confirm" ref={dialog} aria-labelledby={confirmationTitle} aria-describedby={confirmationNote}>
      <h2 id={confirmationTitle}>Reset counter?</h2>
      <p id={confirmationNote}>Clear the count and its unlocked surprises?</p>
      <form method="dialog">
        <button className="button" autoFocus>Cancel</button>
        <button className="button button--yellow" type="button" onClick={resetCounter}>Reset</button>
      </form>
    </dialog>
  </div>;
}
