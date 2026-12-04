import React from 'react';
import antiSeranggaPreview from '../../assets/previews/anti_serangga.png';
import catHitamPreview from '../../assets/previews/cat_hitam.png';
import cicakPreview from '../../assets/previews/cicak.png';
import kecoaPreview from '../../assets/previews/kecoa.png';
import kurawalPreview from '../../assets/previews/kurawal.png';
import laptopPreview from '../../assets/previews/laptop.png';
import larutanKimiaPreview from '../../assets/previews/larutan_kimia.png';
import lebahPreview from '../../assets/previews/lebah.png';
import mainanPreview from '../../assets/previews/mainan.png';
import mayatFullPreview from '../../assets/previews/mayat_full.png';
import monsterPreview from '../../assets/previews/monster.png';
import panciPreview from '../../assets/previews/panci.png';
import retakkanPreview from '../../assets/previews/retakkan.png';
import rokokPreview from '../../assets/previews/rokok.png';
import tandaPeringatanPreview from '../../assets/previews/tanda_peringatan.png';

// TKP 2 (Lahan Sawit) cropped transparent previews
import anakPanahPreview from '../../assets/previews/tkp2/anak_panah.png';
import bekasCakaranPreview from '../../assets/previews/tkp2/bekas_cakaran.png';
import burungPreview from '../../assets/previews/tkp2/burung.png';
import dayungPreview from '../../assets/previews/tkp2/dayung.png';
import godzilaPreview from '../../assets/previews/tkp2/godzila.png';
import hantuPreview from '../../assets/previews/tkp2/hantu.png';
import hpPreview from '../../assets/previews/tkp2/hp.png';
import jaringLabaLabaPreview from '../../assets/previews/tkp2/jaring_laba_laba.png';
import jeepPreview from '../../assets/previews/tkp2/jeep.png';
import jejakKakiPreview from '../../assets/previews/tkp2/jejak_kaki.png';
import kalengPreview from '../../assets/previews/tkp2/kaleng.png';
import kapakPreview from '../../assets/previews/tkp2/kapak.png';
import kelapaPreview from '../../assets/previews/tkp2/kelapa.png';
import koperPreview from '../../assets/previews/tkp2/koper.png';
import kursiPreview from '../../assets/previews/tkp2/kursi.png';
import layanganPreview from '../../assets/previews/tkp2/layangan.png';
import monyetPreview from '../../assets/previews/tkp2/monyet.png';
import motorPreview from '../../assets/previews/tkp2/motor.png';
import papanKayuPreview from '../../assets/previews/tkp2/papan_kayu.png';
import papanPeringatanPreview from '../../assets/previews/tkp2/papan_peringatan.png';
import papanSelancarPreview from '../../assets/previews/tkp2/papan_selancar.png';
import pizzaPreview from '../../assets/previews/tkp2/pizza.png';
import shotgunPreview from '../../assets/previews/tkp2/shotgun.png';
import skeletonPreview from '../../assets/previews/tkp2/skeleton.png';
import taliPreview from '../../assets/previews/tkp2/tali.png';
import tongPreview from '../../assets/previews/tkp2/tong.png';
import uangPreview from '../../assets/previews/tkp2/uang.png';
import ularPreview from '../../assets/previews/tkp2/ular.png';
import zeppelinPreview from '../../assets/previews/tkp2/zeppelin.png';
import zombiePreview from '../../assets/previews/tkp2/zombie.png';
import robekkanKertasPreview from '../../assets/previews/tkp2/tumpukkan_robekkan_kertas.png';

