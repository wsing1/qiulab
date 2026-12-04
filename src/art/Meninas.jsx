import { useState } from 'react';
import { artPoint, Cutout, Hit, limit, PaintStage, reducedMotion, TexturePatch, useArtTimers } from './PaintStage';
import { patches } from './texturePatches';

const figures = [
  [390, 616, 12, 6], [294, 607, 8, 5], [504, 535, 11, 7],
  [197, 479, 12, 6], [565, 507, 8, 5], [625, 495, 8, 6],
  [471, 493, 6, 5], [671, 588, 13, 7], [753, 640, 9, 6],
  [321, 524, 4, 4], [347, 519, 4, 4],
];
const dog = 'M546 806 547 790 560 777Q583 765 598 777L606 786 601 800Q596 817 585 828L564 835 551 823Z';

function eyeShape([x, y, w, h]) {
  return `M${x-w} ${y}Q${x-w*.75} ${y-h} ${x} ${y-h}T${x+w} ${y}Q${x+w*.69} ${y+h} ${x} ${y+h}T${x-w} ${y}Z`;
}

export function Meninas({ work, sound }) {
  const [attention, setAttention] = useState(-1);
  const [inside, setInside] = useState(false);
  const timers = useArtTimers();
  const watched = attention >= 0;
  const dogLifted = attention >= figures.length;

  function begin() {
    if (watched) return;
    setAttention(0);
    sound.emit('room', { loop: true, key: 'room', level: .22 });
    sound.emit('fabric', { level: .23 });
    figures.slice(1).forEach((_, index) => {
      timers.after((index + 1) * 490, () => {
        setAttention(index + 1);
        if (index === 2 || index === 5) sound.emit(index === 2 ? 'fabric' : 'wood', { level: .15 });
      });
    });
    timers.after(figures.length * 490, () => {
      setAttention(figures.length);
      sound.emit('dog', { level: .20 });
      sound.stop('room', .29);
    });
  }

  return <PaintStage work={work} className="paint-stage meninas-stage"
    onPointerEnter={() => setInside(true)}
    onPointerMove={(event) => {
      if (event.pointerType !== 'mouse' || reducedMotion()) return;
      const point = artPoint(event);
      const faces = event.currentTarget.querySelectorAll('[data-face]');
      for (const face of faces) {
        const [x, y, size] = face.dataset.face.split(',').map(Number);
        const factor = size < 7 ? .55 : 1;
        face.style.setProperty('--iris-x', `${limit((point.x - x) / 128, -3.3, 3.3) * factor}px`);
        face.style.setProperty('--iris-y', `${limit((point.y - y) / 200, -2.1, 2.1) * factor}px`);
      }
    }}
    onPointerLeave={() => {
      setInside(false);
      timers.clear();
      setAttention(-1);
      sound.stop('room', .4);
    }}>
    {figures.map((face, index) => <Cutout key={face[0]} shape={eyeShape(face)} data-face={face.slice(0, 3).join(',')}
      className={`meninas-gaze${index <= attention || (index === 3 && inside) ? ' meninas-gaze--watching' : ''}`}
      style={{ '--iris-x': index === 0 ? '-2.8px' : '-2px', '--iris-y': '-.7px' }}/>)}
    <TexturePatch {...patches['meninas-dog']} className={`meninas-dog-patch${dogLifted ? ' is-lifted' : ''}`}/>
    <Cutout shape={dog} className={`meninas-dog${dogLifted ? ' is-lifted' : ''}`}/>
    <Hit label="Infanta Margarita" x={386} y={656} rx={44} ry={69} onClick={begin}/>
  </PaintStage>;
}
