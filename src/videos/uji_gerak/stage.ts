// UJI GERAK: yang diuji kemampuan rig engine, bukan contoh 01_example (5 dtk, diam di tempat + wave).
// Kecepatan jalan disamakan dengan langkah rig: pace 1,45 siklus/dtk, kaki 0,36 m, ayun 0,44 rad
// -> satu siklus +-0,62 m -> +-0,90 m/dtk. Engine TIDAK memaksa ini; staging yang harus benar.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], C: CartP[] = [];
  switch (s.name) {
    case 'jalan': {
      // 3 dtk, 2,7 m = 0,90 m/dtk melintasi kamera (side view otomatis dari velocity)
      const x = lerp(-2.2, 0.5, lf / 90);
      P.push({who: 'youngman', p: [x, 0, 7.4], act: 'walk', expr: 'happy'});
      P.push({who: 'grandma', p: [1.7, 0, 7.7], act: 'idle', expr: 'smug'});
      break;
    }
    case 'dorong': {
      // 3,5 dtk mendorong keranjang belanja berisi, dua tangan IK ke palang pegangan (hold)
      const cx = lerp(-1.3, 1.75, lf / 105);           // 3,05 m / 3,5 dtk = 0,87 m/dtk
      const cartP: V3 = [cx, 0, 7.4];
      C.push({p: cartP, ry: 0, fill: 1, spin: (cx + 1.3) / 0.036});
      // pegangan di x keranjang -0,3*0,65 = -0,195; tokoh 0,32 m di belakangnya
      P.push({who: 'youngman', p: [cx - 0.52, 0, 7.4], act: 'push', expr: 'neutral',
        hold: {p: cartP, ry: 0, id: 0, k: 1}});
      P.push({who: 'grandma', p: [2.6, 0, 7.7], act: 'idle', expr: 'happy'});
      break;
    }
    case 'ngomong': {
      C.push({p: [-1.05, 0, 7.4], ry: 0, fill: 1});
      P.push({who: 'youngman', p: [0.15, 0, 7.4],
        ...seq(lf, [[0, 'talk', 'happy'], [36, 'point', 'surprised'], [62, 'think', 'worried'], [82, 'eureka', 'grin']]),
        talk: lf < 82, gaze: lf < 62 ? [1.05, 1, 7.6] as V3 : 'cam'});
      P.push({who: 'grandma', p: [1.05, 0, 7.6],
        ...seq(lf, [[0, 'idle', 'smug'], [40, 'cross', 'angry'], [84, 'cheer', 'grin']])});
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: C, extra: [], cars: [], meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0};
}
