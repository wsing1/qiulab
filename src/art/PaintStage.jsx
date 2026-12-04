import { createContext, useContext, useEffect, useId, useRef } from 'react';

const sourceContext = createContext(null);
export const limit = (value, min, max) => Math.min(max, Math.max(min, value));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function artPoint(event) {
  const svg = event.currentTarget.ownerSVGElement ?? event.currentTarget;
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}

export function PaintStage({ work, children, frameRef, ...events }) {
  const source = useId();
  return <svg className="paint-stage" ref={frameRef} viewBox={`0 0 800 ${work.height}`}
    aria-label={work.original} {...events}>
    <defs><image id={source} href={work.image} width="800" height={work.height} preserveAspectRatio="none"/></defs>
    <use href={`#${source}`} />
    <sourceContext.Provider value={source}>{children}</sourceContext.Provider>
  </svg>;
}

export function Cutout({ shape, sourceTransform, transform, children, ...props }) {
  const source = useContext(sourceContext);
  const clip = useId();
  return <g transform={transform} {...props} aria-hidden="true" pointerEvents="none">
    <defs><clipPath id={clip}><path d={shape} /></clipPath></defs>
    <g clipPath={`url(#${clip})`}><use href={`#${source}`} transform={sourceTransform}/>{children}</g>
  </g>;
}

export function TexturePatch({ image, box: [x, y, width, height], ...props }) {
  return <image href={image} x={x} y={y} width={width} height={height} preserveAspectRatio="none" pointerEvents="none" aria-hidden="true" {...props}/>;
}

export function Hit({ label, x, y, rx = 24, ry = rx, onClick, className = '', disabled = false, ...props }) {
  return <g role="button" aria-label={label} aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : 0}
    className={`art-hit ${className}`} onClick={disabled ? undefined : onClick}
    onKeyDown={(event) => {
      if (disabled || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      onClick?.(event);
    }} {...props}>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} />
  </g>;
}

export function useArtTimers() {
  const timers = useRef(new Set());
  function clear() {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current.clear();
  }
  useEffect(() => clear, []);
  return {
    clear,
    cancel(timer) {
      window.clearTimeout(timer);
      timers.current.delete(timer);
    },
    after(ms, callback) {
      const timer = window.setTimeout(() => {
        timers.current.delete(timer);
        callback();
      }, ms);
      timers.current.add(timer);
    },
  };
}

export function useArtDrag({ onStart, onMove, onEnd, onTap, onCancel }) {
  const gesture = useRef(null);
  return {
    onPointerDown(event) {
      if (event.button !== 0 || gesture.current) return;
      const point = artPoint(event);
      gesture.current = { id: event.pointerId, point, clientX: event.clientX, clientY: event.clientY, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
      onStart?.(point);
    },
    onPointerMove(event) {
      const current = gesture.current;
      if (!current || current.id !== event.pointerId) return;
      if (!current.moved && Math.hypot(event.clientX - current.clientX, event.clientY - current.clientY) < 4) return;
      current.moved = true;
      const point = artPoint(event);
      onMove(point, { x: point.x - current.point.x, y: point.y - current.point.y });
    },
    onPointerUp(event) {
      const current = gesture.current;
      if (!current || current.id !== event.pointerId) return;
      gesture.current = null;
      if (current.moved) onEnd?.(artPoint(event));
      else onTap?.();
    },
    onLostPointerCapture(event) {
      if (gesture.current?.id !== event.pointerId) return;
      gesture.current = null;
      onCancel?.();
    },
  };
}