// TKP 3 (Rumah Brando) cropped transparent previews
import tkp3AsapPreview from '../../assets/previews/tkp3/asap.png';
import tkp3AyamPedasPreview from '../../assets/previews/tkp3/ayam_pedas.png';
import tkp3BatuPreview from '../../assets/previews/tkp3/batu.png';
import tkp3BunglonPreview from '../../assets/previews/tkp3/bunglon.png';
import tkp3CairanCokelatPreview from '../../assets/previews/tkp3/cairan_cokelat.png';
import tkp3CoretanPreview from '../../assets/previews/tkp3/coretan.png';
import tkp3JamPreview from '../../assets/previews/tkp3/jam.png';
import tkp3KelabangPreview from '../../assets/previews/tkp3/kelabang.png';
import tkp3KendiPreview from '../../assets/previews/tkp3/kendi.png';
import tkp3KursiPreview from '../../assets/previews/tkp3/kursi.png';
import tkp3LabaLabaPreview from '../../assets/previews/tkp3/laba_laba.png';
import tkp3LampionPreview from '../../assets/previews/tkp3/lampion.png';
import tkp3MejaPreview from '../../assets/previews/tkp3/meja.png';
import tkp3MonsterPreview from '../../assets/previews/tkp3/monster.png';
import tkp3PancinganPreview from '../../assets/previews/tkp3/pancingan.png';
import tkp3PapanSelancarPreview from '../../assets/previews/tkp3/papan_selancar.png';
import tkp3PapperBagPreview from '../../assets/previews/tkp3/papper_bag.png';
import tkp3PukulanBaseballPreview from '../../assets/previews/tkp3/pukulan_baseball.png';
import tkp3RoketPreview from '../../assets/previews/tkp3/roket.png';
import tkp3SepatuPreview from '../../assets/previews/tkp3/sepatu.png';
import tkp3SepedaPreview from '../../assets/previews/tkp3/sepeda.png';
import tkp3SerigalaPreview from '../../assets/previews/tkp3/serigala.png';
import tkp3SiluetPreview from '../../assets/previews/tkp3/siluet.png';
import tkp3TaliPreview from '../../assets/previews/tkp3/tali.png';
import tkp3TengkorakPreview from '../../assets/previews/tkp3/tengkorak.png';
import tkp3TentakelPreview from '../../assets/previews/tkp3/tentakel.png';
import tkp3TrafficLightPreview from '../../assets/previews/tkp3/traffic_light.png';

