// The apps on the front page, in the order of the tiles. `icon` is the inside of a 64x64 SVG drawn
// with strokes; .fill marks what takes the second colour and .ink the lines drawn on top of it.
import { tr } from './i18n.js';
export const SITES = [
  // Two cells wide, which with the title fills the 4×2 grid. The page swaps its line for the next exam.
  { href: '/examenes/', name: tr('Exams'), desc: tr('Four subjects, ranked by how soon they hurt.'), wide: true,
    icon: '<path class="fill" d="M32 12L6 24l26 12 26-12z"/><path d="M17 31v12c8 7 22 7 30 0V31M55 27v17"/>' },
  { href: '/music/', name: tr('Music'), desc: tr('Five ways to find out which finger is lying.'),
    icon: '<path d="M22 47V17l28-7v30M22 27l28-7"/><ellipse class="fill" cx="15.5" cy="48" rx="8.5" ry="7"/><ellipse class="fill" cx="43.5" cy="41" rx="8.5" ry="7"/>' },
  { href: '/aleman/', name: tr('German'), desc: tr('Five games, three genders, no mercy from the dative.'),
    icon: '<path class="fill" d="M8 10h48v34H31L18 56V44H8z"/><path class="ink" transform="translate(3.3 2) scale(.87)" d="M25 38V24a7 7 0 0 1 14 0c0 4-5 4-5 7s7 2 7 6-5 5-8 3"/>' },
  { href: '/teaching/', name: 'Teaching', desc: tr('Race a MIPS64 pipeline, run Dijkstra by hand.'),
    icon: '<path d="M23 6v9M32 6v9M41 6v9M23 49v9M32 49v9M41 49v9M6 23h9M6 32h9M6 41h9M49 23h9M49 32h9M49 41h9"/><rect x="15" y="15" width="34" height="34" rx="3"/><path class="fill" d="M24.5 21l17 11-17 11z"/>' },
  { href: '/avldance/', name: 'AVL Dembow', desc: tr('Perreo duro for the Infofiesta.'),
    icon: '<path d="M28 18L17 32M36 18l11 14M14 45v7l-6 7M14 52l7 6M50 45v7l6 7M50 52l-7 6M32 21v13l-5 9M32 34l5 9"/><circle class="fill" cx="32" cy="13" r="7"/><circle class="fill" cx="14" cy="38" r="7"/><circle class="fill" cx="50" cy="38" r="7"/>' },
  { href: '/mpproductions/', name: 'MP Productions', desc: tr('The studio behind La Compiladita and Súbeme el Voltaje.'),
    icon: '<path d="M14 8v48M32 8v48M50 8v48"/><rect class="fill" x="5" y="32.5" width="18" height="13" rx="2"/><rect class="fill" x="23" y="14.5" width="18" height="13" rx="2"/><rect class="fill" x="41" y="25.5" width="18" height="13" rx="2"/>' }
];
