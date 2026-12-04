import { useId, useState } from 'react';
import { artPoint, Cutout, Hit, limit, PaintStage, reducedMotion, TexturePatch, useArtTimers } from './PaintStage';
import { patches } from './texturePatches';

const figure = 'M404 40Q434 30 453 41L470 55 493 74 514 95 504 108 486 111 487 141 493 175 494 221 483 252 465 281 451 301 426 321 415 350 403 377 417 420 410 448 387 449 377 431 365 426 336 431 329 419 348 396 352 369 358 350 369 314 369 268 364 234 361 189 364 158 368 125 386 106 399 91 391 72 394 53Z';
const hair = 'M438 49L455 43Q463 54 483 63L489 70Q470 70 464 74L492 88 513 96 503 107 478 101 465 95 464 103 479 115 488 142 494 177 494 219 484 249 466 275 458 303 449 290 446 265 461 240 470 222 473 195 468 171 464 154 458 138 448 119 449 108 440 92 444 76Z';
const cloak = 'M497 56L545 65 575 78 601 97 615 125 609 159 584 165 561 169 545 188 531 183 516 167 512 140 526 126 525 112 513 104Z';
const shell = 'M193 373Q202 345 229 329Q259 313 285 311Q330 308 366 317Q408 310 448 322Q479 337 503 360Q524 378 533 408L527 427Q481 441 434 440L392 446 361 445Q322 439 279 439Q232 434 212 417Q199 404 193 373Z';

export function Venus({ work, sound }) {
  const [wind, setWind] = useState(false);
  const [phase, setPhase] = useState('open');
  const floor = useId();
  const pearl = useId();
  const shine = useId();
  const timers = useArtTimers();

  function move(event) {
    if (event.pointerType !== 'mouse' || reducedMotion()) return;
    const point = artPoint(event);
    event.currentTarget.style.setProperty('--breeze-x', `${limit((point.x - 444) / 72, -4, 4)}px`);
    event.currentTarget.style.setProperty('--breeze-y', `${limit((point.y - 182) / 136, -2, 2)}px`);
  }

  function windGod() {
    if (wind) {
      sound.stop('zephyr', .47);
      sound.stop('shore', .47);
    } else {
      sound.emit('wind', { key: 'zephyr', loop: true, level: .33 });
      sound.emit('wave', { key: 'shore', loop: true, level: .13 });
      sound.emit('fabric', { level: .26 });
    }
    setWind(!wind);
  }

  function openOrClose() {
    if (phase === 'open') {
      setPhase('closing');
      timers.after(830, () => {
        sound.emit('shell', { level: .30 });
        setPhase('closed');
      });
    } else if (phase === 'closed') {
      setPhase('pearl');
      timers.after(730, () => sound.emit('chime', { level: .34, rate: 1.26 }));
      timers.after(3600, () => {
        setPhase('returning');
        sound.emit('wave', { level: .17 });
      });
      timers.after(4610, () => setPhase('open'));
    }
  }

  return <PaintStage work={work} className={wind ? 'paint-stage venus-stage venus-stage--wind' : 'paint-stage venus-stage'}
    onPointerMove={move} onPointerLeave={(event) => {
      event.currentTarget.style.setProperty('--breeze-x', '0px');
      event.currentTarget.style.setProperty('--breeze-y', '0px');
    }}>
    <defs>
      <clipPath id={floor}><path d="M0 0h800v422H0z"/></clipPath>
      <radialGradient id={pearl} cx=".36" cy=".27" r=".68"><stop stopColor="#fffbe6"/><stop offset=".51" stopColor="#e8d8bf"/><stop offset=".87" stopColor="#a6998a"/><stop offset="1" stopColor="#8e8177"/></radialGradient>
      <radialGradient id={shine}><stop stopColor="#f4d7a2" stopOpacity=".43"/><stop offset="1" stopColor="#f4d7a2" stopOpacity="0"/></radialGradient>
    </defs>
    {phase !== 'open' && <TexturePatch {...patches['venus-sea']}/>}
    {phase === 'open' && <Cutout shape={hair} className="venus-hair"/>}
    {(phase === 'closing' || phase === 'returning') && <g clipPath={`url(#${floor})`}>
      <Cutout shape={figure} className={`venus-figure venus-figure--${phase}`}/>
    </g>}
    {wind && <Cutout shape={cloak} className="venus-cloak"/>}
    {phase === 'pearl' && <g className="shell-pearl" pointerEvents="none" aria-hidden="true">
      <ellipse cx="365" cy="388" rx="95" ry="64" fill={`url(#${shine})`}/>
      <ellipse cx="368" cy="389" rx="35" ry="32" fill={`url(#${pearl})`} stroke="#d7c1a3" strokeWidth="1.2"/>
      <path d="M349 375q5-10 12-10" fill="none" stroke="#fff8e6" strokeWidth="3.5" strokeLinecap="round"/>
    </g>}
    {phase !== 'open' && phase !== 'returning' && <Cutout shape={shell} className={`venus-shell venus-shell--${phase}`}>
      <TexturePatch {...patches['venus-sea']}/>
    </Cutout>}
    <Hit label="Zephyrus" x={217} y={140} rx={102} ry={100} aria-pressed={wind} onClick={windGod}/>
    <Hit label="Scallop shell" x={353} y={385} rx={156} ry={49} onClick={openOrClose}/>
  </PaintStage>;
}
