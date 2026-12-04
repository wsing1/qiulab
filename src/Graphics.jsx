import { useId } from 'react';
import portrait from './assets/vermeer.jpg';

export function Icon({ name, className }) {
  const ink = '#171717';
  const paper = '#f2efe6';
  const strokes = {
    archive: <><path d="M2 8h10l4 4h13v15H2z" fill="#ffda32"/><path d="M4 13h23v12H4z" fill="#ffe881" stroke="none"/><path d="M8 4h10v12H8z" fill={paper}/><path d="M3 17h27l-4 11H2z" fill="#ffda32"/><path d="M8 21h11" /></>,
    life: <><path d="M6 4h21v24H6z" fill="#f87554"/><path d="M10 6h15v20H10z" fill={paper}/><path d="M4 9h6M4 15h6M4 22h6m12-12h5v12l-2.5-2-2.5 2z" fill="#ffda32"/><path d="M13 13h5m-5 4h5m-5 4h3"/></>,
    experiments: <><path d="M11 3h10v4h-2v8l8 12H5l8-12V7h-2z" fill={paper}/><path d="M10 21h12l4 6H6z" fill="#526b87"/><path d="M13 22h3m2 3h3m3-15h3m-1.5-1.5v3" /></>,
    curiosities: <><path d="M2 12a38 38 0 0 0 28 0v13a25 25 0 0 1-28 0z" fill="#ffda32"/><path d="M2 8c5-2 10-2 14 2 4-4 9-4 14-2v14c-5-2-10-2-14 2-4-4-9-4-14-2z" fill={paper}/><path d="M16 10v14M6 12l6 1m-6 4 6 1m8-5 6-1m-6 6 6-1" /></>,
    mood: <><path d="m2 9 20-5 5 21-20 5z" fill="#526b87"/><path d="m9 6 20 3-3 22-20-3z" fill={paper}/><path d="m11 10 15 2-2 13-15-2z" fill="#43bdb5"/><path d="m10 22 7-6 3 4 2-2 3 6" fill="#f87554"/><path d="M21 14h2" /></>,
    color: <><path d="M3 3h26v26H3z" fill={paper}/><path d="M6 6h7v7H6zm13 13h7v7h-7z" fill="#f87554" stroke="none"/><path d="M13 6h6v7h-6zm-7 13h7v7H6z" fill="#ffda32" stroke="none"/><path d="M19 6h7v13h-7zm-6 13h6v7h-6z" fill="#526b87" stroke="none"/><path d="M6 13h13v6H6z" fill="#43bdb5" stroke="none"/></>,
    bin: <><path d="M7 9h18l-2 20H9z" fill={paper}/><path d="M5 6h22v5H5z" fill={paper}/><path d="M12 6V3h8v3m-8 9 1 10m3-10v10m4-10-1 10"/></>,
    secret: <><path d="M3 8h10l3 4h13v15H3z" fill="#f87554"/><path d="M13 19q0-4 4-4t4 3q0 2-4 4m0 2v1" strokeWidth="2.2"/></>,
    about: <><path d="M3 4h26v19H3z" fill={paper}/><path d="M7 8h18v11H7z" fill="#43bdb5"/><path d="m11 12 3 2-3 2m6 0h4m-8 7v4m6-4v4M9 28h14"/></>,
    viewer: <><path d="M4 4h24v24H4z" fill={paper}/><circle cx="20" cy="11" r="3" fill="#ffda32"/><path d="m4 24 8-10 6 6 3-3 7 7" fill="#43bdb5"/></>,
    'bin-item': <><path d="M6 3h13l7 7v19H6z" fill={paper}/><path d="M19 3v7h7M10 16h11m-11 4h8m-8 4h10"/></>,
    canvas: <><path d="M3 6h26v20H3z" fill="#b0a074"/><path d="M6 9h20v14H6z" fill={paper}/></>,
    touch: <><path d="M3 4h26v23H3z" fill={paper}/><path d="M6 7h20v17H6z" fill="#f87554"/><path d="M7 16q9-12 18 0-9 12-18 0z" fill={paper}/><circle cx="16" cy="16" r="4" fill="#526b87"/><circle cx="16" cy="16" r="1.5" fill={ink}/></>,
    advice: <><path d="M5 3h15l7 7v19H5z" fill={paper}/><path d="M20 3v7h7"/><path d="M9 15h13m-13 5h13m-13 5h8"/></>,
    press: <><path d="M3 17h26v9H3z" fill={paper}/><path d="M8 16v-3c0-4 4-7 8-7s8 3 8 7v3z" fill="#f87554"/><path d="M8 21h16"/></>,
    certificate: <><path d="M3 5h26v21H3z" fill={paper}/><path d="M7 10h18M7 14h12"/><path d="m19 22-1 7 4-2 4 2-1-7" fill="#f87554"/><circle cx="22" cy="20" r="4" fill="#ffda32"/></>,
    tools: <><path d="M3 11h26v14H3z" fill={paper}/><path d="M11 11V7h10v4m-18 6h26m-16-1h6v4h-6z" fill="#ffda32"/></>,
    sound: <><path d="M4 12h5l8-6v20l-8-6H4z" fill={paper}/><path d="M21 12q5 4 0 8m4-11q8 7 0 14"/></>,
    muted: <><path d="M4 12h5l8-6v20l-8-6H4z" fill={paper}/><path d="m22 13 6 6m0-6-6 6"/></>,
  };
  return <svg aria-hidden="true" className={className} viewBox="0 0 32 32" fill="none" stroke={ink} strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="square">{strokes[name]}</svg>;
}

