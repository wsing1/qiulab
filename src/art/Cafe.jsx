import { useState } from 'react';
import { Cutout, Hit, PaintStage, TexturePatch, useArtTimers } from './PaintStage';
import { patches } from './texturePatches';

const litWall = 'M123 216L151 181 191 197 215 227 254 254 319 283 441 318 423 501 391 508 398 571 389 609 182 622 138 653 114 680 119 595 123 487 118 391 135 324 135 287Z';
const glowOnPaving = 'M126 754Q166 705 207 674L243 627 376 628 442 616 479 668 519 741 521 798Q415 826 323 805L116 809Z';
const customer = 'M351 607l1-11 5-13 5-5 8 2 5 8-2 11 7 5-6 8-12 2z';
const groups = ['cafe-front', 'cafe-distant', 'cafe-other'];

export function Cafe({ work, sound }) {
  const [lit, setLit] = useState(true);
  const [guests, setGuests] = useState(0);
  const [head, setHead] = useState(false);
  const timers = useArtTimers();

  function switchLight() {
    sound.emit('wood', { level: .17, rate: 1.73, cooldown: 160 });
    if (lit) {
      sound.stop('terrace', .56);
    } else {
      const departed = Math.min(groups.length, guests + 1);
      setGuests(departed);
      if (departed < groups.length) {
        sound.emit('cafe', { key: 'terrace', loop: true, level: .29 - departed * .07 });
        timers.after(260, () => sound.emit('cup', { level: .19 }));
        timers.after(410, () => sound.emit('step', { level: .15 }));
      } else {
        sound.emit('cup', { level: .11, rate: .88 });
      }
    }
    setLit(!lit);
  }

  function turn() {
    if (head) return;
    setHead(true);
    sound.emit('chair', { level: .29 });
  }

  return <PaintStage work={work} className={`paint-stage cafe-stage${!lit ? ' cafe-stage--dark' : ''}`}>
    {groups.slice(0, guests).map((id) => <TexturePatch key={id} {...patches[id]} className="cafe-repair"/>)}
    {head && <Cutout shape={customer} className="cafe-customer"/>}
    <path d={litWall} className="cafe-unlit-wall" fill="#494649" pointerEvents="none"/>
    <path d={glowOnPaving} className="cafe-unlit-paving" fill="#62616a" pointerEvents="none"/>
    {!lit && <>
      <path d="M309 456l16 12-4 39-17-7z" fill="#745f3f" opacity=".5" pointerEvents="none"/>
      <path d="M200 560q74-23 179-37" fill="none" stroke="#3b4540" strokeWidth="2" opacity=".5" pointerEvents="none"/>
    </>}
    <Hit label="Terrace lantern" x={312} y={477} rx={38} ry={42} aria-pressed={lit} onClick={switchLight}/>
    {guests === groups.length && <Hit label="Seated customer" x={369} y={615} rx={23} ry={37} onClick={turn}/>}
  </PaintStage>;
}
