import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'jalan', why: 'tracking FS Raka berjalan, kaki panjang terlihat', keys: [
    K(R.jalan, 'raka', 'FS', 16, 6, 42, {push: 1.08})]},
  {name: 'dorong', why: 'tracking Raka pekerja + keranjang, tangan di pegangan', keys: [
    K(R.dorong, ['rakaKerja', 'cart:0'], 'FS', -18, 5, 42, {push: 1.1})]},
  {name: 'ngomong', why: 'MS bicara lalu push-in wajah', keys: [
    K(R.ngomong, 'raka', 'MS', 14, 4, 40, {push: 1.12})]},
  {name: 'kostum', why: 'FS tiga kostum orang sama', keys: [
    K(R.kostum, ['raka', 'rakaKerja', 'rakaJaga'], 'FS', 0, 3, 42, {push: 1.05})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
