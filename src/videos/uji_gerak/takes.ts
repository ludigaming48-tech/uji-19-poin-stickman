// UJI GERAK kamera: tracking subjek berjalan, tracking dorong, lalu arc + push-in ke wajah/lengan.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'jalan', why: 'tracking FS tokoh berjalan melintas, kaki harus terlihat', keys: [
    K(R.jalan, 'youngman', 'FS', 16, 6, 42, {push: 1.08})]},
  {name: 'dorong', why: 'tracking tokoh + keranjang, tangan di pegangan', keys: [
    K(R.dorong, ['youngman', 'cart:0'], 'FS', -18, 5, 42, {push: 1.1})]},
  {name: 'ngomong', why: 'MS dua orang lalu arc push-in ke lengan/wajah', keys: [
    K(R.ngomong, ['youngman', 'grandma'], 'MS', 14, 4, 40, {push: 1.04}),
    K(8.2, 'arms:youngman', 'MCU', -16, 2, 38, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.06})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
