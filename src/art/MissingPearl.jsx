import { useEffect, useId, useRef, useState } from 'react';
import { artPoint, Cutout, Hit, limit, PaintStage, reducedMotion, useArtDrag, useArtTimers } from './PaintStage';

const home = { x: 500, y: 520 };
const tray = { x: 205, y: 826 };
const eyes = 'M257 357Q271 342 290 355Q286 368 267 366Z M346 370Q370 355 388 375Q377 389 358 381Z';
const strand = [[505, 522, 9], [510, 540, 11], [514, 565, 14], [519, 591, 13], [511, 615, 10], [500, 635, 8]];

export function MissingPearl({ work, sound, recycle, dispatchRecycle }) {
  const [position, setPosition] = useState(null);
  const [falling, setFalling] = useState(false);
  const [strandVisible, setStrandVisible] = useState(false);
  const art = useRef(null);
  const origin = useRef(null);
  const mask = useId();
  const glow = useId();
  const timers = useArtTimers();
  const bead = useId();
  const { pearlMissing, pearlTakes, pearlReturnAt } = recycle;

  useEffect(() => {
    const remaining = pearlReturnAt === null ? 0 : 2900 - (performance.now() - pearlReturnAt);
    if (remaining <= 0) return;
    setStrandVisible(true);
    const timer = setTimeout(() => setStrandVisible(false), remaining);
    return () => clearTimeout(timer);
  }, [pearlReturnAt]);

  function returnPearl() {
    timers.clear();
    setFalling(false);
    setPosition(null);
    sound.emit('chime', { rate: 1.48, level: .20 });
  }

  function dropPearl() {
    setPosition(tray);
    if (reducedMotion()) {
      sound.emit('pearl', { level: .32 });
      return;
    }
    setFalling(true);
    timers.after(510, () => {
      setFalling(false);
      sound.emit('pearl', { level: .32 });
    });
  }

  function togglePearl() {
    if (pearlMissing) return;
    if (position) returnPearl();
    else if (takeFromEar()) dropPearl();
  }

  function takeFromEar() {
    dispatchRecycle({ type: 'pearl-take' });
    if (pearlTakes !== 1) return true;
    sound.emit('pearl', { rate: 1.7, level: .17 });
    return false;
  }

  const drag = useArtDrag({
    onStart() { origin.current = { position, lifted: !!position, canMove: true }; },
    onMove(point) {
      if (!origin.current.lifted) {
        origin.current.lifted = true;
        origin.current.canMove = takeFromEar();
      }
      if (!origin.current.canMove) return;
      setPosition({ x: limit(point.x, 23, 777), y: limit(point.y, 23, work.height - 23) });
    },
    onEnd(point) {
      if (!origin.current.canMove) return;
      if (Math.hypot(point.x - home.x, point.y - home.y) < 47) returnPearl();
      else sound.emit('pearl', { level: .28 });
    },
    onTap: togglePearl,
    onCancel() { setPosition(origin.current.position); },
  });
  const spot = position ?? home;

  function look(event) {
    if (event.pointerType !== 'mouse' || reducedMotion()) return;
    const point = artPoint(event);
    art.current.style.setProperty('--iris-x', `${limit((point.x - 322) / 61, -6, 6)}px`);
    art.current.style.setProperty('--iris-y', `${limit((point.y - 363) / 92, -3.3, 3.3)}px`);
  }

  return <PaintStage work={work} frameRef={art} onPointerMove={look} onPointerLeave={() => {
    art.current.style.setProperty('--iris-x', '0px');
    art.current.style.setProperty('--iris-y', '0px');
  }}>
    <defs>
      <radialGradient id={glow}><stop offset=".62" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id={mask}><ellipse cx="500" cy="520" rx="27" ry="29" fill={`url(#${glow})`}/></mask>
      <radialGradient id={bead} cx=".36" cy=".29" r=".76"><stop stopColor="#fff5dc"/><stop offset=".45" stopColor="#d4bc9e"/><stop offset="1" stopColor="#715943"/></radialGradient>
    </defs>
    {(position || pearlMissing || strandVisible) && <image href={work.image} x="-36" width="800" height={work.height} mask={`url(#${mask})`} aria-hidden="true"/>}
    <Cutout shape={eyes} sourceTransform={undefined} className="pearl-eyes"/>
    {position && <g className={falling ? 'pearl-in-flight' : ''}>
      <Cutout shape="M498 501c7-6 16 1 16 11 1 13-7 27-17 27-13 0-17-11-13-21 4-8 7-14 14-17Z"
        transform={`translate(${spot.x - home.x} ${spot.y - home.y})`} className="loose-pearl"/>
    </g>}
    {strandVisible && <g pointerEvents="none" aria-hidden="true">
      <path className="pearl-return-blink" d={eyes} fill="#70503d" />
      <g className="pearl-return-strand">
        <path d="M504 507Q530 579 502 635" fill="none" stroke="#7b6044" strokeWidth="2"/>
        {strand.map(([x, y, radius]) => <ellipse key={y} cx={x} cy={y} rx={radius * .83} ry={radius} fill={`url(#${bead})`}/>)}
      </g>
    </g>}
    {pearlMissing ? <ellipse data-bin-target="pearl" cx={home.x} cy={home.y} rx={34} ry={36} fill="none" pointerEvents="none"/>
      : <Hit label={position ? 'Loose pearl' : 'Pearl earring'} x={spot.x} y={spot.y} rx={30} className="art-drag"
        disabled={falling || strandVisible} {...drag} onClick={(event) => { if (!event.detail) togglePearl(); }}/>}
  </PaintStage>;
}
