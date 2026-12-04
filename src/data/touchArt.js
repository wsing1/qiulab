import hands from '../assets/touch-art/hands.jpg';
import sky from '../assets/touch-art/starry-night.jpg';
import pearl from '../assets/vermeer.jpg';
import stillLife from '../assets/touch-art/works/claesz.webp';
import wave from '../assets/wave.jpg';
import venus from '../assets/touch-art/works/venus.webp';
import meninas from '../assets/touch-art/works/meninas.webp';
import mirror from '../assets/touch-art/works/arnolfini.webp';
import ophelia from '../assets/touch-art/works/ophelia.webp';
import cafe from '../assets/touch-art/works/cafe.webp';

export const artScenes = [
  { id: 'hands', title: 'Creation of Death', original: 'The Creation of Adam (detail)', artist: 'Michelangelo', image: hands, height: 598, foley: ['bone'] },
  { id: 'sky', title: 'The Sky Is Watching', original: 'The Starry Night', artist: 'Vincent van Gogh', image: sky, height: 633, foley: ['chime'] },
  { id: 'pearl', title: 'The Missing Pearl', original: 'Girl with a Pearl Earring', artist: 'Johannes Vermeer', image: pearl, height: 948, foley: ['pearl', 'chime'] },
  { id: 'memento', title: 'Memento Mori', original: 'Still Life with a Skull and a Writing Quill (1628)', artist: 'Pieter Claesz', image: stillLife, height: 539, foley: ['bone', 'yawn', 'glass', 'strike', 'flame', 'quill'] },
  { id: 'wave', title: 'The Great Wave', original: 'Under the Wave off Kanagawa', artist: 'Katsushika Hokusai', image: wave, height: 532, foley: ['wave', 'water', 'drop', 'toy'] },
  { id: 'venus', title: 'The Birth of Venus', original: 'The Birth of Venus', artist: 'Sandro Botticelli', image: venus, height: 502, foley: ['wind', 'wave', 'fabric', 'shell', 'pearl', 'chime'] },
  { id: 'meninas', title: 'They Noticed You', original: 'Las Meninas', artist: 'Diego Velázquez', image: meninas, height: 921, foley: ['room', 'fabric', 'wood', 'dog'] },
  { id: 'mirror', title: 'The Mirror Is Wrong', original: 'The Arnolfini Portrait', artist: 'Jan van Eyck', image: mirror, height: 1102, foley: ['glass', 'fabric', 'dog'] },
  { id: 'ophelia', title: 'Flowers for Ophelia', original: 'Ophelia', artist: 'John Everett Millais', image: ophelia, height: 544, foley: ['water', 'drop', 'birds', 'fabric', 'wings'] },
  { id: 'cafe', title: 'The Last Customer', original: 'Terrace of a Café at Night (Place du Forum)', artist: 'Vincent van Gogh', image: cafe, height: 998, foley: ['cafe', 'cup', 'step', 'chair', 'wood'] },
].map((work, index) => ({ ...work, number: String(index + 1).padStart(3, '0') }));

export const stars = [
  { x: 85, y: 29, size: 77, tilt: -12, rate: .85 },
  { x: 189, y: 112, size: 79, tilt: 9, rate: 1 },
  { x: 275, y: 28, size: 73, tilt: -3, rate: 1.31 },
  { x: 488, y: 55, size: 96, tilt: -9, rate: 1.12 },
  { x: 565, y: 150, size: 88, tilt: 10, rate: 1.25 },
  { x: 283, y: 338, size: 107, tilt: 4, rate: .73 },
  { x: 188, y: 23, size: 57, tilt: 6, rate: 1.41 },
  { x: 330, y: 41, size: 66, tilt: -5, rate: .94 },
  { x: 261, y: 207, size: 70, tilt: 11, rate: 1.06 },
  { x: 34, y: 285, size: 59, tilt: -8, rate: 1.18 },
  { x: 105, y: 302, size: 65, tilt: 2, rate: .79 },
];