// Full 16:9 (1280x720 / 1280x716) pixel-aligned scene overlays
export const SCENE_OVERLAY_IMAGES: Record<string, string> = {
  // TKP 1
  amplop: '/assets/aistudio/amplop_fix_a6f267f6.png',
  boneka_rusia: '/assets/aistudio/boneka_rusia_fix_3133d776.png',
  cctv: '/assets/aistudio/cctv_fix_94544db7.png',
  garpu_dan_sendok: '/assets/aistudio/garpu_dan_sendok_fix_45ea0cd1.png',
  jam_dinding: '/assets/aistudio/jam_dinding_fix_64f54b9a.png',
  koin: '/assets/aistudio/koin_fix_6bdd68b8.png',
  kucing: '/assets/aistudio/kucing_fix_83cc8828.png',
  tumpahan_oli: '/assets/aistudio/tumpahan_oli_fix_f95bd452.png',
  anti_serangga: '/assets/aistudio/anti_serangga_24762535.png',
  cat_hitam: '/assets/aistudio/cat_hitam_9cb15bc9.png',
  cicak: '/assets/aistudio/cicak_c432604f.png',
  kecoa: '/assets/aistudio/kecoa_0bdf002c.png',
  kurawal: '/assets/aistudio/kurawal_73635d3c.png',
  laptop: '/assets/aistudio/laptop_1a8f392d.png',
  larutan_kimia: '/assets/aistudio/larutan_kimia_a1deb4d3.png',
  lebah: '/assets/aistudio/lebah_c16ff276.png',
  mainan: '/assets/aistudio/mainan_889e3268.png',
  monster: '/assets/aistudio/monster_4228557a.png',
  panci: '/assets/aistudio/panci_03fc1ec6.png',
  retakkan: '/assets/aistudio/retakkan_d4549218.png',
  rokok: '/assets/aistudio/rokok_7e0673de.png',
  tanda_peringatan: '/assets/aistudio/tanda_peringatan_57930ab7.png',
  tumpukkan_dokumen: '/assets/aistudio/tumpukkan_dokumen_9277f076.png',
  mayat: '/assets/aistudio/mayat_d2c6561b.png',

  // TKP 2 (Lahan Sawit)
  anak_panah: '/assets/aistudio/anak_panah_2b01686a.png',
  bekas_cakaran: '/assets/aistudio/bekas_cakaran_aa02195d.png',
  burung: '/assets/aistudio/burung_1b6f5ee9.png',
  dayung: '/assets/aistudio/dayung_5f027824.png',
  godzila: '/assets/aistudio/godzila_077efb0a.png',
  hantu: '/assets/aistudio/hantu_af4d9535.png',
  hp: '/assets/aistudio/hp_bae2ef1c.png',
  jaring_laba_laba: '/assets/aistudio/jaring_laba_laba_566f8bb5.png',
  jeep: '/assets/aistudio/jeep_08448e00.png',
  jejak_kaki: '/assets/aistudio/jejak_kaki_d23102bd.png',
  kaleng: '/assets/aistudio/kaleng_6baa2dad.png',
  kapak: '/assets/aistudio/kapak_372ae891.png',
  kelapa: '/assets/aistudio/kelapa_094fc477.png',
  koper: '/assets/aistudio/koper_42afb494.png',
  kursi: '/assets/aistudio/kursi_9299dcaa.png',
  layangan: '/assets/aistudio/layangan_b38c94e9.png',
  monyet: '/assets/aistudio/monyet_17697b63.png',
  motor: '/assets/aistudio/motor_07f3cb67.png',
  papan_kayu: '/assets/aistudio/papan_kayu_1fb15154.png',
  papan_peringatan: '/assets/aistudio/papan_peringatan_39a4c2d3.png',
  papan_selancar: '/assets/aistudio/papan_selancar_fed136c5.png',
  pizza: '/assets/aistudio/pizza_8ff6dad6.png',
  shotgun: '/assets/aistudio/shotgun_b8f8c8b3.png',
  skeleton: '/assets/aistudio/skeleton_0ffacbfc.png',
  tali: '/assets/aistudio/tali_10a05861.png',
  tong: '/assets/aistudio/tong_f9aa20ae.png',
  uang: '/assets/aistudio/uang_94f909bf.png',
  ular: '/assets/aistudio/ular_b30a70be.png',
  zeppelin: '/assets/aistudio/zeppelin_e6dfc4a8.png',
  zombie: '/assets/aistudio/zombie_cc3f8fc5.png',

  // TKP 3 (Rumah Brando)
  tkp3_asap: '/assets/aistudio/asap_83f8f285.png',
  tkp3_ayam_pedas: '/assets/aistudio/ayam_pedas_7e1cd502.png',
  tkp3_batu: '/assets/aistudio/batu_5b0b388a.png',
  tkp3_bunglon: '/assets/aistudio/bunglon_88ebc4f6.png',
  tkp3_cairan_cokelat: '/assets/aistudio/cairan_cokelat_3c53465c.png',
  tkp3_coretan: '/assets/aistudio/coretan_e2128bd4.png',
  tkp3_jam: '/assets/aistudio/jam_e7fcc984.png',
  tkp3_kelabang: '/assets/aistudio/kelabang_2981258f.png',
  tkp3_kendi: '/assets/aistudio/kendi_db9f13c8.png',
  tkp3_kursi: '/assets/aistudio/kursi_eeabdd74.png',
  tkp3_laba_laba: '/assets/aistudio/laba_laba_2315d102.png',
  tkp3_lampion: '/assets/aistudio/lampion_e18bbc7b.png',
  tkp3_meja: '/assets/aistudio/meja_3ce4a9e8.png',
  tkp3_monster: '/assets/aistudio/monster_e203b3ee.png',
  tkp3_pancingan: '/assets/aistudio/pancingan_2a012f3c.png',
  tkp3_papan_selancar: '/assets/aistudio/papan_selancar_2ce8769f.png',
  tkp3_papper_bag: '/assets/aistudio/papper_bag_9046ac55.png',
  tkp3_pukulan_baseball: '/assets/aistudio/pukulan_baseball_73f75754.png',
  tkp3_roket: '/assets/aistudio/roket_420b2ff1.png',
  tkp3_sepatu: '/assets/aistudio/sepatu_9fe74913.png',
  tkp3_sepeda: '/assets/aistudio/sepeda_fc824b22.png',
  tkp3_serigala: '/assets/aistudio/serigala_3bf8b626.png',
  tkp3_siluet: '/assets/aistudio/siluet_cb5f9669.png',
  tkp3_tali: '/assets/aistudio/tali_3f6ab55d.png',
  tkp3_tengkorak: '/assets/aistudio/tengkorak_b22a97fb.png',
  tkp3_tentakel: '/assets/aistudio/tentakel_8e8bbb45.png',
  tkp3_traffic_light: '/assets/aistudio/traffic_light_86da6933.png',
};

