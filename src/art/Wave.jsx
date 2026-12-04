import { useEffect, useId, useRef, useState } from 'react';
import { Duck } from '../Graphics';
import { Cutout, Hit, limit, PaintStage, reducedMotion, useArtDrag, useArtTimers } from './PaintStage';

const foam = 'M174 161Q177 117 241 88 282 59 315 60 349 65 369 94L406 122 434 132 474 166 461 205 418 233 367 220 339 193 301 212 273 239 220 225 183 201Z';
const standingWater = 'M252 523C278 546 289 585 330 596c25 10 63 5 96 8 68 6 120 18 185 5 40-9 68-14 71-30-26-9-70-16-129-11-60 5-92-14-124-19-44-7-104-14-122-30Z';

export function Wave({ work, sound, recycle, dispatchRecycle }) {
  const [foamMoves, setFoamMoves] = useState(false);
  const [water, setWater] = useState(false);
  const [duck, setDuck] = useState(null);
  const [manual, setManual] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [squeezed, setSqueezed] = useState(false);
  const puddle = useId();
  const timers = useArtTimers();
  const dragOrigin = useRef(null);
  const squeaks = useRef(0);

  useEffect(() => {
    if (!water || manual || hovering || reducedMotion()) return;
    let frame;
    let previous = performance.now();
    function drift(time) {
      const dt = limit((time - previous) / 1000, 0, .05);
      previous = time;
      setDuck((old) => old && ({
        x: Math.min(582, old.x + dt * 34),
        y: Math.min(580, old.y + dt * (15 + Math.sin(time / 470) * 7)),
      }));
      frame = requestAnimationFrame(drift);
    }
    frame = requestAnimationFrame(drift);
    return () => cancelAnimationFrame(frame);
  }, [water, manual, hovering]);

  function spill() {
    if (water) return;
    setWater(true);
    setManual(false);
    setHovering(false);
    setDuck(recycle.waveDuckFound ? null : { x: 305, y: 532 });
    sound.emit('wave', { level: .36 });
    timers.after(320, () => sound.emit('water', { key: 'spill', loop: true, level: .22 }));
    for (const delay of [460, 1160, 1850]) timers.after(delay, () => sound.emit('drop', { level: .18, rate: 1.09 - delay / 8000 }));
    timers.after(7350, () => sound.stop('spill', .65));
    timers.after(8200, () => setWater(false));
  }

  function squeak() {
    setSqueezed(true);
    sound.emit('toy', { level: .37, cooldown: 180 });
    timers.after(260, () => setSqueezed(false));
    squeaks.current += 1;
    if (squeaks.current === 2 && !recycle.waveDuckFound) {
      dispatchRecycle({ type: 'duck-found' });
      setManual(true);
      timers.after(285, () => {
        setDuck(null);
        sound.emit('drop', { rate: 1.37, level: .18 });
      });
    }
  }

  const drag = useArtDrag({
    onStart() { dragOrigin.current = duck; setManual(true); },
    onMove(_, delta) {
      setDuck({ x: limit(dragOrigin.current.x + delta.x, 38, 762), y: limit(dragOrigin.current.y + delta.y, 34, 606) });
    },
    onTap: squeak,
  });

  return <div className={`wave-frame${water || duck?.y > 500 ? ' wave-frame--wet' : ''}`}>
    <PaintStage work={work}>
      <Cutout shape={foam} className={foamMoves ? 'wave-foam wave-foam--moving' : 'wave-foam'}/>
      <Hit label="Breaking crest" x={302} y={158} rx={118} ry={101} onPointerEnter={() => setFoamMoves(true)}
        onPointerLeave={() => setFoamMoves(false)} onClick={spill}/>
    </PaintStage>
    {(water || duck) && <svg className="wave-overflow" viewBox="0 0 800 637" aria-label="The lower edge of the print">
      <defs><clipPath id={puddle}><path d={standingWater}/></clipPath></defs>
      {water && <g className="water-spill" aria-hidden="true">
        <path d={standingWater} fill="#477e8d" stroke="#102f42" strokeWidth="2.8" opacity=".93"/>
        <g clipPath={`url(#${puddle})`}>
          <image href={work.image} x="-139" y="449" width="1020" height="172" opacity=".67" preserveAspectRatio="none"/>
          <path className="water-traces" d="M271 545q38-4 78 18t94 9 122 11 91 4M288 572q55-9 86 15t109 4 99 8M373 605q94-18 145-3t116-10" fill="none" stroke="#f3e7b9" strokeWidth="4" strokeLinecap="round" strokeDasharray="40 12 24 17"/>
        </g>
      </g>}
      {duck && <>
        <g transform={`translate(${duck.x - 38} ${duck.y - 30})`} pointerEvents="none" aria-hidden="true">
          <svg className={squeezed ? 'gallery-duck gallery-duck--squeezed' : 'gallery-duck'} width="76" height="62" viewBox="0 0 133 108"><Duck /></svg>
        </g>
        <Hit label="Rubber toy" x={duck.x} y={duck.y} rx={35} ry={27} className="art-drag" {...drag}
          onPointerEnter={() => setHovering(true)} onPointerLeave={() => setHovering(false)}
          onClick={(event) => { if (!event.detail) squeak(); }}/>
      </>}
    </svg>}
  </div>;
}
