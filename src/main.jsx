import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Duck, Icon, Orbit, Portrait, Spark } from './Graphics';
import { adjacentPreview, Panel, startingPixels } from './Panels';
import { siteCopy } from './data/content';
import { oddities } from './data/utilities';
import { useSound } from './useSound';
import { useArtSound } from './art/artSound';
import { useRecycle } from './useRecycle';
import { ItemPicture } from './RecycleBin';
import { binEntries, specimen } from './data/recycle';
import wave from './assets/wave.jpg';
import favicon from './assets/favicon.svg';
import './styles.css';
import './edition.css';
import './art/gallery.css';
import './recycle.css';
import './archive.css';

const windows = {
  about: { title: 'hello.txt', wide: 326, at: [.107, .22], small: [.04, .395] },
  archive: { title: 'Art Archive', wide: 284, at: [.681, .137], small: [.15, .717] },
  color: { title: 'Color Playground', wide: 270, at: [.642, .585], small: [.11, .57] },
  life: { title: 'Life Fragments', wide: 440, at: [.18, .105], small: [.04, .26] },
  experiments: { title: 'Experiments', wide: 365, at: [.29, .23], small: [.04, .27] },
  curiosities: { title: 'Curiosities', wide: 410, at: [.24, .15], small: [.05, .27] },
  mood: { title: 'Moodboard', wide: 470, at: [.45, .13], small: [.04, .265] },
  bin: { title: 'Recycle Bin', wide: 419, at: [.52, .19], small: [.05, .28] },
  'bin-item': { title: 'Item Preview', wide: 340, at: [.34, .105], small: [.035, .19] },
  canvas: { title: 'Secret Artwork No.011', wide: 566, at: [.27, .077], small: [.035, .20] },
  secret: { title: 'Secret Folder', wide: 345, at: [.4, .21], small: [.07, .33] },
  viewer: { title: 'Image Preview', wide: 660, at: [.235, .045], small: [.03, .19] },
  touch: { title: 'Please Touch the Art', wide: 628, at: [.223, .038], small: [.027, .17] },
  advice: { title: 'Unnecessary Advice.exe', wide: 322, at: [.52, .2], small: [.05, .34] },
  press: { title: 'DO NOT PRESS.exe', wide: 297, at: [.56, .23], small: [.05, .38] },
  certificate: { title: 'Achievement Certificate', wide: 520, at: [.33, .105], small: [.035, .24] },
};
const shortcuts = ['archive', 'life', 'experiments', 'curiosities', 'mood', 'color', 'bin', 'touch'];
const utilityIds = ['advice', 'press'];
const binFoley = ['bin-lid', 'paper-bin', 'bin-empty', 'chime', 'key-meets-lock', 'frame-turn',
  'bin-drop-metal', 'pearl', 'glass', 'hat-celebrate', 'toy', 'bone', 'wood', 'shell'];
const dropTargets = { key: 'key', 'pearl-001': 'pearl', 'eye-found': 'eye', skull: 'hat' };
const isRecyclePlacement = (id) => id === 'bin-item' || id === 'canvas' || id?.startsWith('recovered:');
const defaultWindows = () => ({
  about: { status: 'open', order: 13 },
  archive: { status: 'open', order: 12 },
  color: { status: 'open', order: 11, compact: true },
});
const defaultColor = '#43BDB5';
const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));
const layer = (entry) => entry.order + (entry.pinned ? 100000 : 0);

function archiveBounds(desktop, taskbar) {
  const desk = desktop.getBoundingClientRect();
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  const height = viewport?.height ?? document.documentElement.clientHeight;
  const left = viewport?.offsetLeft ?? 0;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const bottom = top + height - taskbar.offsetHeight;
  return {
    top: Math.max(8, top - desk.top + 8), bottom: Math.min(desk.height, bottom - desk.top) - 8,
    left: Math.max(10, left - desk.left + 10), right: Math.min(desk.width, left + width - desk.left) - 10,
  };
}

function keepArchiveInView(desktop, taskbar) {
  const area = archiveBounds(desktop, taskbar);
  const viewportHeight = window.visualViewport?.height ?? document.documentElement.clientHeight;
  if ((window.visualViewport?.scale ?? 1) === 1 && area.bottom - area.top < Math.min(230, viewportHeight - taskbar.offsetHeight - 18)) {
    desktop.scrollIntoView({ block: 'start' });
    return archiveBounds(desktop, taskbar);
  }
  return area;
}