// Standalone tight transparent sprites for hover previews, modals, evidence cards, and lab UI
export const SCENE_SPRITE_IMAGES: Record<string, string> = {
  // TKP 1
  amplop: '/assets/aistudio/envelope_ae1cd387.png',
  boneka_rusia: '/assets/aistudio/pngegg__3__c75f76cf.png',
  cctv: '/assets/aistudio/pngkey.com-video-camera-png-221426_17134077.png',
  garpu_dan_sendok: '/assets/aistudio/pngegg__2__9a6082b4.png',
  jam_dinding: '/assets/aistudio/clock_9fac4522.png',
  koin: '/assets/aistudio/pngegg_19a1e353.png',
  kucing: '/assets/aistudio/cat_7b35bcee.png',
  tumpahan_oli: '/assets/aistudio/pngegg__1__a115eb26.png',
  anti_serangga: antiSeranggaPreview,
  cat_hitam: catHitamPreview,
  cicak: cicakPreview,
  kecoa: kecoaPreview,
  kurawal: kurawalPreview,
  laptop: laptopPreview,
  larutan_kimia: larutanKimiaPreview,
  lebah: lebahPreview,
  mainan: mainanPreview,
  monster: monsterPreview,
  panci: panciPreview,
  retakkan: retakkanPreview,
  rokok: rokokPreview,
  tanda_peringatan: tandaPeringatanPreview,
  tumpukkan_dokumen: '/assets/aistudio/tumpukkan_dokumen_95e618d4.png',
  mayat: mayatFullPreview,

  // TKP 2 (Lahan Sawit) & Lab follow-up
  anak_panah: anakPanahPreview,
  bekas_cakaran: bekasCakaranPreview,
  burung: burungPreview,
  dayung: dayungPreview,
  godzila: godzilaPreview,
  hantu: hantuPreview,
  hp: hpPreview,
  jaring_laba_laba: jaringLabaLabaPreview,
  jeep: jeepPreview,
  jejak_kaki: jejakKakiPreview,
  kaleng: kalengPreview,
  kapak: kapakPreview,
  kelapa: kelapaPreview,
  koper: koperPreview,
  kursi: kursiPreview,
  layangan: layanganPreview,
  monyet: monyetPreview,
  motor: motorPreview,
  papan_kayu: papanKayuPreview,
  papan_peringatan: papanPeringatanPreview,
  papan_selancar: papanSelancarPreview,
  pizza: pizzaPreview,
  shotgun: shotgunPreview,
  skeleton: skeletonPreview,
  tali: taliPreview,
  tong: tongPreview,
  uang: uangPreview,
  ular: ularPreview,
  zeppelin: zeppelinPreview,
  zombie: zombiePreview,
  tumpukkan_robekkan_kertas: robekkanKertasPreview,

  // TKP 3 (Rumah Brando)
  tkp3_asap: tkp3AsapPreview,
  tkp3_ayam_pedas: tkp3AyamPedasPreview,
  tkp3_batu: tkp3BatuPreview,
  tkp3_bunglon: tkp3BunglonPreview,
  tkp3_cairan_cokelat: tkp3CairanCokelatPreview,
  tkp3_coretan: tkp3CoretanPreview,
  tkp3_jam: tkp3JamPreview,
  tkp3_kelabang: tkp3KelabangPreview,
  tkp3_kendi: tkp3KendiPreview,
  tkp3_kursi: tkp3KursiPreview,
  tkp3_laba_laba: tkp3LabaLabaPreview,
  tkp3_lampion: tkp3LampionPreview,
  tkp3_meja: tkp3MejaPreview,
  tkp3_monster: tkp3MonsterPreview,
  tkp3_pancingan: tkp3PancinganPreview,
  tkp3_papan_selancar: tkp3PapanSelancarPreview,
  tkp3_papper_bag: tkp3PapperBagPreview,
  tkp3_pukulan_baseball: tkp3PukulanBaseballPreview,
  tkp3_roket: tkp3RoketPreview,
  tkp3_sepatu: tkp3SepatuPreview,
  tkp3_sepeda: tkp3SepedaPreview,
  tkp3_serigala: tkp3SerigalaPreview,
  tkp3_siluet: tkp3SiluetPreview,
  tkp3_tali: tkp3TaliPreview,
  tkp3_tengkorak: tkp3TengkorakPreview,
  tkp3_tentakel: tkp3TentakelPreview,
  tkp3_traffic_light: tkp3TrafficLightPreview,
};

export const ALL_SCENE_IMAGE_URLS: string[] = Array.from(
  new Set([
    ...Object.values(SCENE_OVERLAY_IMAGES),
    ...Object.values(SCENE_SPRITE_IMAGES),
  ])
);

export function getSceneOverlaySrc(spriteKey: string): string {
  return SCENE_OVERLAY_IMAGES[spriteKey] ?? SCENE_OVERLAY_IMAGES.cctv;
}

