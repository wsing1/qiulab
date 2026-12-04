import pearl from '../assets/vermeer.jpg';
import bedroom from '../assets/bedroom.jpg';
import wave from '../assets/wave.jpg';
import lilies from '../assets/lilies.jpg';

export const siteCopy = {
  title: 'QIULAB',
  subtitle: ['INTERACTIVE', 'DIGITAL', 'PLAYGROUND'],
  welcome: ['Make yourself', 'at home.'],
  introduction: 'Welcome. Everything is perfectly normal here.',
  ticker: ['YOU ARE INSIDE QIULAB', 'DRAG THINGS AROUND', 'LEAVE A FEW PIXELS BEHIND'],
};

export const fragments = [
  { id: 'ordinary-day', format: 'Photo + note', title: 'A room in ochre', prompt: 'A photograph and one detail worth keeping.', backdrop: bedroom, backdropAlt: 'The Bedroom by Vincent van Gogh, sample collage background' },
  { id: 'found-object', format: 'Scrap + caption', title: 'Paper weather', prompt: 'A ticket, a wrapper, or a scribble. One sentence of its own.', backdrop: wave, backdropAlt: 'The Great Wave off Kanagawa by Katsushika Hokusai, sample collage background' },
];

export const moodboard = [
  { id: 'pearl', title: 'Girl with a Pearl Earring', type: 'Johannes Vermeer · c. 1665', image: pearl, colors: ['#292620', '#b39a72', '#476c8a', '#ead3a9'], description: 'A turned head caught between darkness and light.', source: 'https://www.mauritshuis.nl/en/our-collection/artworks/670-girl-with-a-pearl-earring/' },
  { id: 'wave', title: 'The Great Wave off Kanagawa', type: 'Katsushika Hokusai · c. 1831', image: wave, colors: ['#182d4a', '#506b82', '#b6b298', '#f3e4b8'], description: 'Prussian blue, curling foam, and a tiny mountain on the horizon.', source: 'https://commons.wikimedia.org/wiki/File:GreatWave.jpg' },
  { id: 'lilies', title: 'Water Lilies', type: 'Claude Monet · 1906', image: lilies, colors: ['#385057', '#78886e', '#ae857f', '#c9bfaa'], description: 'Water and reflection fold into the same painted surface.', source: 'https://www.artic.edu/artworks/16568/water-lilies' },
  { id: 'bedroom', title: 'The Bedroom', type: 'Vincent van Gogh · 1889', image: bedroom, colors: ['#6b7ca0', '#cd9a48', '#9a4940', '#a5a56d'], description: 'A room held together by flat color and impossible angles.', source: 'https://www.artic.edu/artworks/28560/the-bedroom' },
];

export const curiosities = [
  { category: 'Books', title: 'Imaginary cities', note: 'A shelf for maps of places that only exist on paper.' },
  { category: 'Film', title: 'The corner of the frame', note: 'Watch what the extras are doing next time.' },
  { category: 'Art', title: 'The edge of a painting', note: 'Look for the brushstroke that makes the cut-off feel deliberate.' },
  { category: 'Science', title: 'Afterimages', note: 'Try looking from a strong color to a plain wall. What color stays behind?' },
];

export const experiments = [
  { id: 'orbit', title: 'Orbit Studies', description: 'Turn the dial to rotate an improbable little planet.' },
  { id: 'color', title: 'Color Playground', description: 'A small pixel drawing with an unusually large eraser.' },
];

export const scraps = [
  { id: 'museum', title: 'Museum for lost pixels', note: 'Example draft · A room that gets one pixel smaller each time the door opens.' },
  { id: 'postcard', title: 'Postcard from a browser tab', note: 'Example draft · A postcard with a loading bar where the address should be.' },
  { id: 'timeout', title: 'An ode to a timeout', note: 'Example draft · A progress bar that grows houseplants while you wait.' },
];

export const secret = {
  title: 'Duck custody slip',
  note: 'Contents: one rubber duck.',
};
