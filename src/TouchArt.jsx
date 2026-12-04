import { useEffect, useRef, useState } from 'react';
import { artScenes } from './data/touchArt';
import { useArtSound } from './art/artSound';
import { Creation } from './art/Creation';
import { Watching } from './art/Watching';
import { MissingPearl } from './art/MissingPearl';
import { Memento } from './art/Memento';
import { Wave } from './art/Wave';
import { Venus } from './art/Venus';
import { Meninas } from './art/Meninas';
import { Mirror } from './art/Mirror';
import { Ophelia } from './art/Ophelia';
import { Cafe } from './art/Cafe';
import credits from './assets/SOURCES.md?url';

const exhibits = { hands: Creation, sky: Watching, pearl: MissingPearl, memento: Memento, wave: Wave,
  venus: Venus, meninas: Meninas, mirror: Mirror, ophelia: Ophelia, cafe: Cafe };
const linkedWorks = ['hands', 'sky', 'pearl', 'wave'];

function Work({ work, getAudio, artForeground, recycle, dispatchRecycle }) {
  const Exhibit = exhibits[work.id];
  const sound = useArtSound(getAudio, work.foley, artForeground);
  return <Exhibit work={work} sound={sound} recycle={recycle} dispatchRecycle={dispatchRecycle}/>;
}

export function TouchArt({ artScene, setArtScene, artLarge, toggleArtLarge, sound, visible, artForeground, recycle, dispatchRecycle }) {
  const [restored, setRestored] = useState(0);
  const index = artScenes.findIndex((entry) => entry.id === artScene);
  const work = artScenes[Math.max(0, index)];
  const register = useRef(null);

  useEffect(() => {
    const row = register.current;
    const selected = row?.querySelector('[aria-current="true"]');
    if (!selected) return;
    if (selected.offsetLeft < row.scrollLeft) row.scrollLeft = selected.offsetLeft;
    const edge = selected.offsetLeft + selected.offsetWidth;
    if (edge > row.scrollLeft + row.clientWidth) row.scrollLeft = edge - row.clientWidth;
  }, [artScene, artLarge, visible]);

  function step(direction) {
    setArtScene(artScenes[(index + direction + artScenes.length) % artScenes.length].id);
  }

  return <div className={`touch-art${artLarge ? ' touch-art--large' : ''}`}>
    <header className="touch-art-heading"><h2>PLEASE TOUCH THE ART</h2><p>It might touch you back.</p></header>
    <div className="works-index" ref={register} aria-label="Exhibition index">
      {artScenes.map(({ id, title, number }) => <button key={id} type="button" aria-current={artScene === id || undefined}
        onClick={() => setArtScene(id)}><span>{number}</span>{title}</button>)}
    </div>
    <div className="work-controls">
      <div className="work-steps">
        <button type="button" aria-label="Previous artwork" onClick={() => step(-1)}>Prev</button>
        <button type="button" aria-label="Next artwork" onClick={() => step(1)}>Next</button>
      </div>
      <button type="button" aria-pressed={artLarge} onClick={toggleArtLarge}>{artLarge ? 'Window size' : 'Large view'}</button>
      <button type="button" aria-label="Reset artwork" onClick={() => setRestored((value) => value + 1)}>Reset</button>
      <label className="gallery-volume">Volume <input type="range" min="0" max="100" value={Math.round(sound.volume * 100)}
        onChange={(event) => sound.changeVolume(Number(event.target.value) / 100)}/></label>
    </div>
    <figure className="work-display" data-work={work.id} aria-label={work.title} style={{ '--work-ratio': 800 / work.height }}>
      <figcaption>
        <span className="work-number">NO.{work.number}</span>
        <div><h3>{work.title}</h3><p><i>{work.original}</i> <span>· {work.artist}</span></p></div>
      </figcaption>
      {visible && <Work key={`${work.id}:${restored}:${linkedWorks.includes(work.id) ? recycle.epoch : 0}`} work={work}
        getAudio={sound.getAudio} artForeground={artForeground} recycle={recycle} dispatchRecycle={dispatchRecycle}/>}
      <p className="gallery-credits"><a href={credits} target="_blank" rel="noreferrer">Artwork &amp; audio credits</a></p>
    </figure>
  </div>;
}
