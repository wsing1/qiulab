import { useEffect, useId, useRef, useState } from 'react';
import { artPoint, Cutout, Hit, limit, PaintStage, reducedMotion, useArtDrag, useArtTimers } from './PaintStage';

const water = 'M0 456Q108 467 176 438T310 429q97 6 181 28t149 8 160-20V529q-100-6-217 4T408 540q-94-10-205-9T0 521Z';
const reeds = 'M32 483L22 278 50 337 59 271 68 388 88 303 83 404 116 250 117 286 109 411 155 242 146 304 121 446 142 420 115 477 73 494Z';
const stems = 'M448 237q37-64 41-105l21-18-4 44 27-4-22 50 29-9-21 32-21 30-31 32-29-5 20-38Z';
const blossoms = [
  { x: 326, y: 405, r: 9, tint: '#b96d55' },
  { x: 358, y: 397, r: 8, tint: '#97acc0' },
  { x: 592, y: 452, r: 7, tint: '#c1a399' },
];
const petalShape = ({ x, y, r }) => `M${x-r} ${y}q0 ${-r} ${r} ${-r}t${r} ${r} ${-r} ${r} ${-r} ${-r}Z`;

function Butterfly({ point, work, flower }) {
  const texture = useId();
  return <g transform={`translate(${point.x} ${point.y})`} pointerEvents="none" aria-hidden="true">
    <defs><pattern id={texture} patternUnits="userSpaceOnUse" x="-23" y="-20" width="46" height="38" viewBox={`${flower.x - 12} ${flower.y - 12} 24 24`}>
      <image href={work.image} width="800" height={work.height}/>
    </pattern></defs>
    <g className="butterfly-route" style={{ '--flight-x': `${785-point.x}px`, '--flight-y': `${95-point.y}px` }}>
      <g className="butterfly-wings">
        <path d="M0 3C-12-21-25-21-24-10c1 10 6 13 13 16-7 1-9 8-6 11 4 3 12-2 17-11 4 9 12 14 16 11 4-3 2-10-5-11 7-3 12-6 13-16 1-11-13-11-24 13Z"
          fill={flower.tint} stroke="#302b25" strokeWidth="1.3"/>
        <path d="M0 3C-12-21-25-21-24-10c1 10 6 13 13 16-7 1-9 8-6 11 4 3 12-2 17-11 4 9 12 14 16 11 4-3 2-10-5-11 7-3 12-6 13-16 1-11-13-11-24 13Z"
          fill={`url(#${texture})`} opacity=".51"/>
        <path d="M-17-9-7 1M17-9 7 1M-12 13-5 6m17 7L5 6M0-5v16m0-16-4-6m4 6 4-6" stroke="#352a24" strokeWidth="1" fill="none"/>
      </g>
    </g>
  </g>;
}

function Flower({ flower, work, sound, beginWater }) {
  const [point, setPoint] = useState(flower);
  const [transformed, setTransformed] = useState(false);
  const [moved, setMoved] = useState(false);
  const [floating, setFloating] = useState(false);
  const lastTap = useRef(-Infinity);
  const origin = useRef(flower);
  const timers = useArtTimers();

  function unfold() {
    if (transformed) return;
    beginWater();
    setTransformed(true);
    sound.emit('wings', { level: .32, rate: .88 + flower.r / 65 });
  }

  const drag = useArtDrag({
    onStart() {
      beginWater();
      origin.current = point;
      setFloating(false);
    },
    onMove(_, delta) {
      setMoved(true);
      setPoint({ x: limit(origin.current.x + delta.x, 20, 778), y: limit(origin.current.y + delta.y, 328, 518) });
    },
    onEnd() {
      setFloating(true);
      sound.emit('drop', { level: .14 });
      timers.after(4100, () => setFloating(false));
    },
    onTap() {
      const now = performance.now();
      if (now - lastTap.current < 390) unfold();
      lastTap.current = now;
    },
  });

  return <g>
    {(moved || transformed) && <Cutout shape={petalShape(flower)} sourceTransform="translate(21 -13)" className="flower-water-fill"/>}
    {transformed ? <Butterfly point={point} work={work} flower={flower}/> : <g className={floating ? 'floating-flower' : ''}>
      {moved && <Cutout shape={petalShape(flower)} transform={`translate(${point.x - flower.x} ${point.y - flower.y})`}/>}
      <Hit label="Floating flower" x={point.x} y={point.y} rx={15} className="art-drag" {...drag}
        onClick={(event) => { if (!event.detail) unfold(); }}/>
    </g>}
  </g>;
}

export function Ophelia({ work, sound }) {
  const [ripples, setRipples] = useState([]);
  const [blink, setBlink] = useState(false);
  const started = useRef(false);
  const timers = useArtTimers();

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (reducedMotion() || Math.random() > .72) return;
      setBlink(true);
      timers.after(225, () => setBlink(false));
    }, 18900);
    return () => window.clearInterval(interval);
  }, []);

  function beginWater() {
    if (started.current) return;
    started.current = true;
    sound.emit('water', { loop: true, key: 'stream', level: .19 });
    timers.after(980, () => sound.emit('birds', { level: .20 }));
  }

  function spread(event) {
    beginWater();
    const point = event.detail ? artPoint(event) : { x: 424, y: 484 };
    sound.emit('drop', { level: .29, rate: .85 + point.x / 2500 });
    const id = performance.now();
    setRipples((old) => [...old.slice(-4), { id, x: point.x, y: point.y }]);
    timers.after(1600, () => setRipples((old) => old.filter((ripple) => ripple.id !== id)));
  }

  return <PaintStage work={work} className="paint-stage ophelia-stage">
    <Cutout shape={water} className="ophelia-flow"/>
    <Cutout shape={reeds} className="ophelia-reeds"/>
    <Cutout shape={stems} className="ophelia-stems"/>
    <Hit label="Open water" x={472} y={476} rx={323} ry={63} onClick={spread}/>
    <Hit label="Downstream" x={671} y={465} rx={128} ry={69} onClick={spread}/>
    <Hit label="Reeds at the bank" x={83} y={380} rx={55} ry={116} onClick={() => {
      beginWater();
      sound.emit('fabric', { rate: 1.64, level: .22 });
    }}/>
    {ripples.map(({ id, x, y }) => <g key={id} transform={`translate(${x} ${y})`} pointerEvents="none" aria-hidden="true">
      <ellipse className="ophelia-ripple" rx="116" ry="32" fill="none" stroke="#dfd5ad" strokeWidth="2"/>
      <ellipse className="ophelia-ripple ophelia-ripple--inner" rx="89" ry="23" fill="none" stroke="#8eab99" strokeWidth="1.5"/>
    </g>)}
    {blossoms.map((flower) => <Flower key={flower.x} flower={flower} work={work} sound={sound} beginWater={beginWater}/>)}
    {blink && <Cutout shape="M195 322Q203 314 215 318l1 6q-13 4-20 1Z" sourceTransform="translate(0 -3)"/>}
  </PaintStage>;
}
