import { useEffect, useRef, useState } from 'react';
import vermeer from './assets/vermeer.jpg';
import wave from './assets/wave.jpg';

const title = 'CERTIFICATE OF UNNECESSARY ACHIEVEMENT';

function drawCertificate(canvas, portrait, sea) {
  const context = canvas.getContext('2d');
  const ink = '#171717';
  const paper = '#f2efe6';
  const yellow = '#ffda32';
  const teal = '#43bdb5';
  const coral = '#f87554';

  function rect(x, y, width, height, color) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }

  function shape(path, color) {
    context.fillStyle = color;
    context.fill(path);
  }

  function label(text, x, y, font, color = ink) {
    context.fillStyle = color;
    context.font = font;
    context.fillText(text, x, y);
  }

  rect(0, 0, 1440, 900, paper);
  rect(28, 28, 1384, 844, ink);
  rect(32, 32, 1376, 836, paper);
  for (let x = 56; x <= 1392; x += 12) {
    for (let y = 58; y <= 849; y += 12) {
      context.globalAlpha = .09 + ((x * 11 + y * 23) % 17) / 185;
      rect(x, y, 1.5, 1.5, ink);
    }
  }
  context.globalAlpha = 1;
  rect(64, 62, 1312, 58, ink);
  label('QIULAB', 88, 103, '34px "Archivo Black", sans-serif', paper);
  label('USELESS UTILITIES', 1050, 102, '700 25px "Space Mono", monospace', paper);

  const wavePaper = new Path2D('M926 394L1025 380 1099 403 1208 369 1342 397 1361 687 1312 724 1224 711 1143 738 1049 718 939 737Z');
  context.save();
  context.clip(wavePaper);
  rect(920, 360, 455, 388, teal);
  if (sea) context.drawImage(sea, 854, 362, 576, 380);
  context.restore();

  const eyePaper = new Path2D('M949 232L1018 212 1075 176 1215 163 1337 197 1359 285 1335 367 1270 403 1260 471 1205 494 1141 484 1080 449 1042 435 1011 406 978 395 957 344Z');
  const medallion = new Path2D();
  medallion.arc(1167, 359, 228, 0, Math.PI * 2);
  shape(medallion, teal);
  context.save();
  context.clip(eyePaper);
  rect(930, 156, 452, 350, coral);
  if (portrait) {
    const scale = portrait.naturalWidth / 800;
    context.drawImage(portrait, 316 * scale, 337 * scale, 103 * scale, 80 * scale, 934, 149, 430, 334);
  }
  context.restore();
  context.lineWidth = 5;
  context.strokeStyle = paper;
  context.stroke(eyePaper);

  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 2; j += 1) rect(1162 + i * 40, 620 + j * 40, 40, 40, (i + j) % 2 ? ink : paper);
  }
  const burst = new Path2D('M1003 582L1034 609 1076 595 1083 637 1122 659 1098 695 1106 739 1063 747 1034 781 1002 752 959 758 953 714 921 685 949 652 948 611 988 611Z');
  shape(burst, yellow);
  context.strokeStyle = ink;
  context.stroke(burst);
  label('100', 954, 702, '64px "Archivo Black", sans-serif');

  rect(89, 197, 195, 9, coral);
  label('CERTIFICATE OF', 86, 319, '76px "Archivo Black", sans-serif');
  label('UNNECESSARY', 86, 413, '81px "Archivo Black", sans-serif');
  label('ACHIEVEMENT', 86, 507, '81px "Archivo Black", sans-serif');
  label('Awarded for pressing the button 100 times.', 92, 576, '700 26px "Space Mono", monospace');
  rect(89, 632, 639, 2, ink);
  label('ISSUED BY QIULAB', 89, 812, '700 25px "Space Mono", monospace');
}

async function loadImage(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export function Certificate() {
  const print = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    Promise.allSettled([
      loadImage(vermeer), loadImage(wave),
      document.fonts.load('76px "Archivo Black"'), document.fonts.load('700 26px "Space Mono"'),
    ]).then(([portrait, sea]) => {
      if (!live) return;
      drawCertificate(print.current, portrait.value, sea.value);
      setReady(true);
    }).catch(() => { if (live) setError('The certificate could not be rendered.'); });
    return () => { live = false; };
  }, []);

  function save() {
    print.current.toBlob((file) => {
      if (!file) {
        setError('The certificate could not be saved.');
        return;
      }
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'QIULAB-certificate.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  return <div className="certificate-body">
    <canvas ref={print} width="1440" height="900" role="img" aria-label={title} hidden={!ready}>{title}</canvas>
    {!ready && !error && <p role="status">Preparing certificate…</p>}
    {error && <p role="status">{error}</p>}
    <button type="button" className="button button--yellow" onClick={save} disabled={!ready}>Save as PNG</button>
  </div>;
}
