// UJI POSTUR RICKS + TOKOH RAKA: 10 dtk, 4 shot, tanpa audio.
export const FPS = 30;
export const OLD_TOTAL = 300;
export const WORDS: [string, number, number][] = [
  ['Jalan', 0.2, 1.2], ['berpindah.', 1.2, 2.5],
  ['Dorong', 2.9, 3.9], ['keranjang.', 3.9, 5.4],
  ['Bicara,', 5.9, 6.8], ['kaget!', 6.8, 8.0],
  ['Tiga', 8.4, 9.1], ['kostum.', 9.1, 9.9],
];
export const CAPS: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7]];
export const SHOT_START: Record<string, number> = {jalan: 0, dorong: 81, ngomong: 171, kostum: 246};
export const SHOT_REAL: Record<string, number> = {jalan: 0, dorong: 2.7, ngomong: 5.7, kostum: 8.2};
export const WORDS_REAL = WORDS;
export const END_REAL = 10.0;
export const VOICE_END = 10.0;
export const WARP: [number, number][] = [[0, 0], [10, 10]];
export const warp = (t: number) => t;
