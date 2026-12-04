import { useEffect, useRef, useState } from 'react';
import { Duck, Orbit } from './Graphics';
import { TouchArt } from './TouchArt';
import { Utility } from './Utilities';
import { PressGame } from './PressGame';
import { Certificate } from './Certificate';
import { BinItem, RecycleBin } from './RecycleBin';
import { PrivateCanvas } from './PrivateCanvas';
import { curiosities, experiments, fragments, moodboard, secret, siteCopy } from './data/content';
import { posters } from './data/posters';

export const desktopPalette = [
  ['Lagoon', '#43BDB5'], ['Slate', '#526B87'], ['Paper', '#F2EFE6'],
  ['Sun', '#FFDA32'], ['Coral', '#F87554'],
];
const paintPalette = [...desktopPalette, ['Ink', '#171717']];
const columns = 12;
const rows = 8;
const sample = [
  '334444003332', '333440023322', '334550550022', '324555550002',
  '222455504400', '200045444444', '200001144443', '000111114333',
];
export const startingPixels = sample.join('').split('').map((pixel) => paintPalette[Number(pixel)][1]);

function Moodboard({ onPreview }) {
  return <div className="mood-body"><p className="panel-label">Color and texture studies</p>
    <div className="gallery gallery--moodboard">
    {moodboard.map((item) => <button className="thumbnail" key={item.id} onClick={() => onPreview('moodboard', item.id)} aria-label={`Preview ${item.title}`}>
      <img src={item.image} alt="" decoding="async" />
      <span>{item.title}</span>
      {item.colors?.length > 0 && <span className="mood-swatches" aria-hidden="true">{item.colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}</span>}
    </button>)}
    </div>
  </div>;
}

const archiveDrawers = [
  { id: 'archive', label: 'All', caption: 'Poster index' },
  { id: 'posters', label: 'Posters', caption: 'AI-assisted Visual Experiments' },
  { id: 'references', label: 'References', caption: 'Reference images' },
];

function ArtArchive({ onPreview }) {
  const [group, setGroup] = useState('archive');
  const items = previewGroups[group];
  return <div className="archive-body">
    <div className="archive-tabs" aria-label="Archive drawers">
      {archiveDrawers.map(({ id, label }) => <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>{label}</button>)}
    </div>
    <div className="archive-contact" key={group} aria-label="Works">
      {items.map((item) => <button className="archive-thumbnail" title={item.title} key={item.id}
        aria-label={`Preview ${item.title}`} onClick={() => onPreview(group, item.id)}>
        <span className="archive-mount"><img src={item.thumbnail} alt="" loading="lazy" decoding="async" /></span>
        <span className="archive-file-name">{item.title}</span>
      </button>)}
    </div>
    <p className="archive-types"><span>{archiveDrawers.find(({ id }) => id === group).caption}</span><span>{items.length} ITEMS</span></p>
  </div>;
}

function Welcome({ open }) {
  return <div className="welcome-body">
    <span className="welcome-mark" aria-hidden="true">✳</span>
    <h2>{siteCopy.welcome.map((line) => <span key={line}>{line}</span>)}</h2>
    <p>{siteCopy.introduction}</p>
    <button className="button button--yellow" onClick={() => open('archive')}>Open Art Archive</button>
  </div>;
}