export function Orbit({ className }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 102 92" fill="none" stroke="currentColor" strokeWidth="2.1">
    <circle cx="51" cy="46" r="36"/><ellipse cx="51" cy="46" rx="16" ry="36"/>
    <ellipse cx="51" cy="46" rx="36" ry="15"/><path d="M51 10v72M15 46h72"/>
    <ellipse cx="51" cy="46" rx="51" ry="14" transform="rotate(-29 51 46)"/>
    <path d="m81 12 1 7 7 2-7 2-2 7-1-7-7-2 7-2z" fill="#ffda32" strokeWidth="1.5"/>
  </svg>;
}

export function Spark({ className }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 60 60" fill="none"><path d="M30 0v60M0 30h60M9 9l42 42M51 9 9 51" stroke="currentColor" strokeWidth="3"/></svg>;
}

export function Portrait() {
  const clip = useId();
  return <svg className="portrait-art" role="img" aria-label="Paper cutout of Girl with a Pearl Earring, by Johannes Vermeer" viewBox="281 107 696 1078">
    <defs><clipPath id={clip}><path d="M304 1184 307 1161 322 1125 337 1091 353 1052 370 1012 392 983 399 945 410 909 430 868 448 832 468 795 486 774 472 750 460 710 436 708 400 713 388 711 372 705 357 697 349 687 339 657 328 630 321 603 317 577 310 545 311 513 313 481 322 453 317 423 315 399 325 370 333 355 330 340 338 315 349 293 368 273 389 252 412 238 439 227 483 212 499 202 518 189 539 182 555 174 569 155 595 144 611 138 637 138 667 143 700 149 721 158 746 177 769 198 784 220 798 250 808 276 820 310 825 330 839 367 848 400 849 434 863 475 869 511 872 532 879 557 883 586 891 618 900 649 908 687 916 728 931 770 939 805 945 841 954 879 961 913 959 940 949 964 957 1000 966 1035 972 1062 962 1093 968 1130 977 1184Z"/></clipPath></defs>
    <image width="1000" height="1184" href={portrait} clipPath={`url(#${clip})`} />
  </svg>;
}

export function Duck() {
  return <svg aria-hidden="true" viewBox="0 0 133 108" fill="none">
    <path d="M31 61c-13 1-15-10-23-9-3 15 8 34 27 40 15 7 46 8 63 1 14-6 19-17 14-29-4-8-12-12-17-17 9-18-4-33-20-34-15-2-29 10-29 24 0 6 2 13 5 16z" fill="#fff8da" stroke="#fff8da" strokeWidth="12" strokeLinejoin="round"/>
    <path d="M31 61c-13 1-15-10-23-9-3 15 8 34 27 40 15 7 46 8 63 1 14-6 19-17 14-29-4-8-12-12-17-17 9-18-4-33-20-34-15-2-29 10-29 24 0 6 2 13 5 16z" fill="#ffda32" stroke="#171717" strokeWidth="2.4"/>
    <path d="M12 67c12 9 19 15 32 19 19 7 44 6 60-4-9 15-40 17-62 12-22-5-31-19-30-27z" fill="#e6a920"/>
    <path d="M91 36c10-2 17 0 22-4l13 7c0 8-20 15-33 9z" fill="#f87554" stroke="#f2efe6" strokeWidth="8" strokeLinejoin="round"/>
    <path d="M89 36c10-2 17 0 24-4l13 7c0 8-20 15-33 9" fill="#f87554" stroke="#171717" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d="M99 43c10 1 16-1 22-4M37 70c6 12 24 15 36 7m-3-52c-6 0-10 6-10 11" stroke="#171717" strokeWidth="2.1" strokeLinecap="round"/>
    <path d="M53 64c5-4 13-4 18-1M67 20c-5 1-8 4-10 8" stroke="#fff5aa" strokeWidth="3.5" strokeLinecap="round"/>
    <g className="duck-eye"><ellipse cx="83" cy="32" rx="4" ry="5" fill="#171717"/><circle cx="84" cy="30" r="1.3" fill="#fff"/></g>
  </svg>;
}
