// UJI GERAK engine finn-x (bukan video penuh): 10 dtk, 3 shot, tanpa audio.
export const FPS = 30;
export const OLD_TOTAL = 300;
export const WORDS: [string, number, number][] = [
  ['Jalan', 0.2, 1.2], ['berpindah.', 1.2, 2.6],
  ['Dorong', 3.2, 4.2], ['keranjang.', 4.2, 5.8],
  ['Bicara,', 6.7, 7.7], ['menunjuk,', 7.7, 8.6], ['kaget!', 8.6, 9.7],
];
export const CAPS: [number, number][] = [[0, 1], [2, 3], [4, 6]];
export const SHOT_START: Record<string, number> = {jalan: 0, dorong: 90, ngomong: 195};
export const SHOT_REAL: Record<string, number> = {jalan: 0, dorong: 3.0, ngomong: 6.5};
export const WORDS_REAL = WORDS;
export const END_REAL = 10.0;
export const VOICE_END = 10.0;
export const WARP: [number, number][] = [[0, 0], [10, 10]];
export const warp = (t: number) => t;