function ColorPlayground({ pixels, setPixels, desktopColor, setDesktopColor, playSound, visible }) {
  const [brush, setBrush] = useState('#F87554');
  const [cell, setCell] = useState(0);
  const previousCell = useRef(null);
  const pointer = useRef(null);
  const grid = useRef(null);
  const fillAnimations = useRef([]);

  function stopFill() {
    for (const animation of fillAnimations.current) animation.cancel();
    fillAnimations.current = [];
  }

  useEffect(() => {
    if (!visible) stopFill();
    return stopFill;
  }, [visible]);

  function randomFill() {
    stopFill();
    const next = pixels.map(() => paintPalette[Math.floor(Math.random() * paintPalette.length)][1]);
    if (next.every((color, index) => color === pixels[index])) {
      const index = Math.floor(Math.random() * next.length);
      const alternatives = paintPalette.filter(([, color]) => color !== pixels[index]);
      next[index] = alternatives[Math.floor(Math.random() * alternatives.length)][1];
    }
    setPixels(next);
    playSound('random-fill');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    fillAnimations.current = Array.from(grid.current.children, (tile, index) => tile.animate(
      [{ backgroundColor: pixels[index] }, { backgroundColor: next[index] }],
      { duration: 80, delay: index * 2.8, fill: 'backwards', easing: 'steps(2, end)' },
    ));
  }

  function paintLine(from, to) {
    stopFill();
    const start = from ?? to;
    const x = start % columns;
    const y = Math.floor(start / columns);
    const endX = to % columns;
    const endY = Math.floor(to / columns);
    const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const drawn = new Set();
    for (let step = 0; step <= steps; step += 1) {
      drawn.add(Math.round(y + (endY - y) * step / steps) * columns + Math.round(x + (endX - x) * step / steps));
    }
    setPixels((old) => old.map((color, index) => drawn.has(index) ? brush : color));
  }

  function drawAt(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) * columns / rect.width);
    const y = Math.floor((event.clientY - rect.top) * rows / rect.height);
    if (x < 0 || x >= columns || y < 0 || y >= rows) {
      previousCell.current = null;
      return;
    }
    const next = y * columns + x;
    if (previousCell.current === next) return;
    paintLine(previousCell.current, next);
    previousCell.current = next;
  }

  function moveCell(event, index) {
    const directions = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1 };
    if (!(event.key in directions)) return;
    event.preventDefault();
    const next = index + directions[event.key];
    const row = Math.floor(index / columns);
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && row !== Math.floor(next / columns)) return;
    event.currentTarget.parentElement.children[next]?.focus();
  }

  return <div className="color-body">
    <div className="paintbench">
      <div className="pixels" ref={grid} role="group" aria-label="Pixel canvas. Use arrow keys to move and Enter or Space to paint."
        onPointerDown={(event) => {
          if (event.button !== 0 || pointer.current !== null) return;
          event.preventDefault();
          pointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          drawAt(event);
        }}
        onPointerMove={(event) => { if (pointer.current === event.pointerId) drawAt(event); }}
        onLostPointerCapture={(event) => {
          if (pointer.current !== event.pointerId) return;
          pointer.current = null;
          previousCell.current = null;
        }}>
        {pixels.map((color, index) => <button key={index} type="button" tabIndex={index === cell ? 0 : -1}
          aria-label={`Paint pixel ${index % columns + 1}, ${Math.floor(index / columns) + 1}`}
          style={{ backgroundColor: color }} onFocus={() => setCell(index)}
          onKeyDown={(event) => moveCell(event, index)}
          onClick={(event) => { if (event.detail === 0) paintLine(index, index); }} />)}
      </div>
      <div className="brushes" aria-label="Brush colors">
        {paintPalette.map(([name, color]) => <button key={name} title={name} aria-label={`Brush: ${name}`} aria-pressed={brush === color} style={{ '--swatch': color }} onClick={() => setBrush(color)} />)}
      </div>
    </div>
    <div className="paint-controls">
      <span>DESK COLOR</span>
      <div className="desk-colors" aria-label="Desktop colors">
        {desktopPalette.map(([name, color]) => <button key={name} title={name} aria-label={`Desktop: ${name}`} aria-pressed={desktopColor === color} style={{ '--swatch': color }} onClick={() => setDesktopColor(color)} />)}
      </div>
      <div className="pixel-actions">
        <button type="button" className="clear-pixels" onClick={randomFill}>Random Fill</button>
        <button type="button" className="clear-pixels" onClick={() => {
          stopFill();
          setPixels(Array(columns * rows).fill('#F2EFE6'));
        }}>Clear</button>
      </div>
    </div>
  </div>;
}

function Fragments({ openCount }) {
  const [page, setPage] = useState(0);
  const fragment = fragments[page];
  return <div className="journal-body">
    <div className={`journal-paper${openCount % 2 === 0 ? ' journal-paper--other-clip' : ''}`}>
      <figure><img src={fragment.backdrop} alt={fragment.backdropAlt} /><figcaption>{fragment.format}</figcaption></figure>
      <div><p className="panel-label">Sample leaf</p><h2>{fragment.title}</h2><p>{fragment.prompt}</p></div>
    </div>
    <div className="nav-row"><button className="button" onClick={() => setPage((page + fragments.length - 1) % fragments.length)}>Previous</button><span>{page + 1} / {fragments.length}</span><button className="button" onClick={() => setPage((page + 1) % fragments.length)}>Next</button></div>
  </div>;
}

