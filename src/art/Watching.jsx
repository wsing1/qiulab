import { useId, useState } from 'react';
import { artPoint, Hit, limit, PaintStage, reducedMotion } from './PaintStage';
import { stars } from '../data/touchArt';
import eye from '../assets/touch-art/works/eye.webp';

// The aperture preserves the photographed eyelids and lashes. The exposed surface
// of the same photograph moves within a second aperture below them.
function PhotoEye({ size, x, y, tilt, reversed, fleeing }) {
  const outer = useId();
  const iris = useId();
  return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size / 100})`} pointerEvents="none" aria-hidden="true">
    <g transform={reversed ? 'scale(-1 1)' : undefined} data-photo-eye="" data-x={x} data-y={y} data-direction={reversed ? -1 : 1}>
      <defs>
        <clipPath id={outer}><path d="M-50 5C-39-13-17-24 0-23c24-1 42 9 50 22-10 18-29 27-50 26C-23 25-42 17-50 5Z"/></clipPath>
        <clipPath id={iris}><path d="M-38 4C-23-13-10-15 4-15c14 0 27 6 35 15C29 11 14 15 2 16c-12 1-29-4-40-12Z"/></clipPath>
      </defs>
      <g className={fleeing ? 'fleeing-eye' : undefined} clipPath={`url(#${outer})`}>
        <image href={eye} x="-54" y="-29" width="108" height="58" preserveAspectRatio="none"/>
        <g clipPath={`url(#${iris})`}><image className="photo-pupil" href={eye} x="-54" y="-29" width="108" height="58" preserveAspectRatio="none"/></g>
      </g>
    </g>
  </g>;
}

function moveEyes(event) {
  if (event.pointerType !== 'mouse' || reducedMotion()) return;
  const point = artPoint(event);
  for (const eye of event.currentTarget.querySelectorAll('[data-photo-eye]')) {
    const { x, y, direction } = eye.dataset;
    eye.style.setProperty('--iris-x', `${limit((point.x - x) / 22, -10, 10) * direction}px`);
    eye.style.setProperty('--iris-y', `${limit((point.y - y) / 32, -4, 4)}px`);
  }
}

export function Watching({ work, sound, recycle, dispatchRecycle }) {
  const [open, setOpen] = useState({});
  return <PaintStage work={work} onPointerMove={moveEyes}>
    {stars.map(({ x, y, size, tilt, rate }, index) => {
      const fleeing = recycle.missingStar === index;
      return <g key={x}>
        {open[index] && <PhotoEye x={x} y={y} size={size} tilt={tilt} reversed={index % 2 === 1} fleeing={fleeing}/>}
        <Hit label={`Star ${index + 1}`} x={x} y={y} rx={size * .54} ry={size * .42}
          aria-pressed={!!open[index] && !fleeing} disabled={fleeing} onClick={() => {
            if (!open[index]) {
              sound.emit('chime', { rate, level: .23, key: `star-${index}` });
              if (recycle.missingStar === null && Object.values(open).filter(Boolean).length >= 3) {
                dispatchRecycle({ type: 'star-lost', index });
                sound.emit('chime', { rate: .69, level: .13, key: 'eye-lost' });
              }
            }
            setOpen((all) => ({ ...all, [index]: !all[index] }));
          }}/>
      </g>;
    })}
  </PaintStage>;
}
