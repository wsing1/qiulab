import { useId, useRef, useState } from 'react';
import { Duck } from '../Graphics';
import { Cutout, Hit, limit, PaintStage, reducedMotion, TexturePatch, useArtDrag, useArtTimers } from './PaintStage';
import { patches } from './texturePatches';

const hand = 'M184 405Q186 388 190 380 189 362 194 345L201 334 208 327Q213 322 214 326L211 336 205 348 206 353 212 351 211 361 206 370 204 381 199 403 197 410Z';
const tail = 'M309 959Q305 944 303 931 299 919 305 907 312 903 319 907L325 922 325 941 337 958Z';
const still = { x: 0, y: 0, angle: 0 };

export function Mirror({ work, sound }) {
  const [mirrorOpen, setMirrorOpen] = useState(false);
  const [opens, setOpens] = useState(0);
  const [pose, setPose] = useState(still);
  const [reflection, setReflection] = useState(0);
  const [wagging, setWagging] = useState(false);
  const finalPose = useRef(still);
  const start = useRef(still);
  const mirrorDelay = useRef(null);
  const clip = useId();
  const reflectedHand = useId();
  const timers = useArtTimers();

  const drag = useArtDrag({
    onStart() { start.current = pose; finalPose.current = pose; },
    onMove(_, delta) {
      const x = limit(start.current.x + delta.x, -27, 26);
      const y = limit(start.current.y + delta.y, -20, 10);
      const next = { x, y, angle: x * .55 };
      finalPose.current = next;
      setPose(next);
      sound.emit('fabric', { cooldown: 370, level: .16 });
    },
    onEnd() {
      timers.cancel(mirrorDelay.current);
      const nextAngle = finalPose.current.angle;
      mirrorDelay.current = timers.after(2350, () => setReflection(nextAngle));
    },
    onCancel() { setPose(start.current); },
  });

  function nudgeHand() {
    const next = pose.x ? still : { x: 16, y: -10, angle: 9 };
    setPose(next);
    sound.emit('fabric', { level: .18 });
    timers.cancel(mirrorDelay.current);
    mirrorDelay.current = timers.after(2350, () => setReflection(next.angle));
  }

  function toggleMirror() {
    if (!mirrorOpen) {
      sound.emit('glass', { level: .23, rate: 1.27 });
      setOpens((count) => count + 1);
    }
    setMirrorOpen(!mirrorOpen);
  }

  function wag() {
    if (wagging) return;
    sound.emit('dog', { level: .2 });
    if (reducedMotion()) return;
    setWagging(true);
    timers.after(1370, () => setWagging(false));
  }

  const mirrorMotion = reflection / 3;
  return <div className="mirror-frame">
    <PaintStage work={work}>
      {(pose.x || pose.y) !== 0 && <>
        <TexturePatch {...patches['arnolfini-hand']}/>
        <Cutout shape={hand} transform={`translate(${pose.x} ${pose.y}) rotate(${pose.angle} 193 402)`}/>
      </>}
      {wagging && <><TexturePatch {...patches['arnolfini-tail']}/><Cutout shape={tail} className="arnolfini-tail"/></>}
      <Hit label="Convex mirror" x={401} y={330} rx={58} ry={63} aria-expanded={mirrorOpen} onClick={toggleMirror}/>
      <Hit label="Raised hand" x={200 + pose.x} y={368 + pose.y} rx={26} ry={53} className="art-drag" {...drag}
        onClick={(event) => { if (!event.detail) nudgeHand(); }}/>
      <Hit label="Small dog" x={382} y={995} rx={88} ry={69} onClick={wag}/>
    </PaintStage>
    {mirrorOpen && <div className="mirror-loupe">
      <svg viewBox="341 269 120 127" className="mirror-detail" role="img" aria-label="Convex mirror detail">
        <defs>
          <clipPath id={clip}><path d="M401 292c22-1 42 17 43 39 1 24-17 40-42 41-23 0-42-18-43-39 0-22 18-40 42-41Z"/></clipPath>
          <clipPath id={reflectedHand}><path d="M399 327q9-1 12 3l-2 11-7 5-5-7z"/></clipPath>
        </defs>
        <image href={work.image} width="800" height={work.height}/>
        <g clipPath={`url(#${clip})`}>
          {!!reflection && <g clipPath={`url(#${reflectedHand})`}>
            <image className="mirror-reflection" style={{ '--reflection-rotation': `${reflection * 2}deg`, '--reflection-x': `${mirrorMotion}px` }}
              href={work.image} width="800" height={work.height}/>
          </g>}
          {opens === 2 && <svg x="401" y="337" width="17" height="14" viewBox="0 0 133 108" aria-hidden="true"><Duck /></svg>}
        </g>
      </svg>
      <button type="button" className="mirror-dismiss" aria-label="Close mirror detail" onClick={toggleMirror}>×</button>
    </div>}
  </div>;
}
