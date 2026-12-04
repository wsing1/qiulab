import eye from '../assets/touch-art/works/eye.webp';
import cezanne from '../assets/touch-art/cezanne.jpg';
import moon from '../assets/archive/thumbnails/surreal-moon.png';
import tuesday from '../assets/bedroom.jpg';
import portrait from '../assets/vermeer.jpg';

const images = import.meta.glob('../assets/recycle/*.webp', { eager: true, query: '?url', import: 'default' });
export const specimen = (id) => images[`../assets/recycle/${id}.webp`];

const objects = [
  { id: 'eye', name: 'An Extra Eye', image: eye, look: 'eye', note: 'Wrapped in lens paper.' },
  { id: 'key', name: 'Key to Nothing', note: 'Unmarked brass.' },
  { id: 'ticket', name: 'Yesterday’s Ticket', note: 'Valid yesterday.' },
  { id: 'nose', name: 'Someone’s Nose', note: 'Marble. Previous owner unknown.' },
  { id: 'bottle', name: 'A Bottle of Nothing', note: 'Contents settle when shaken.' },
  { id: 'pearl', name: 'A Missing Pearl', note: 'One loose pearl.' },
  { id: 'chair', name: 'An Empty Chair', note: 'Seat available.' },
  { id: 'duck-02', sprite: 'duck', name: 'Duck_02', rate: 1.05 },
];

const files = [
  { id: 'yesterday', name: 'yesterday.txt', note: 'Yesterday was here a moment ago.' },
  { id: 'zip', name: 'nothing.zip', mode: 'zip' },
  { id: 'untitled', name: 'untitled.wav', mode: 'audio' },
  { id: 'moon', name: 'the_moon.jpg', image: moon },
  { id: 'sentence', name: 'unfinished_sentence.txt', note: 'I was going to say something, but' },
  { id: 'silence', name: 'silence.mp3', mode: 'silence' },
  { id: 'tuesday', name: 'an_ordinary_tuesday.jpg', image: tuesday },
  { id: '404', name: '404.txt', note: 'This file was found.' },
  { id: 'someone', name: 'someone.png', image: portrait },
  { id: 'mistake', name: 'a_small_mistake.exe', mode: 'mistake' },
  { id: 'found-eyes', name: 'FOUND_EYES.TXT', mode: 'found-eyes' },
];

export const duckBrood = [
  { id: 'duck-01', name: 'Duck_01', rate: .91 },
  { id: 'duck-03', name: 'Duck_03', rate: 1.19 },
  { id: 'duck-04', name: 'Duck_04', rate: .79 },
  { id: 'duck-05', name: 'Duck_05', rate: 1.31 },
];

const recovered = [
  { id: 'pearl-001', name: 'pearl_001', sprite: 'pearl', note: 'One loose pearl.' },
  { id: 'eye-found', name: 'An Extra Eye', image: eye, look: 'eye' },
  { id: 'skull', name: 'A Wandering Skull', image: cezanne, look: 'skull' },
  ...duckBrood.map((duck) => ({ ...duck, sprite: 'duck' })),
];

const dropSounds = {
  eye: 'glass', 'eye-found': 'glass', key: 'bin-drop-metal', bottle: 'glass',
  nose: 'bone', skull: 'bone', pearl: 'pearl', 'pearl-001': 'pearl', chair: 'wood',
};

export const binDefaults = [...objects, ...files].map(({ id }) => id);
export const binEntries = Object.fromEntries([
  ...objects.map((item) => ({ ...item, kind: 'Object' })),
  ...files.map((item) => ({ ...item, kind: 'File' })),
  ...recovered.map((item) => ({ ...item, kind: 'Recovered' })),
].map((item) => [item.id, {
  ...item,
  image: item.image ?? (item.kind !== 'File' ? specimen(item.sprite ?? item.id) : undefined),
  dropSound: dropSounds[item.id] ?? (item.sprite === 'duck' ? 'shell' : 'paper-bin'),
}]));