export function getSceneSpriteSrc(spriteKey: string): string {
  return SCENE_SPRITE_IMAGES[spriteKey] ?? SCENE_SPRITE_IMAGES.cctv;
}

interface SpriteProps {
  spriteKey: string;
  className?: string;
}

const DARK_SILHOUETTE_KEYS = new Set([
  'garpu_dan_sendok',
  'cat_hitam',
  'kurawal',
  'retakkan',
  'bekas_cakaran',
  'jejak_kaki',
  'tkp3_cairan_cokelat',
  'tkp3_coretan',
  'tkp3_kursi',
  'tkp3_laba_laba',
  'tkp3_monster',
  'tkp3_siluet',
]);

export const SceneItemSprite: React.FC<SpriteProps> = ({
  spriteKey,
  className = 'w-full h-full',
}) => {
  const src = getSceneSpriteSrc(spriteKey);
  const needsLightContrast = DARK_SILHOUETTE_KEYS.has(spriteKey);
  return (
    <img
      src={src}
      alt={spriteKey}
      draggable={false}
      style={
        needsLightContrast
          ? { filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.75))' }
          : undefined
      }
      className={`${className} object-contain pointer-events-none select-none`}
    />
  );
};

export const SuspectAvatarSvg: React.FC<{
  suspectId: string;
  color: string;
  initials: string;
}> = ({ suspectId, color, initials }) => {
  const hairStyle =
    suspectId === 'suspect_laras'
      ? 'M32 48 C32 22 68 22 68 48 L72 68 L28 68 Z'
      : suspectId === 'suspect_bagus'
        ? 'M34 42 C36 26 64 26 66 42 L64 34 C54 28 46 28 36 34 Z'
        : 'M33 44 C33 24 67 24 67 44 L63 32 L37 32 Z';

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-label={initials}>
      <defs>
        <linearGradient id={`bg-${suspectId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="12" fill={`url(#bg-${suspectId})`} />
      <path d="M18 100 C20 74 34 68 50 68 C66 68 80 74 82 100 Z" fill="#1e293b" stroke={color} strokeWidth="1.5" />
      <path d="M42 68 L50 84 L58 68" fill="#f8fafc" opacity="0.85" />
      <rect x="44" y="56" width="12" height="14" rx="4" fill="#d4a373" />
      <ellipse cx="50" cy="45" rx="15" ry="18" fill="#ddb892" />
      <path d={hairStyle} fill="#1c1917" />
      <line x1="41" y1="41" x2="46" y2="41" stroke="#1c1917" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="54" y1="41" x2="59" y2="41" stroke="#1c1917" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="43.5" cy="44" r="1.8" fill="#0f172a" />
      <circle cx="56.5" cy="44" r="1.8" fill="#0f172a" />
      <path d="M45 53 Q50 55 55 53" fill="none" stroke="#7f5539" strokeWidth="1.5" strokeLinecap="round" />
      {suspectId === 'suspect_bagus' && (
        <g stroke="#cbd5e1" strokeWidth="1.3" fill="none">
          <rect x="39" y="41" width="9" height="6" rx="1.5" />
          <rect x="52" y="41" width="9" height="6" rx="1.5" />
          <line x1="48" y1="44" x2="52" y2="44" />
        </g>
      )}
    </svg>
  );
};

export const DetectiveAvatarSvg: React.FC<{ name: string }> = ({ name }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full" aria-label={name || 'Detektif'}>
    <defs>
      <linearGradient id="playerBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#d97706" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="10" fill="url(#playerBg)" />
    <path d="M16 100 C18 72 34 66 50 66 C66 66 82 72 84 100 Z" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
    <path d="M40 66 L50 86 L60 66" fill="#e2e8f0" />
    <path d="M47 68 L50 86 L53 68" fill="#b45309" />
    <rect x="44" y="54" width="12" height="14" rx="4" fill="#d4a373" />
    <ellipse cx="50" cy="43" rx="14" ry="17" fill="#ddb892" />
    <path d="M34 40 C34 22 66 22 66 40 C60 30 40 30 34 40 Z" fill="#0f172a" />
    <circle cx="44" cy="43" r="1.8" fill="#0f172a" />
    <circle cx="56" cy="43" r="1.8" fill="#0f172a" />
    <path d="M45 51 Q50 54 55 51" fill="none" stroke="#7f5539" strokeWidth="1.5" strokeLinecap="round" />
    <polygon points="73,74 79,78 77,85 69,85 67,78" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
  </svg>
);
