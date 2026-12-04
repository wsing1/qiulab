import { useState } from 'react';
import { adviceLines } from './data/utilities';

export function Utility({ playSound }) {
  const [index, setIndex] = useState(-1);
  const next = () => {
    const choice = Math.floor(Math.random() * (index < 0 ? adviceLines.length : adviceLines.length - 1));
    setIndex(index >= 0 && choice >= index ? choice + 1 : choice);
    playSound('advice');
  };

  return <div className="utility-body utility-body--advice">
    <div className="utility-note" aria-live="polite">
      {index < 0 ? <span className="utility-idle" aria-hidden="true">✳</span> : <p>{adviceLines[index]}</p>}
    </div>
    <button className="button button--yellow" onClick={next}>Get advice</button>
  </div>;
}
