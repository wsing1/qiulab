import { useRef, useState } from 'react';
import { useArtSound } from './art/artSound';
import reverse from './assets/recycle/reverse.jpg';

const storageKey = 'qiulab.private-canvas';
const keySamples = ['typewriter-key-1', 'typewriter-key-2', 'typewriter-key-3', 'typewriter-key-4'];
const typewriterSamples = [...keySamples, 'typewriter-space', 'typewriter-backspace', 'typewriter-return'];

function readNote() {
  try { return localStorage.getItem(storageKey) ?? ''; }
  catch { return ''; }
}

export function PrivateCanvas({ binAudio, sound, visible }) {
  const [front, setFront] = useState(false);
  const [note, setNote] = useState(readNote);
  const origin = useRef(null);
  const canvas = useRef(null);
  const composing = useRef(false);
  const lastCommit = useRef(null);
  const lastKey = useRef(-1);
  const typingSound = useArtSound(sound.getAudio, typewriterSamples, front && visible);

  function write(value) {
    setNote(value);
    try {
      if (value) localStorage.setItem(storageKey, value);
      else localStorage.removeItem(storageKey);
    } catch { /* The canvas can still be used when storage is disabled. */ }
  }

  function flip(next) {
    if (front === next) return;
    setFront(next);
    binAudio.emit('frame-turn', { cooldown: 300, level: .32 });
  }

  function playKey(kind) {
    if (kind === 'return') {
      typingSound.emit('typewriter-return', { key: 'typing-return', level: .27, cooldown: 490, replaceFade: .025 });
      return;
    }
    let sample = `typewriter-${kind}`;
    if (kind === 'letter') {
      const next = (lastKey.current + 1 + Math.floor(Math.random() * (keySamples.length - 1))) % keySamples.length;
      lastKey.current = next;
      sample = keySamples[next];
    }
    typingSound.emit(sample, { key: 'typing-key', level: .27, cooldown: 48, replaceFade: .012 });
  }

  function editCanvas(event) {
    const { value } = event.currentTarget;
    const { data, inputType, isComposing } = event.nativeEvent;
    write(value);
    if (composing.current || isComposing || inputType?.includes('Composition')) return;

    const committed = lastCommit.current;
    lastCommit.current = null;
    if (inputType === 'insertText' && committed && performance.now() - committed.time < 90
      && (data === committed.text || (data === null && value === committed.value))) return;

    if (inputType === 'insertLineBreak' || inputType === 'insertParagraph') playKey('return');
    else if (inputType === 'deleteContentBackward' || inputType === 'deleteWordBackward') playKey('backspace');
    else if (inputType === 'insertText' && data === ' ') playKey('space');
    else if (inputType === 'insertText' && typeof data === 'string' && Array.from(data).length === 1) playKey('letter');
  }

  return <figure className="private-work">
    <figcaption><span>NO.011</span><div><h3>Leave Something Here</h3>
      <p><i>The Reverse of a Framed Painting</i> · Cornelis Norbertus Gijsbrechts</p></div></figcaption>
    <div className="private-stage">
      <div className={`private-frame${front ? ' private-frame--front' : ''}`}>
        <button className="private-back" type="button" disabled={front || !visible} aria-label="Turn painting over"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            origin.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            if (!origin.current) return;
            const dx = Math.abs(event.clientX - origin.current.x);
            const dy = Math.abs(event.clientY - origin.current.y);
            origin.current = null;
            if (dx > 28 || (dx < 12 && dy < 12)) flip(true);
          }}
          onPointerCancel={() => { origin.current = null; }}
          onClick={() => flip(true)}>
          <img src={reverse} alt="The painted back of a framed canvas" draggable="false" />
        </button>
        <div className="private-face" inert={!front || !visible} onClick={() => canvas.current.focus()}>
          <textarea ref={canvas} spellCheck={false} maxLength={2400} placeholder="Leave something here."
            aria-label="Private canvas" value={note} onChange={editCanvas}
            onCompositionStart={() => { composing.current = true; lastCommit.current = null; }}
            onCompositionEnd={(event) => {
              composing.current = false;
              if (!event.data) return;
              lastCommit.current = { text: event.data, value: event.currentTarget.value, time: performance.now() };
              playKey('letter');
            }}
            onBlur={() => { composing.current = false; lastCommit.current = null; }}/>
        </div>
      </div>
    </div>
    {front && <div className="private-actions">
      <button type="button" onClick={() => flip(false)}>Turn over</button>
      <button type="button" disabled={!note} onClick={() => {
        write('');
        binAudio.emit('paper-bin', { level: .18 });
        canvas.current.focus();
      }}>Clear</button>
    </div>}
  </figure>;
}
