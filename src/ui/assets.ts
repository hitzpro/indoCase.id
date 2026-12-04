import charTear from '../assets/images/char_dr_tear_1796203471477.jpg';
import charGheeia from '../assets/images/char_dr_gheeia_1796203471514.jpg';
import charLissio from '../assets/images/char_lissio_1796203471691.jpg';
import charTegy from '../assets/images/char_tegy_1796203472859.jpg';
import type { CharacterId, SuspectId } from '../types/game';

export const SCENE_BG_TKP_A = '/assets/aistudio/empty_bg_35c61449.jpg';
export const SCENE_BG_TKP_A_FULL = '/assets/aistudio/full_item_fd4c5fc6.jpg';
export const SCENE_BG_TKP_B = '/assets/aistudio/bg_kosong_854f5bf4.jpg';
export const SCENE_BG_TKP_B_FULL = '/assets/aistudio/bg_full_reference_e7daf257.jpg';
export const SCENE_BG_TKP_C = '/assets/aistudio/bg_kosong_2a4f716e.jpg';
export const SCENE_BG_TKP_C_FULL = '/assets/aistudio/bg_full_item_be194cd7.jpg';
export const BOARD_OFFICE_BG =
  '/assets/aistudio/Gemini_Generated_Image_7v0bek7v0bek7v0b_bb081b37.jpg';

export const VICTIM_BAMBANG_PORTRAIT =
  '/assets/aistudio/Korban___Bambang___f870523c.png';

export const SUSPECT_PORTRAITS: Record<SuspectId, string> = {
  suspect_sutardi: '/assets/aistudio/sutardi_fdfe83a5.png',
  suspect_kang_owi: '/assets/aistudio/Kang_Owi_49442071.png',
  suspect_brando: '/assets/aistudio/Brando_451c7d69.png',
};

export const CHARACTER_PORTRAITS: Record<CharacterId, string> = {
  ferdy: '/assets/aistudio/image_f4d815ac.png',
  tear: charTear,
  gheeia: charGheeia,
  lissio: charLissio,
  tegy: charTegy,
};