function Masthead() {
  const [paused, setPaused] = useState(false);
  return <header className="masthead">
    <div className="masthead-main">
      <h1>{siteCopy.title}</h1>
      <div className="masthead-type"><Orbit /><p>{siteCopy.subtitle.map((line) => <span key={line}>{line}</span>)}</p></div>
    </div>
    <div className={`ticker ${paused ? 'ticker--paused' : ''}`}>
      <button className="ticker-control" type="button" aria-label={paused ? 'Play announcements' : 'Pause announcements'} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
      <div className="ticker-clip">
        <div className="ticker-reel">
          {[0, 1, 2, 3].map((copy) => <div className="ticker-set" key={copy} aria-hidden={copy > 0}>
            {siteCopy.ticker.map((label) => <span key={label}><b aria-hidden="true">✳</b>{label}</span>)}
          </div>)}
        </div>
      </div>
    </div>
  </header>;
}

function DesktopWindow({ id, entry, position, hidden, actions, drag, panelProps }) {
  const info = windows[id];
  const title = `${info.title.toLowerCase().replace(/ /g, '-')}-window`;
  return <section className={`window${position.height != null ? ' window--archive-fit' : ''}`} id={title} data-drag-box data-window-id={id} aria-labelledby={`title-${id}`}
    hidden={hidden} tabIndex={-1} style={{ '--window-width': `${position.width}px`, height: position.height, left: position.x, top: position.y, zIndex: layer(entry) }}
    onPointerDown={() => actions.raise(id)} onFocusCapture={(event) => { if (event.target.matches(':focus-visible')) actions.raise(id); }}
    onKeyDown={id === 'viewer' ? (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      actions.stepPreview(event.key === 'ArrowLeft' ? -1 : 1);
    } : undefined}>
    <div className="titlebar">
      <div className="titlebar-grip" title="Drag window" {...drag}>
        <Icon name={id} /><h2 id={`title-${id}`}>{info.title}</h2>
      </div>
      <div className="window-controls">
        <button type="button" title="Minimize" aria-label={`Minimize ${info.title}`} onClick={() => actions.minimize(id)}><i className="control-minimize" /></button>
        <button type="button" title={entry.pinned ? 'Unpin window' : 'Keep on top'} aria-label={`Keep ${info.title} on top`} aria-pressed={!!entry.pinned} onClick={() => actions.pin(id)}><i className="control-pin" /></button>
        <button type="button" title="Close" aria-label={`Close ${info.title}`} onClick={() => actions.close(id)}><i className="control-close" /></button>
      </div>
    </div>
    <div className="window-content" style={position.height == null ? { '--remaining-height': `${position.remaining}px` } : undefined}>
      <Panel id={id} visible={!hidden} openCount={entry.opens ?? 1} {...panelProps} />
    </div>
  </section>;
}

