import { useEffect, useLayoutEffect, useRef, useState } from 'react';

function PosterSheet({ item, index, total, step, full, toggleFull, fullscreenButton }) {
  const [view, setView] = useState({ id: item.id, full, zoomed: false, failed: false });
  if (view.id !== item.id || view.full !== full) setView({ id: item.id, full, zoomed: false, failed: false });
  const { zoomed, failed } = view;
  const caption = item.credit || (item.reference ? 'Reference image' : 'Poster');

  return <figure className="poster-sheet">
    <div key={item.id} className={`preview-image poster-image${zoomed ? ' preview-image--original' : ''}`}
      tabIndex={zoomed ? 0 : undefined} role={zoomed ? 'region' : undefined}
      aria-label={zoomed ? 'Original size image' : undefined}
      onKeyDown={zoomed ? (event) => {
        if (event.key.startsWith('Arrow')) event.stopPropagation();
      } : undefined}>
      {!failed && <img src={item.image} alt={item.title} draggable="false"
        onError={() => setView((current) => current.id === item.id ? { ...current, failed: true } : current)} />}
      {failed && <p className="preview-failure" role="status">Image could not be loaded.</p>}
    </div>
    <figcaption className="preview-caption poster-tools">
      <div className="poster-label" aria-live="polite">
        <h2 title={item.title}>{item.title}</h2><p title={caption}>{caption}</p>
      </div>
      <div className="poster-controls">
        <div className="poster-nav" aria-label="Poster navigation">
          <button className="button" type="button" aria-label="Previous" title="Previous (←)" onClick={() => step(-1)}>‹</button>
          <span>{index + 1} / {total}</span>
          <button className="button" type="button" aria-label="Next" title="Next (→)" onClick={() => step(1)}>›</button>
        </div>
        <div className="poster-modes" aria-label="Poster view">
          <button className="button" type="button" aria-pressed={!zoomed} onClick={() => setView({ ...view, zoomed: false })}>Fit to Window</button>
          <button className="button" type="button" aria-pressed={zoomed} disabled={failed}
            title="Original size" onClick={() => setView({ ...view, zoomed: true })}>100%</button>
          <button className="button" type="button" ref={fullscreenButton} onClick={toggleFull}>{full ? 'Exit Full Screen' : 'Full Screen'}</button>
        </div>
      </div>
    </figcaption>
  </figure>;
}

export function ArchivePreview({ item, index, total, step, visible }) {
  const [native, setNative] = useState(false);
  const [fallback, setFallback] = useState(false);
  const dialog = useRef(null);
  const frame = useRef(null);
  const fullscreenButton = useRef(null);
  const exitButton = useRef(null);
  const restoreFocus = useRef(false);

  useLayoutEffect(() => {
    if (fallback) exitButton.current?.focus({ preventScroll: true });
    else if (restoreFocus.current) fullscreenButton.current?.focus({ preventScroll: true });
    restoreFocus.current = false;
  }, [fallback]);

  useEffect(() => {
    function syncFullscreen() {
      setNative(document.fullscreenElement === frame.current);
    }
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  function exitNative() {
    if (document.fullscreenElement === frame.current) document.exitFullscreen().catch(() => {});
  }

  useEffect(() => {
    if (visible) return;
    if (dialog.current.open) dialog.current.close();
    exitNative();
  }, [visible]);

  function openFullscreen() {
    function openFallback() {
      if (!dialog.current?.isConnected || dialog.current.open || frame.current.closest('[hidden]')) return;
      dialog.current.showModal();
      setFallback(true);
    }
    if (frame.current.requestFullscreen) frame.current.requestFullscreen().catch(openFallback);
    else openFallback();
  }

  const sheet = { item, index, total, step };
  return <>
    <div className={`poster-preview-frame${native ? ' poster-view-full' : ''}`} ref={frame} hidden={fallback} onKeyDown={(event) => {
      if (native && event.key === 'Escape') exitNative();
    }}>
      <PosterSheet {...sheet} full={native} fullscreenButton={fullscreenButton} toggleFull={native ? exitNative : openFullscreen} />
    </div>
    <dialog className="poster-fullscreen" ref={dialog} aria-label="Full screen poster preview" onClose={() => {
      restoreFocus.current = true;
      setFallback(false);
    }}>
      <div className="poster-preview-frame poster-view-full">
        {fallback && <PosterSheet {...sheet} full fullscreenButton={exitButton} toggleFull={() => dialog.current.close()} />}
      </div>
    </dialog>
  </>;
}
