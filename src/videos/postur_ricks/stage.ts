// Kecepatan = langkah kaki BARU: kaki 0,55 m, ayun 0,44 rad, pace 1,1 siklus/dtk
// -> siklus 4*0,55*sin(0,44)=0,94 m -> 1,03 m/dtk jalan; dorong amp 0,9 -> 0,93 m/dtk. Tidak skating.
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
      const x = lerp(-2.4, 0.38, lf / 81); // 2,78 m / 2,7 dtk = 1,03 m/dtk
      P.push({who: 'raka', p: [x, 0, 7.4], act: 'walk', expr: 'happy', pace: 1.1});
      break;
    }
    case 'dorong': {
      const cx = lerp(-1.3, 1.5, lf / 90); // 2,8 m / 3,0 dtk = 0,93 m/dtk
      const cartP: V3 = [cx, 0, 7.4];
      C.push({p: cartP, ry: 0, fill: 1, spin: (cx + 1.3) / 0.036});
      P.push({who: 'rakaKerja', p: [cx - 0.52, 0, 7.4], act: 'push', expr: 'neutral', pace: 1.1,
        hold: {p: cartP, ry: 0, id: 0, k: 1}});
      break;
    }
    case 'ngomong': {
      P.push({who: 'raka', p: [0, 0, 7.4],
        ...seq(lf, [[0, 'talk', 'happy'], [30, 'point', 'surprised'], [54, 'eureka', 'grin']]),
        talk: lf < 54, gaze: 'cam'});
      break;
    }
    case 'kostum': {
      // orang yang sama, rig/postur sama persis, hanya kapsul+detail+topi tema diganti
      P.push({who: 'raka', p: [-0.92, 0, 7.4], act: 'idle', expr: 'happy', gaze: 'cam', seed: 3});
      P.push({who: 'rakaKerja', p: [0, 0, 7.4], act: 'idle', expr: 'neutral', gaze: 'cam', seed: 3});
      P.push({who: 'rakaJaga', p: [0.92, 0, 7.4], act: 'idle', expr: 'smug', gaze: 'cam', seed: 3});
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: C, extra: [], cars: [], meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0};
}