function App() {
  const stage = useRef(null);
  const taskbar = useRef(null);
  const desktopResetDialog = useRef(null);
  const focusRequest = useRef(null);
  const order = useRef(13);
  const gesture = useRef(null);
  const wasDragged = useRef(null);
  const duck = useRef(null);
  const duckBlink = useRef({ canBlinkAt: performance.now() + oddities.duck.rearmMs, near: false });
  const [size, setSize] = useState({ width: 1250, height: 575, compact: false });
  const [entries, setEntries] = useState(defaultWindows);
  const [desktopRevision, setDesktopRevision] = useState(0);
  const [active, setActive] = useState('about');
  const [placed, setPlaced] = useState({});
  const [color, setColor] = useState(defaultColor);
  const [pixels, setPixels] = useState(startingPixels);
  const [menu, setMenu] = useState(null);
  const [artScene, setArtScene] = useState('hands');
  const [artLarge, setArtLarge] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [preview, setPreview] = useState(null);
  const [archiveArea, setArchiveArea] = useState(null);
  const [message, setMessage] = useState('');
  const duckClicks = useRef(0);
  const menuButton = useRef(null);
  const utilityButton = useRef(null);
  const sound = useSound();
  const [recycle, dispatchRecycle] = useRecycle();
  const [binItem, setBinItem] = useState(null);
  const [draggingItem, setDraggingItem] = useState(null);
  const [binDropReady, setBinDropReady] = useState(false);
  const [itemMenu, setItemMenu] = useState(null);
  const itemMenuElement = useRef(null);
  const binShortcut = useRef(null);
  const unlockTimer = useRef(null);
  const binAudio = useArtSound(sound.getAudio, binFoley, true);
  const posterPreview = preview && preview.group !== 'moodboard';
  const watchArchiveArea = (entries.archive?.status === 'open' && Boolean(entries.archive.expanded)) ||
    (entries.viewer?.status === 'open' && Boolean(posterPreview));

  useEffect(() => () => {
    clearTimeout(unlockTimer.current);
    cancelAnimationFrame(focusRequest.current);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 860px)');
    const observer = new ResizeObserver(([entry]) => setSize({
      width: entry.contentRect.width, height: entry.contentRect.height, compact: media.matches,
    }));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [desktopRevision]);

  useLayoutEffect(() => {
    if (!watchArchiveArea) return;
    let frame;
    let ensureSpace = false;
    function measure(ensureSpace = false) {
      const readBounds = ensureSpace ? keepArchiveInView : archiveBounds;
      const area = readBounds(stage.current, taskbar.current);
      setArchiveArea((old) => old && Object.keys(area).every((side) => old[side] === area[side]) ? old : area);
    }
    function queueMeasure() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        measure(ensureSpace);
        ensureSpace = false;
      });
    }
    function resize() {
      ensureSpace = true;
      queueMeasure();
    }
    const viewport = window.visualViewport;
    const observer = new ResizeObserver(queueMeasure);
    observer.observe(stage.current);
    observer.observe(taskbar.current);
    window.addEventListener('scroll', queueMeasure, { passive: true });
    window.addEventListener('resize', resize);
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', queueMeasure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', queueMeasure);
      window.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', queueMeasure);
    };
  }, [watchArchiveArea, desktopRevision]);

  useEffect(() => {
    if (!menu) return;
    const dismiss = (event) => {
      if (event.key === 'Escape') {
        setMenu(null);
        (menu === 'utilities' ? utilityButton : menuButton).current?.focus();
      }
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [menu]);

  useEffect(() => {
    if (!itemMenu) return;
    const element = itemMenuElement.current;
    element.querySelector('button').focus({ preventScroll: true });
    const closeOutside = (event) => {
      if (!element.contains(event.target)) setItemMenu(null);
    };
    document.addEventListener('pointerdown', closeOutside, true);
    return () => document.removeEventListener('pointerdown', closeOutside, true);
  }, [itemMenu]);

  function scheduleFocus(callback) {
    cancelAnimationFrame(focusRequest.current);
    focusRequest.current = requestAnimationFrame(callback);
  }

  function focusWindow(id, fitArchive) {
    scheduleFocus(() => {
      const node = stage.current?.querySelector(`[data-window-id="${id}"]`);
      if (!node || node.hidden) return;
      node.focus({ preventScroll: true });
      if (!fitArchive && size.compact) node.scrollIntoView({ block: 'nearest' });
    });
  }

  function fitArchiveOnOpen(id) {
    setArchiveArea(keepArchiveInView(stage.current, taskbar.current));
    setPlaced((all) => ({ ...all, [id]: undefined }));
  }

  function open(id, fitArchive = id === 'archive' || (id === 'viewer' && Boolean(posterPreview))) {
    if (fitArchive) fitArchiveOnOpen(id);
    const nextOrder = ++order.current;
    if (entries[id]?.status !== 'open' || (size.compact && entries[id]?.compact)) {
      if (id === 'bin') {
        dispatchRecycle({ type: 'visit' });
        binAudio.emit('bin-lid', { level: .30 });
      } else {
        sound.play('open');
      }
    }
    setEntries((all) => {
      const current = all[id];
      const fresh = !current || current.status === 'closed';
      return { ...all, [id]: { ...current, status: 'open', compact: false, order: nextOrder, opens: (current?.opens ?? (current ? 1 : 0)) + Number(fresh),
        ...(id === 'archive' ? { expanded: true } : {}) } };
    });
    setActive(id);
    setMenu(null);
    setItemMenu(null);
    focusWindow(id, fitArchive);
  }

  function openArt(scene) {
    setArtScene(scene);
    open('touch');
  }

  function raise(id) {
    if (active === id) return;
    const nextOrder = ++order.current;
    setEntries((all) => ({ ...all, [id]: { ...all[id], order: nextOrder } }));
    setActive(id);
  }

  function pin(id) {
    const nextOrder = ++order.current;
    setEntries((all) => ({ ...all, [id]: { ...all[id], pinned: !all[id].pinned, order: nextOrder } }));
    setActive(id);
  }

  function dismiss(id, status) {
    if (gesture.current?.id === id) endDrag();
    if (status === 'closed') sound.play('close');
    if (id === 'touch' && status === 'closed') setArtLarge(false);
    setEntries((all) => ({ ...all, [id]: { ...all[id], status } }));
    if (id === active) {
      const next = Object.entries(entries)
        .filter(([other, entry]) => other !== id && entry.status === 'open' && !(size.compact && entry.compact))
        .sort(([, first], [, second]) => layer(second) - layer(first))[0]?.[0];
      setActive(next ?? null);
    }
    scheduleFocus(() => {
      const target = document.querySelector(`[data-task-id="${id}"]`) ??
        document.querySelector(`[data-shortcut="${id}"]`) ??
        (utilityIds.includes(id) ? utilityButton.current : menuButton.current);
      target?.focus({ preventScroll: true });
    });
  }

  function onPreview(group, id) {
    setPreview((old) => ({ group, id, opening: (old?.opening ?? 0) + 1 }));
    if (group !== 'moodboard' || active !== 'viewer' || entries.viewer?.status !== 'open') {
      open('viewer', group !== 'moodboard');
    }
  }

  function stepPreview(offset) {
    setPreview((old) => old && { ...old, id: adjacentPreview(old, offset) });
  }

  function resetDesktop() {
    desktopResetDialog.current.close();
    cancelAnimationFrame(focusRequest.current);
    resetRecycleState();
    for (const animation of stage.current.getAnimations({ subtree: true })) animation.cancel();
    sound.stopAll();
    order.current = 13;
    duckClicks.current = 0;
    duckBlink.current = { canBlinkAt: performance.now() + oddities.duck.rearmMs, near: false };
    endDrag();
    wasDragged.current = null;
    setEntries(defaultWindows());
    setDesktopRevision((revision) => revision + 1);
    setActive('about');
    setPlaced({});
    setPreview(null);
    setArtScene('hands');
    setArtLarge(false);
    setUnlocked(false);
    setColor(defaultColor);
    setPixels(startingPixels);
    setMenu(null);
    setMessage('Default desktop layout restored.');
  }

  function openBinItem(id) {
    setBinItem(binEntries[id]);
    if (entries['bin-item']?.status === 'open') binAudio.emit('paper-bin', { rate: .92, level: .18 });
    open('bin-item');
  }

  function updateBin(type, id) {
    dispatchRecycle({ type, id });
    if (type === 'empty') binAudio.emit('bin-empty', { level: .32 });
    if (type === 'delete') binAudio.emit('paper-bin', { rate: .84, level: .35, key: 'discard-entry' });
    if (type === 'restore') binAudio.emit('chime', { rate: 1.16, level: .19 });
    if (binItem && (type === 'empty' ? recycle.bin.includes(binItem.id) : type === 'delete' && binItem.id === id)) {
      if (gesture.current?.id === 'bin-item') endDrag();
      setEntries(({ 'bin-item': removed, ...rest }) => rest);
      setBinItem(null);
    }
  }

  function resetRecycleState() {
    clearTimeout(unlockTimer.current);
    unlockTimer.current = null;
    stage.current.querySelector('[data-window-id="bin-item"] audio')?.pause();
    binAudio.stopAll();
    dispatchRecycle({ type: 'reset' });
    setDraggingItem(null);
    setBinDropReady(false);
    setItemMenu(null);
    if (isRecyclePlacement(gesture.current?.id)) endDrag();
    if (isRecyclePlacement(wasDragged.current)) wasDragged.current = null;
    setBinItem(null);
  }

  function resetBin() {
    resetRecycleState();
    setPlaced((all) => Object.fromEntries(Object.entries(all).filter(([id]) => !isRecyclePlacement(id))));
    setEntries(({ 'bin-item': removed, canvas: secretWork, ...rest }) => rest);
    setActive((id) => isRecyclePlacement(id) ? 'bin' : id);
    binAudio.emit('chime', { rate: .69, level: .28, cooldown: 0 });
  }

  function parkItem(id, target, node) {
    const frame = stage.current.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    const x = target.left + target.width / 2 - frame.left - box.width * (id === 'key' ? .87 : .5);
    const lift = id === 'skull' ? target.height * .73 : 0;
    const y = target.top + target.height / 2 - frame.top - box.height / 2 + lift;
    setPlaced((all) => ({ ...all, [`recovered:${id}`]: {
      x: clamp(x, 0, size.width - box.width) / size.width,
      y: clamp(y, 0, size.height - box.height) / size.height,
    } }));
  }

  function artworkDropTarget(id, x, y) {
    if ((id === 'key' && (recycle.unlocked || unlockTimer.current)) || (id === 'skull' && recycle.hatted)) return null;
    const targetId = dropTargets[id];
    if (!targetId) return null;
    const target = stage.current.querySelector(`[data-bin-target="${targetId}"]`);
    if (!target || !target.getClientRects().length) return null;
    const rect = target.getBoundingClientRect();
    const tolerance = targetId === 'key' ? 21 : 13;
    if (x < rect.left - tolerance || x > rect.right + tolerance || y < rect.top - tolerance || y > rect.bottom + tolerance) return null;
    const windowUnder = document.elementsFromPoint(x, y).map((entry) => entry.closest('[data-window-id]')).find(Boolean);
    if (targetId === 'pearl' ? windowUnder?.dataset.windowId !== 'touch' : windowUnder) return null;
    return rect;
  }

  function dropItem(id, node, x, y) {
    const rect = artworkDropTarget(id, x, y);
    if (!rect) return false;
    if (id === 'key') {
      parkItem(id, rect, node);
      binAudio.emit('key-meets-lock', { level: .39, cooldown: 0 });
      unlockTimer.current = setTimeout(() => {
        unlockTimer.current = null;
        dispatchRecycle({ type: 'unlock' });
        open('canvas');
      }, 630);
    } else if (id === 'pearl-001') {
      dispatchRecycle({ type: 'pearl-return', now: performance.now() });
      binAudio.emit('pearl', { rate: 1.28, level: .33 });
    } else if (id === 'eye-found') {
      dispatchRecycle({ type: 'eye-install' });
      binAudio.emit('glass', { rate: 1.28, level: .13 });
    } else if (id === 'skull') {
      parkItem(id, rect, node);
      dispatchRecycle({ type: 'hat-skull' });
      binAudio.emit('hat-celebrate', { level: .29 });
    }
    return true;
  }

  function isOverRecycleBin(x, y) {
    const shortcut = binShortcut.current;
    if (!shortcut) return false;
    return Array.from(shortcut.children).some((part) => {
      const rect = part.getBoundingClientRect();
      const margin = 9;
      if (x < rect.left - margin || x > rect.right + margin || y < rect.top - margin || y > rect.bottom + margin) return false;
      const hitX = clamp(x, rect.left + 2, rect.right - 2);
      const hitY = clamp(y, rect.top + 2, rect.bottom - 2);
      const topLayer = document.elementsFromPoint(hitX, hitY)
        .map((element) => element.closest('[data-shortcut], [data-window-id]')).find(Boolean);
      return topLayer === shortcut;
    });
  }

  function returnToBin(id) {
    if (!recycle.desktop.includes(id)) return;
    if (gesture.current?.id === `recovered:${id}`) endDrag();
    const item = binEntries[id];
    dispatchRecycle({ type: 'return-to-bin', id });
    setPlaced(({ [`recovered:${id}`]: removed, ...rest }) => rest);
    setItemMenu(null);
    setMessage(`${item.name} moved to Recycle Bin.`);
    binAudio.emit(item.dropSound, { level: .28, key: 'return-to-bin', cooldown: 85 });
  }

  function openRecovered(id) {
    if (id === 'key' && recycle.unlocked) open('canvas');
    else openBinItem(id);
  }

  function showItemMenu(id, trigger, x, y) {
    const frame = stage.current.getBoundingClientRect();
    setMenu(null);
    setItemMenu({
      id, trigger,
      left: clamp(x - frame.left, 6, Math.min(frame.width, window.innerWidth - frame.left) - 192),
      top: clamp(y - frame.top, Math.max(6, 6 - frame.top), Math.min(frame.height, window.innerHeight - frame.top) - 74),
    });
  }

  function pressRecovered(event, id) {
    if (event.detail && wasDragged.current === `recovered:${id}`) return;
    const node = event.currentTarget;
    const { x, y, width, height } = node.getBoundingClientRect();
    if (dropItem(id, node, x + width / 2, y + height / 2)) return;
    const item = binEntries[id];
    if (item.rate) {
      binAudio.emit('toy', { level: .29, rate: item.rate, cooldown: 155 });
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        node.animate([{ scale: '1' }, { scale: '1.07 .85' }, { scale: '1' }], { duration: 230 });
      }
    } else openRecovered(id);
  }

  function getPosition(id, info) {
    const archiveIndex = id === 'archive' && entries.archive.expanded;
    if (archiveArea && (archiveIndex || (id === 'viewer' && posterPreview))) {
      const width = Math.max(1, Math.min(archiveArea.right - archiveArea.left, archiveIndex ? 900 : 1140));
      const height = Math.max(1, Math.min(archiveArea.bottom - archiveArea.top, archiveIndex ? 500 : Infinity));
      const saved = placed[id];
      return {
        x: saved ? clamp(saved.x * size.width, archiveArea.left, archiveArea.right - width) : (archiveArea.left + archiveArea.right - width) / 2,
        y: saved ? clamp(saved.y * size.height, archiveArea.top, archiveArea.bottom - height) : (archiveArea.top + archiveArea.bottom - height) / 2,
        width, height,
      };
    }
    const enlarged = id === 'touch' && artLarge;
    const home = enlarged ? [.031, .018] : size.compact ? info.small : info.at;
    const width = Math.min(enlarged ? 1080 : info.wide, size.width - 20);
    const saved = placed[id];
    const x = clamp((saved?.x ?? home[0]) * size.width, 5, size.width - width - 8);
    const y = clamp((saved?.y ?? home[1]) * size.height, 5, size.height - 150);
    return { x, y, width, remaining: size.height - y - 42 };
  }

  function endDrag() {
    const current = gesture.current;
    if (!current) return;
    gesture.current = null;
    if (current.capture.hasPointerCapture(current.pointer)) {
      current.capture.releasePointerCapture(current.pointer);
    }
    if (current.itemId) {
      setDraggingItem(null);
      setBinDropReady(false);
    }
  }

  function dragHandlers(id, floatingWindow = false, itemId) {
    function stopIfCaptured(event) {
      const current = gesture.current;
      if (current?.capture === event.currentTarget && current.pointer === event.pointerId) endDrag();
    }

    return {
      onPointerDown(event) {
        if (event.button !== 0 || gesture.current) return;
        const frame = stage.current.getBoundingClientRect();
        const box = event.currentTarget.closest('[data-drag-box]').getBoundingClientRect();
        wasDragged.current = null;
        gesture.current = {
          id, itemId, capture: event.currentTarget, pointer: event.pointerId, clientX: event.clientX, clientY: event.clientY,
          x: box.left - frame.left, y: box.top - frame.top, width: box.width, height: box.height,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event) {
        const start = gesture.current;
        if (!start || start.id !== id || start.pointer !== event.pointerId) return;
        const dx = event.clientX - start.clientX;
        const dy = event.clientY - start.clientY;
        if (wasDragged.current !== id && Math.hypot(dx, dy) < 4) return;
        if (itemId && wasDragged.current !== id) setDraggingItem(itemId);
        if (itemId) {
          const { clientX, clientY } = event;
          setBinDropReady(isOverRecycleBin(clientX, clientY) && !artworkDropTarget(itemId, clientX, clientY));
        }
        wasDragged.current = id;
        const x = clamp(start.x + dx, floatingWindow ? 5 : 0, size.width - start.width - 8);
        const y = clamp(start.y + dy, floatingWindow ? 5 : 0, size.height - (floatingWindow ? 150 : start.height));
        setPlaced((all) => ({ ...all, [id]: { x: x / size.width, y: y / size.height } }));
      },
      onPointerUp(event) {
        if (gesture.current?.capture !== event.currentTarget || gesture.current.pointer !== event.pointerId) return;
        endDrag();
        if (!itemId || wasDragged.current !== id) return;
        const { clientX, clientY } = event;
        if (!dropItem(itemId, event.currentTarget, clientX, clientY) && isOverRecycleBin(clientX, clientY)) returnToBin(itemId);
      },
      onPointerCancel: stopIfCaptured,
      onLostPointerCapture: stopIfCaptured,
    };
  }

  function revealSecret(event) {
    if (event.detail && wasDragged.current === 'duck') return;
    duckClicks.current += 1;
    if (duckClicks.current < 3 && !unlocked) {
      setMessage(duckClicks.current === 1 ? 'Quack.' : 'Quack. Quack.');
      return;
    }
    setUnlocked(true);
    setMessage('Secret Folder unlocked.');
    open('secret');
  }

  function look(event) {
    if (event.pointerType !== 'mouse' || gesture.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--look-x', `${((event.clientX - box.left) / box.width - .5) * 13}px`);
    event.currentTarget.style.setProperty('--look-y', `${((event.clientY - box.top) / box.height - .5) * 9}px`);
    const toy = duck.current.getBoundingClientRect();
    const distance = oddities.duck.proximity;
    const near = event.clientX > toy.left - distance && event.clientX < toy.right + distance &&
      event.clientY > toy.top - distance && event.clientY < toy.bottom + distance;
    const now = performance.now();
    if (near && !duckBlink.current.near && now >= duckBlink.current.canBlinkAt) {
      duck.current.querySelector('.duck-eye')?.animate(
        [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.09)' }, { transform: 'scaleY(1)' }],
        { duration: 280, easing: 'ease-in-out' },
      );
      duckBlink.current.canBlinkAt = now + oddities.duck.cooldownMs;
    }
    duckBlink.current.near = near;
  }

  function stickerPosition(id) {
    const item = placed[id];
    return item ? { left: `${item.x * 100}%`, top: `${item.y * 100}%`, right: 'auto', bottom: 'auto' } : undefined;
  }

  const actions = {
    raise, pin, close: (id) => dismiss(id, 'closed'), minimize: (id) => dismiss(id, 'minimized'),
    stepPreview,
  };
  const panelProps = { open, openArt, preview, onPreview, stepPreview, pixels, setPixels, desktopColor: color,
    recycle, dispatchRecycle, binAudio, binItem, openBinItem, updateBin, resetBin,
    closeCertificate: () => { if (entries.certificate && entries.certificate.status !== 'closed') dismiss('certificate', 'closed'); },
    setDesktopColor: setColor, artScene, setArtScene, artLarge, artForeground: active === 'touch',
    toggleArtLarge: () => setArtLarge((value) => !value), sound, playSound: sound.play };

  return <main className="site-shell">
    <Masthead />
    <section key={desktopRevision} ref={stage} className="desktop" aria-label="QIULAB interactive desktop" style={{ '--desk': color }}
      onPointerMove={look} onPointerLeave={(event) => {
        event.currentTarget.style.setProperty('--look-x', '0px');
        event.currentTarget.style.setProperty('--look-y', '0px');
        duckBlink.current.near = false;
      }} onClick={() => setMenu(null)}>
      <div className="desk-corner desk-corner--tl" aria-hidden="true" /><div className="desk-corner desk-corner--br" aria-hidden="true" />
      <div className="collage-halo" data-drag-box style={stickerPosition('halo')} {...dragHandlers('halo')} title="Drag the paper circle" aria-hidden="true" />
      <div className="collage-tape" data-drag-box style={stickerPosition('tape')} {...dragHandlers('tape')} title="Drag the checkerboard tape" aria-hidden="true" />
      <Spark className="collage-spark collage-spark--top" /><Spark className="collage-spark collage-spark--bottom" />
      <div className="collage-portrait" data-drag-box style={stickerPosition('portrait')} {...dragHandlers('portrait')} title="Drag Vermeer’s paper cutout"><Portrait /></div>
      <div className="collage-wave" data-drag-box style={stickerPosition('wave')} {...dragHandlers('wave')} title="Drag the paper wave"><img draggable="false" src={wave} alt="Torn paper fragment of The Great Wave off Kanagawa" /></div>
      <button ref={duck} className="collage-duck" type="button" data-drag-box style={stickerPosition('duck')} {...dragHandlers('duck')} onClick={revealSecret} title="Quack?" aria-label="Rubber duck"><Duck /></button>
      <div className="portrait-credit"><a href="https://www.mauritshuis.nl/en/our-collection/artworks/670-girl-with-a-pearl-earring/" rel="noreferrer" target="_blank">VERMEER, C. 1665</a></div>
      <div className="desktop-lock" data-bin-target="key" aria-hidden="true"><i /></div>
      <div className="desktop-bust" data-bin-target="eye" aria-hidden="true">
        <img src={specimen('bust')} alt="" draggable="false" />
        {recycle.eyeInstalled && <span className="bust-eye"><ItemPicture item={binEntries['eye-found']} /></span>}
      </div>
      <div className="desktop-hat" data-bin-target="hat" aria-hidden="true">
        {!recycle.hatted && <img src={specimen('hat')} alt="" draggable="false" />}
      </div>
      {recycle.desktop.map((id, index) => {
        const item = binEntries[id];
        const dragId = `recovered:${id}`;
        const activeDrag = draggingItem === id;
        const equipped = id === 'skull' && recycle.hatted;
        return <button key={id} type="button" className={`restored-object${activeDrag ? ' restored-object--moving' : ''}${equipped ? ' restored-object--hatted' : ''}`}
          style={{ '--item-column': index % 6, '--item-row': Math.floor(index / 6), ...stickerPosition(dragId) }}
          data-drag-box data-recovered={id} aria-label={item.name} title={item.name}
          {...dragHandlers(dragId, false, id)} onClick={(event) => pressRecovered(event, id)}
          onContextMenu={(event) => {
            event.preventDefault();
            showItemMenu(id, event.currentTarget, event.clientX, event.clientY);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
              event.preventDefault();
              const rect = event.currentTarget.getBoundingClientRect();
              showItemMenu(id, event.currentTarget, rect.right, rect.top);
              return;
            }
            const offsets = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };
            const step = offsets[event.key];
            if (!step) return;
            event.preventDefault();
            const frame = stage.current.getBoundingClientRect();
            const box = event.currentTarget.getBoundingClientRect();
            setPlaced((all) => ({ ...all, [dragId]: {
              x: clamp(box.left - frame.left + step[0], 0, size.width - box.width) / size.width,
              y: clamp(box.top - frame.top + step[1], 0, size.height - box.height) / size.height,
            } }));
          }}>
          <ItemPicture item={item} />
          {equipped && <img className="skull-hat" src={specimen('hat')} alt="" draggable="false" />}
        </button>;
      })}
      <div className="shortcuts" aria-label="Desktop folders">
        {shortcuts.map((id) => <button key={id} type="button" className={`shortcut shortcut--${id}`}
          ref={id === 'bin' ? binShortcut : null} data-shortcut={id}
          data-drop-ready={id === 'bin' && binDropReady ? true : undefined} onClick={() => open(id)}>
          <Icon name={id} /><span>{windows[id].title}</span>
        </button>)}
      </div>
      {Object.entries(entries).map(([id, entry]) => entry.status !== 'closed' && (
        <DesktopWindow key={id} id={id} entry={entry} position={getPosition(id, windows[id])} actions={actions}
          drag={dragHandlers(id, true)} panelProps={panelProps} hidden={entry.status === 'minimized' || (size.compact && entry.compact)} />
      ))}
      {itemMenu && <div className="file-menu recovered-menu" ref={itemMenuElement} role="menu"
        aria-label={binEntries[itemMenu.id].name} style={{ left: itemMenu.left, top: itemMenu.top }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' || event.key === 'Tab') {
            event.preventDefault();
            itemMenu.trigger.focus({ preventScroll: true });
            setItemMenu(null);
          } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            const [first, last] = event.currentTarget.querySelectorAll('button');
            const next = event.key === 'Home' ? first : event.key === 'End' ? last : event.target === first ? last : first;
            next.focus();
          }
        }}>
        <button type="button" role="menuitem" onClick={() => openRecovered(itemMenu.id)}><Icon name="bin-item" />Open</button>
        <button type="button" role="menuitem" onClick={() => {
          returnToBin(itemMenu.id);
          binShortcut.current?.focus({ preventScroll: true });
        }}><Icon name="bin" />Move to Recycle Bin</button>
      </div>}
    </section>
    <nav ref={taskbar} className="taskbar" aria-label="Desktop taskbar">
      <div className="start">
        <button className="button button--yellow start-button" ref={menuButton} type="button" aria-expanded={menu === 'files'} aria-controls="file-menu" onClick={() => setMenu(menu === 'files' ? null : 'files')}>
          <span className="start-mark" aria-hidden="true">▦</span> Files
        </button>
        {menu === 'files' && <div id="file-menu" className="file-menu">
          {['about', ...shortcuts, ...(unlocked ? ['secret'] : []), ...(recycle.unlocked ? ['canvas'] : [])].map((id) => <button key={id} onClick={() => open(id)}><Icon name={id} />{windows[id].title}</button>)}
        </div>}
      </div>
      <div className="tasks" aria-label="Open windows">
        {Object.entries(entries).filter(([, entry]) => entry.status !== 'closed').map(([id, entry]) => {
          const minimized = entry.status === 'minimized' || (size.compact && entry.compact);
          return <button className={`task ${minimized ? 'task--minimized' : active === id ? 'task--active' : ''}`} key={id} data-task-id={id}
            onClick={() => open(id)} aria-label={`${minimized ? 'Restore' : 'Show'} ${windows[id].title}`} title={windows[id].title}>
            <Icon name={id} /><span>{windows[id].title}</span>{entry.pinned && <i className="control-pin" aria-hidden="true" />}
          </button>;
        })}
      </div>
      <div className="utilities-toggle">
        <button className="desk-tool" ref={utilityButton} type="button" aria-label="Useless Utilities" aria-expanded={menu === 'utilities'} aria-controls="utility-menu" onClick={() => setMenu(menu === 'utilities' ? null : 'utilities')}>
          <Icon name="tools" /><span>Utilities</span>
        </button>
        {menu === 'utilities' && <div className="file-menu utility-menu" id="utility-menu">
          <p className="panel-label">Useless Utilities</p>
          {utilityIds.map((id) => <button key={id} onClick={() => open(id)}><Icon name={id} />{windows[id].title}</button>)}
        </div>}
      </div>
      <button className="desk-tool sound-toggle" type="button" aria-label="Mute sound" aria-pressed={sound.muted}
        title={sound.muted ? 'Sound is off' : 'Sound is on'} onClick={sound.toggle}>
        <Icon name={sound.muted ? 'muted' : 'sound'} /><span>{sound.muted ? 'Sound off' : 'Sound on'}</span>
      </button>
      <button className="reset" onClick={() => desktopResetDialog.current.showModal()} type="button"><span aria-hidden="true">↻</span> Reset desktop</button>
    </nav>
    <dialog className="press-confirm" ref={desktopResetDialog} aria-labelledby="desktop-reset-title" aria-describedby="desktop-reset-note">
      <h2 id="desktop-reset-title">Reset desktop?</h2>
      <p id="desktop-reset-note">Restore the desktop, Recycle Bin, artworks and pixel canvas to their starting state?</p>
      <form method="dialog">
        <button className="button" autoFocus>Cancel</button>
        <button className="button button--yellow" type="button" onClick={resetDesktop}>Reset</button>
      </form>
    </dialog>
    <footer className="desktop-footer"><span>QIULAB / PERSONAL SPACE</span><span>CLICK A FOLDER · DRAG A TITLE BAR</span></footer>
    <div className="visually-hidden" role="status">{message}</div>
  </main>;
}

const icon = document.createElement('link');
icon.rel = 'icon';
icon.href = favicon;
document.head.append(icon);
createRoot(document.getElementById('root')).render(<App />);
