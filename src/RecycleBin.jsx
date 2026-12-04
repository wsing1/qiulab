import { useId, useRef, useState } from 'react';
import { Icon } from './Graphics';
import { Skull } from './art/Creation';
import { binEntries } from './data/recycle';
import { oddities } from './data/utilities';
import silence from './assets/recycle/silence.wav';

export function ItemPicture({ item }) {
  if (item.look === 'skull') return <svg className="recycle-picture" viewBox="-39 -39 78 78" aria-hidden="true"><Skull /></svg>;
  if (item.image) return <img className={`recycle-picture${item.look ? ` recycle-picture--${item.look}` : ''}`} src={item.image} alt="" draggable="false" />;
  return <Icon className="recycle-picture" name="about" />;
}

export function RecycleBin({ recycle, binAudio, openBinItem, updateBin, resetBin }) {
  const [selection, setSelection] = useState(null);
  const selectedId = recycle.bin.includes(selection) ? selection : recycle.bin[0];
  const selected = binEntries[selectedId];
  const dialog = useRef(null);
  const resetTitle = useId();
  const resetNote = useId();

  function choose(id) {
    if (id !== selectedId) binAudio.emit('paper-bin', { level: .18, key: 'select-entry', cooldown: 120 });
    setSelection(id);
  }

  function move(event, index) {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const children = event.currentTarget.parentElement.children;
    const next = Math.max(0, Math.min(children.length - 1, index + step));
    choose(recycle.bin[next]);
    children[next].focus();
  }

  return <div className="recycle-bin">
    <div className="recycle-browser">
      {selected ? <>
        <div className="recycle-list" role="group" aria-label="Contents">
          {recycle.bin.map((id, index) => {
            const item = binEntries[id];
            return <button className="recycle-row" key={id} type="button" aria-pressed={selectedId === id}
              onClick={(event) => { choose(id); if (event.detail === 0) openBinItem(id); }}
              onKeyDown={(event) => move(event, index)} onDoubleClick={() => openBinItem(id)}>
              <ItemPicture item={item} /><span>{item.name}</span>
              {item.kind === 'Recovered' && <small>Recovered</small>}
            </button>;
          })}
        </div>
        <figure className="recycle-specimen" key={selected.id}>
          <ItemPicture item={selected} />
          <figcaption>{selected.kind}</figcaption>
        </figure>
      </> : <p className="recycle-empty">The bin is empty.</p>}
    </div>
    <div className="recycle-actions">
      <button className="button" type="button" disabled={!selected} onClick={() => openBinItem(selectedId)}>Open</button>
      <button className="button" type="button" disabled={!selected} onClick={() => updateBin('restore', selectedId)}>Restore</button>
      <button className="button" type="button" disabled={!selected} onClick={() => updateBin('delete', selectedId)}>Delete</button>
      <button className="button" type="button" disabled={!selected} onClick={() => updateBin('empty')}>Empty Bin</button>
      <button className="button recycle-reset" type="button" onClick={() => dialog.current.showModal()}>Reset</button>
    </div>
    <p className="recycle-caption">Not everything thrown away is worthless.</p>
    <dialog className="press-confirm" ref={dialog} aria-labelledby={resetTitle} aria-describedby={resetNote}>
      <h2 id={resetTitle}>Reset Recycle Bin?</h2>
      <p id={resetNote}>Restore the original contents and return the recovered objects to where they started?</p>
      <form method="dialog">
        <button className="button" autoFocus>Cancel</button>
        <button className="button button--yellow" type="button" onClick={() => {
          dialog.current.close();
          setSelection(null);
          resetBin();
        }}>Reset</button>
      </form>
    </dialog>
  </div>;
}

export function BinItem({ item, openArt, binAudio }) {
  const [depth, setDepth] = useState(0);
  const [tip, setTip] = useState(0);
  const { name, mode, image, note } = item;
  return <div className="bin-item">
    <h3>{name}</h3>
    {(image || item.kind !== 'File') && <div className={`bin-item-mount${item.kind === 'File' ? ' bin-item-mount--file' : ''}`}>
      {item.kind === 'File' ? <img src={image} alt={name} /> : <ItemPicture item={item} />}
    </div>}
    {note && <p className="bin-item-note">{note}</p>}
    {mode === 'zip' && <div className="bin-zip">
      {depth > 0 && <p aria-live="polite">Archive contents · 1 file</p>}
      <button className="button" type="button" onClick={() => {
        setDepth(depth + 1);
        binAudio.emit('paper-bin', { rate: 1 + depth % 3 * .12, level: .24 });
      }}>{depth ? 'nothing.zip' : 'Open archive'}</button>
    </div>}
    {mode === 'audio' && <button className="button" type="button"
      onClick={() => binAudio.emit('wood', { level: .2, rate: .77, cooldown: 420 })}>Play recording</button>}
    {mode === 'silence' && <audio controls preload="metadata" src={silence} aria-label="Silence recording" />}
    {mode === 'mistake' && <button className="button" type="button" onClick={(event) => {
      const windowNode = event.currentTarget.closest('.window');
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        windowNode.getAnimations().forEach((animation) => animation.cancel());
        windowNode.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-2.6deg)', offset: .3 },
          { transform: 'rotate(.65deg)', offset: .75 }, { transform: 'rotate(0)' }], { duration: 570, easing: 'ease-in-out' });
      }
      setTip(tip + 1);
      binAudio.emit('wood', { rate: .84, level: .2 });
    }}>{tip ? 'Run again' : 'Run'}</button>}
    {mode === 'found-eyes' && <><p className="bin-item-note">{oddities.lostFile.note}</p>
      <button className="button" type="button" onClick={() => openArt('sky')}>Open The Sky Is Watching</button></>}
    {item.rate && <button className="button" type="button"
      onClick={() => binAudio.emit('toy', { rate: item.rate, level: .26, cooldown: 200 })}>Press</button>}
  </div>;
}