function Experiments({ open, openArt }) {
  const [rotation, setRotation] = useState(0);
  return <div className="experiment-body">
    <h2>{experiments[0].title}</h2><p>{experiments[0].description}</p>
    <div className="orbit-test"><div style={{ transform: `rotate(${rotation}deg)` }}><Orbit /></div></div>
    <label>Rotation <output>{rotation}°</output><input type="range" min="0" max="360" value={rotation} onChange={(event) => setRotation(event.target.value)} /></label>
    <div className="experiment-links">
      <button className="button button--yellow" onClick={() => open(experiments[1].id)}>{experiments[1].title}</button>
      <button className="button" onClick={() => openArt('hands')}>Please Touch the Art</button>
    </div>
  </div>;
}

function Curiosities() {
  return <div className="filing-body">
    <p className="panel-label">Index of things to look at</p>
    {curiosities.map(({ category, title, note }) => <details key={category}>
      <summary><span>{category}</span>{title}</summary><p>{note}</p>
    </details>)}
  </div>;
}

const previewGroups = {
  archive: posters,
  posters: posters.filter((item) => !item.reference),
  references: posters.filter((item) => item.reference),
  moodboard,
};

export function adjacentPreview(preview, offset) {
  const items = previewGroups[preview.group];
  const index = items.findIndex(({ id }) => id === preview.id);
  return items[(index + offset + items.length) % items.length].id;
}

function Preview({ preview, onPreview }) {
  const items = previewGroups[preview.group];
  const index = items.findIndex(({ id }) => id === preview.id);
  const item = items[index];
  const [view, setView] = useState({ id: item.id, zoomed: false, failed: false });
  if (view.id !== item.id) setView({ id: item.id, zoomed: false, failed: false });
  const { zoomed, failed } = view;
  const archived = Boolean(item.originalName);
  const caption = archived ? (item.credit || (item.reference ? 'Reference image' : 'Poster')) : [item.type ?? 'Sample poster', item.series, item.year].filter(Boolean).join(' / ');
  return <div className="preview-body">
    <div key={item.id} className={`preview-image${zoomed ? ' preview-image--original' : ''}`} tabIndex={zoomed ? 0 : undefined}
      role={zoomed ? 'region' : undefined} aria-label={zoomed ? 'Original size image' : undefined}
      onKeyDown={zoomed ? (event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.stopPropagation();
      } : undefined}>
      {!failed && <img src={item.image} alt={item.title}
        onError={() => setView((current) => current.id === item.id ? { ...current, failed: true } : current)} />}
      {failed && <p className="preview-failure" role="status">Image could not be loaded.</p>}
    </div>
    <div className="preview-caption"><div>{caption && <p className="panel-label">{caption}</p>}<h2>{item.title}</h2>
      {item.description && <p>{item.description}</p>}{item.source && <a href={item.source} target="_blank" rel="noreferrer">Artwork record</a>}</div>
      <div className="nav-row">
        {archived && <button className="button" type="button" aria-disabled={failed || undefined} aria-pressed={zoomed}
          onClick={() => { if (!failed) setView({ ...view, zoomed: !zoomed }); }}>{zoomed ? 'Fit' : '100%'}</button>}
        <button className="button" onClick={() => onPreview(preview.group, adjacentPreview(preview, -1))}>Previous</button>
        <span>{index + 1} / {items.length}</span>
        <button className="button" onClick={() => onPreview(preview.group, adjacentPreview(preview, 1))}>Next</button>
      </div>
    </div>
  </div>;
}

export function Panel({ id, ...props }) {
  switch (id) {
    case 'about': return <Welcome {...props} />;
    case 'archive': return <ArtArchive {...props} />;
    case 'color': return <ColorPlayground {...props} />;
    case 'life': return <Fragments {...props} />;
    case 'experiments': return <Experiments {...props} />;
    case 'curiosities': return <Curiosities />;
    case 'mood': return <Moodboard {...props} />;
    case 'bin': return <RecycleBin {...props} />;
    case 'bin-item': return props.binItem && <BinItem key={props.binItem.id} item={props.binItem} {...props} />;
    case 'canvas': return <PrivateCanvas {...props} />;
    case 'secret': return <div className="secret-body"><div><Duck /></div><h2>{secret.title}</h2><p>{secret.note}</p></div>;
    case 'viewer': return <Preview {...props} />;
    case 'touch': return <TouchArt {...props} />;
    case 'advice': return <Utility {...props} />;
    case 'press': return <PressGame {...props} />;
    case 'certificate': return <Certificate />;
    default: return null;
  }
}
