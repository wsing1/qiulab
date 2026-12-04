import { useEffect, useId, useRef, useState } from 'react';
import { Cutout, Hit, limit, PaintStage, reducedMotion, TexturePatch, useArtDrag, useArtTimers } from './PaintStage';
import { patches } from './texturePatches';

const jawShape = 'M333 306L346 313Q388 337 428 313L464 307 468 323Q456 339 436 350L431 360 414 374 392 373 377 359 354 354 333 352Z';
const glassShape = 'M499 264Q501 229 549 212Q610 201 644 248L658 282 651 312 690 335Q749 354 771 409L775 440Q761 482 730 488Q674 508 635 485L619 469 597 447 581 408 567 359 554 331 519 317 499 300Z';
const quillShape = 'M76 462L88 451 149 449 186 445 234 437 295 420 345 405 392 380 431 362Q459 330 468 329L502 328 531 322 536 337 526 351 504 371 472 392 427 402 376 409 316 429 249 444 157 456 107 466Z';
const start = { x: 0, y: 0 };

export function Memento({ work, sound }) {
  const [jaw, setJaw] = useState('');
  const [upright, setUpright] = useState(false);
  const [lit, setLit] = useState(false);
  const [quill, setQuill] = useState(start);
  const [ink, setInk] = useState([]);
  const glow = useId();
  const dragBase = useRef(start);
  const line = useRef(null);
  const lastInk = useRef(0);
  const jawBusy = useRef(false);
  const timers = useArtTimers();

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (jawBusy.current || reducedMotion() || Math.random() > .55) return;
      jawBusy.current = true;
      setJaw('idle');
      timers.after(740, () => { jawBusy.current = false; setJaw(''); });
    }, 17400);
    return () => window.clearInterval(interval);
  }, []);

  function yawn() {
    if (jawBusy.current) return;
    jawBusy.current = true;
    setJaw('yawn');
    sound.emit('bone', { level: .14, rate: 1.34 });
    timers.after(210, () => sound.emit('yawn', { level: .22 }));
    timers.after(1280, () => sound.emit('bone', { level: .09, rate: 1.62 }));
    timers.after(1540, () => { jawBusy.current = false; setJaw(''); });
  }

  const drag = useArtDrag({
    onStart() {
      dragBase.current = quill;
      line.current = null;
    },
    onMove(_, delta) {
      const next = { x: limit(dragBase.current.x + delta.x, -58, 263), y: limit(dragBase.current.y + delta.y, -294, 56) };
      setQuill(next);
      const tip = [81 + next.x, 459 + next.y];
      if (!line.current) {
        line.current = { id: performance.now(), points: [tip] };
        setInk((old) => [...old.slice(-5), line.current]);
      } else if (line.current.points.length < 120) {
        const latest = line.current.points.at(-1);
        if (Math.hypot(latest[0] - tip[0], latest[1] - tip[1]) < 2) return;
        line.current = { ...line.current, points: [...line.current.points, tip] };
        setInk((old) => old.map((trail) => trail.id === line.current.id ? line.current : trail));
      }
      if (performance.now() - lastInk.current > 145) {
        lastInk.current = performance.now();
        sound.emit('quill', { level: .20, rate: .93 + Math.random() * .19 });
      }
    },
    onEnd() {
      const id = line.current?.id;
      if (id) timers.after(3100, () => setInk((old) => old.filter((trail) => trail.id !== id)));
    },
    onTap() { sound.emit('quill', { level: .17 }); },
  });

  return <PaintStage work={work}>
    <defs>
      <radialGradient id={glow} cx=".30" cy=".31">
        <stop offset="0" stopColor="#ffc776" stopOpacity=".53"/>
        <stop offset=".48" stopColor="#f2924f" stopOpacity=".19"/>
        <stop offset="1" stopColor="#f49b57" stopOpacity="0"/>
      </radialGradient>
    </defs>
    {jaw && <>
      <TexturePatch {...patches['claesz-jaw']}/>
      <path className={`jaw-dark jaw-dark--${jaw}`} d="M347 325q39 15 85-6l11 13q-38 29-90 21z" fill="#211910"/>
      <Cutout shape={jawShape} className={`claesz-jaw claesz-jaw--${jaw}`}/>
    </>}
    {upright && <><TexturePatch {...patches['claesz-glass']}/><Cutout shape={glassShape} className="claesz-glass"/></>}
    {(quill.x || quill.y) !== 0 && <>
      <TexturePatch {...patches['claesz-quill']}/>
      <Cutout shape={quillShape} transform={`translate(${quill.x} ${quill.y})`}/>
    </>}
    {ink.map(({ id, points }) => <polyline key={id} className="quill-ink" points={points.map((pair) => pair.join(',')).join(' ')}
      fill="none" stroke="#2c211d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none"/>)}
    {lit && <g className="lamp-lit" pointerEvents="none">
      <ellipse cx="160" cy="208" rx="301" ry="195" fill={`url(#${glow})`}/>
      <g className="oil-flame">
        <path d="M74 180c-9-14 17-31 16-49 12 24 10 36-2 51Z" fill="#ffbc66" opacity=".76"/>
        <path d="M78 181c-3-9 8-15 10-30 7 14 0 27-5 32Z" fill="#ffebae"/>
      </g>
    </g>}
    <Hit label="Skull" x={460} y={212} rx={93} ry={105} onClick={yawn}/>
    <Hit label="Glass goblet" x={upright ? 653 : 681} y={upright ? 316 : 409} rx={66} ry={63} onClick={() => {
      setUpright(!upright);
      timers.after(upright ? 0 : 690, () => sound.emit('glass', { level: .32 }));
    }}/>
    <Hit label="Oil lamp" x={125} y={183} rx={54} ry={34} onClick={() => {
      if (lit) sound.stop('burning');
      else {
        sound.emit('strike', { level: .34 });
        sound.emit('flame', { level: .15, loop: true, key: 'burning' });
      }
      setLit(!lit);
    }}/>
    <Hit label="Writing quill" x={417 + quill.x} y={387 + quill.y} rx={113} ry={29}
      className="art-drag" {...drag} onClick={(event) => { if (!event.detail) sound.emit('quill', { level: .22 }); }}/>
  </PaintStage>;
}
