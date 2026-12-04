import { useEffect, useId, useRef } from 'react';
import { Hit, PaintStage, reducedMotion } from './PaintStage';
import cezanne from '../assets/touch-art/cezanne.jpg';

export function Skull() {
  const clip = useId();
  return <svg x="-39" y="-39" width="78" height="78" viewBox="144 101 150 156" aria-hidden="true">
    <defs><clipPath id={clip}><path d="M148 169c0-32 25-61 56-64 34-6 59 9 72 35 8 15 13 29 13 51 0 16-2 24-11 35-8 9-22 13-26 20-2 7-13 8-22 7-10 0-18-3-25-7l-19-11c-10-6-11-17-17-23-6-3-13-13-17-24z"/></clipPath></defs>
    <image href={cezanne} width="600" height="498" clipPath={`url(#${clip})`}/>
  </svg>;
}

export function Creation({ work, sound, recycle, dispatchRecycle }) {
  const frame = useRef(null);
  const sculpture = useRef(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function release() {
    if (frame.current || recycle.skullFound) return;
    const escape = recycle.launchCount > 0;
    dispatchRecycle({ type: 'launch' });
    const ground = work.height - 63;
    let x = 383;
    let y = 237;
    let horizontal = 203;
    let vertical = 0;
    let angle = -15;
    let impacts = 0;
    let grounded = false;
    let previous = performance.now();
    const draw = () => sculpture.current.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    function leavePrint() {
      sculpture.current.style.opacity = '0';
      frame.current = null;
      dispatchRecycle({ type: 'skull-escaped' });
      sound.emit('bone', { level: .22, rate: .74 });
    }
    sculpture.current.style.opacity = '1';
    if (reducedMotion()) {
      x = 635;
      y = ground;
      angle = 102;
      draw();
      sound.emit('bone', { level: .28 });
      if (escape) leavePrint();
      return;
    }
    draw();

    function tick(timestamp) {
      const dt = Math.min(.032, (timestamp - previous) / 1000);
      previous = timestamp;
      if (!grounded) {
        vertical += 2060 * dt;
        y += vertical * dt;
        if (y >= ground) {
          y = ground;
          sound.emit('bone', { level: Math.max(.045, .36 * .54 ** impacts), rate: .9 + impacts * .055, cooldown: 46 });
          impacts += 1;
          grounded = vertical < 205;
          vertical *= -.39;
          horizontal *= .73;
        }
      } else if (escape) {
        horizontal = Math.max(horizontal, 190);
        y = ground + Math.sin(x / 11) * 3.5;
      } else {
        horizontal *= Math.exp(-4.1 * dt);
      }
      x += horizontal * dt;
      angle += horizontal * dt * (grounded ? 1.7 : .78);
      draw();
      if (escape && x > 840) {
        leavePrint();
        return;
      }
      frame.current = grounded && horizontal < 3 ? null : requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }

  return <PaintStage work={work}>
    <Hit label="The fingertips" x={383} y={228} rx={29} onClick={release} disabled={recycle.skullFound}/>
    <g ref={sculpture} opacity="0" style={{ opacity: 0 }} pointerEvents="none"><Skull /></g>
  </PaintStage>;
}
