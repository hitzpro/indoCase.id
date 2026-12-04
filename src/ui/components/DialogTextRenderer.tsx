import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  AlertTriangle,
  Building2,
  UserRoundSearch,
  Hammer,
  FlaskConical,
  Bone,
  Heart,
  Ruler,
  Trees,
  Banknote,
  TrendingUp,
  Scale,
  Stethoscope,
  Cpu,
  Briefcase,
  Crown,
  Cigarette,
  Droplet,
  Dna,
  Award,
  Gavel,
} from 'lucide-react';
import {
  SCENE_BG_TKP_B,
  SCENE_BG_TKP_C,
  SUSPECT_PORTRAITS,
  VICTIM_BAMBANG_PORTRAIT,
} from '../assets';
import { getSceneSpriteSrc } from './SceneItemSprites';
import { RedPushPin } from './PartialStar';

export type PlaceholderIconKey =
  | 'mapPin'
  | 'alert'
  | 'building'
  | 'userUnknown'
  | 'hammer'
  | 'flask'
  | 'skull'
  | 'heart'
  | 'ruler'
  | 'trees'
  | 'banknote'
  | 'trending'
  | 'scale'
  | 'stethoscope'
  | 'cpu'
  | 'briefcase'
  | 'crown'
  | 'smoker'
  | 'droplet'
  | 'dna'
  | 'award'
  | 'gavel';

export interface DialogPolaroidInfo {
  key: string;
  caption: string;
  imageSrc?: string;
  isSprite?: boolean;
  iconKey?: PlaceholderIconKey;
  iconColorClass?: string;
}

export interface DialogKeywordContext {
  victimKnown: boolean;
}

interface KeywordRule {
  pattern: string;
  colorClass: string;
  getPolaroid: (ctx: DialogKeywordContext) => DialogPolaroidInfo;
}

const KEYWORD_RULES: KeywordRule[] = [
  {
    pattern: 'tongkat bisbol',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'tongkat_bisbol',
      imageSrc: getSceneSpriteSrc('tkp3_pukulan_baseball'),
      caption: 'Tongkat Bisbol',
      isSprite: true,
    }),
  },
  {
    pattern: 'golongan darah A+',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'darah_a_plus',
      iconKey: 'droplet',
      iconColorClass: 'text-rose-400',
      caption: 'Gol. Darah A+',
    }),
  },
  {
    pattern: 'dua profil DNA',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'dna_forensik',
      iconKey: 'dna',
      iconColorClass: 'text-cyan-400',
      caption: '2 Profil DNA',
    }),
  },
  {
    pattern: '2 DNA',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'dna_forensik',
      iconKey: 'dna',
      iconColorClass: 'text-cyan-400',
      caption: '2 DNA Forensik',
    }),
  },
  {
    pattern: 'DNA',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'dna_forensik',
      iconKey: 'dna',
      iconColorClass: 'text-cyan-400',
      caption: 'Uji DNA',
    }),
  },
  {
    pattern: 'jejak darah',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'darah_a_plus',
      iconKey: 'droplet',
      iconColorClass: 'text-rose-400',
      caption: 'Jejak Darah',
    }),
  },
  {
    pattern: 'BERSALAH',
    colorClass: 'text-rose-400 font-extrabold',
    getPolaroid: () => ({
      key: 'bersalah',
      iconKey: 'gavel',
      iconColorClass: 'text-rose-400',
      caption: 'BERSALAH',
    }),
  },
  {
    pattern: 'tahta sang raja',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'raja_sawit',
      iconKey: 'crown',
      iconColorClass: 'text-amber-400',
      caption: 'Tahta Sang Raja',
    }),
  },
  {
    pattern: 'sang raja',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'raja_sawit',
      iconKey: 'crown',
      iconColorClass: 'text-amber-400',
      caption: 'Sang Raja',
    }),
  },
  {
    pattern: 'Inspektur Polisi',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'promosi',
      iconKey: 'award',
      iconColorClass: 'text-amber-400',
      caption: 'Promosi Pangkat',
    }),
  },
  {
    pattern: '2 Bintang',
    colorClass: 'text-emerald-300 font-bold',
    getPolaroid: () => ({
      key: 'case2_stars',
      iconKey: 'award',
      iconColorClass: 'text-amber-400',
      caption: 'Syarat 2 Bintang',
    }),
  },
  {
    pattern: 'tumpukkan robekkan kertas',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'robekkan_kertas',
      imageSrc: getSceneSpriteSrc('tumpukkan_robekkan_kertas'),
      caption: 'Robekkan Kertas',
      isSprite: true,
    }),
  },
  {
    pattern: 'robekkan kertas',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'robekkan_kertas',
      imageSrc: getSceneSpriteSrc('tumpukkan_robekkan_kertas'),
      caption: 'Robekkan Kertas',
      isSprite: true,
    }),
  },
  {
    pattern: 'tumpukkan dokumen',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'dokumen',
      imageSrc: getSceneSpriteSrc('tumpukkan_dokumen'),
      caption: 'Dokumen',
      isSprite: true,
    }),
  },
  {
    pattern: 'kamera CCTV',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'cctv',
      imageSrc: getSceneSpriteSrc('cctv'),
      caption: 'CCTV',
      isSprite: true,
    }),
  },
  {
    pattern: 'sisa jenazah',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'mayat',
      imageSrc: getSceneSpriteSrc('mayat'),
      caption: 'Mayat korban',
      isSprite: true,
    }),
  },
  {
    pattern: 'sisa mayat',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'mayat',
      imageSrc: getSceneSpriteSrc('mayat'),
      caption: 'Mayat korban',
      isSprite: true,
    }),
  },
  {
    pattern: 'abu mayat',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'mayat',
      imageSrc: getSceneSpriteSrc('mayat'),
      caption: 'Mayat korban',
      isSprite: true,
    }),
  },
  {
    pattern: 'mayatnya',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'mayat',
      imageSrc: getSceneSpriteSrc('mayat'),
      caption: 'Mayat korban',
      isSprite: true,
    }),
  },
  {
    pattern: 'mayat',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'mayat',
      imageSrc: getSceneSpriteSrc('mayat'),
      caption: 'Mayat korban',
      isSprite: true,
    }),
  },
  {
    pattern: 'Bambang',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'victim_bambang',
      imageSrc: VICTIM_BAMBANG_PORTRAIT,
      caption: 'Bambang',
    }),
  },
  {
    pattern: 'korban',
    colorClass: 'text-rose-300 font-bold',
    getPolaroid: (ctx) =>
      ctx.victimKnown
        ? {
            key: 'victim_bambang',
            imageSrc: VICTIM_BAMBANG_PORTRAIT,
            caption: 'Bambang',
          }
        : {
            key: 'korban_unknown',
            iconKey: 'userUnknown',
            iconColorClass: 'text-rose-400',
            caption: 'Korban',
          },
  },
  {
    pattern: 'Sutardi',
    colorClass: 'text-emerald-300 font-bold',
    getPolaroid: () => ({
      key: 'suspect_sutardi',
      imageSrc: SUSPECT_PORTRAITS.suspect_sutardi,
      caption: 'Sutardi',
    }),
  },
  {
    pattern: 'Kang Owi',
    colorClass: 'text-emerald-300 font-bold',
    getPolaroid: () => ({
      key: 'suspect_kang_owi',
      imageSrc: SUSPECT_PORTRAITS.suspect_kang_owi,
      caption: 'Kang Owi',
    }),
  },
  {
    pattern: 'Brando',
    colorClass: 'text-emerald-300 font-bold',
    getPolaroid: () => ({
      key: 'suspect_brando',
      imageSrc: SUSPECT_PORTRAITS.suspect_brando,
      caption: 'Brando',
    }),
  },
  {
    pattern: 'CCTV',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'cctv',
      imageSrc: getSceneSpriteSrc('cctv'),
      caption: 'CCTV',
      isSprite: true,
    }),
  },
  {
    pattern: 'benda tumpul',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'benda_tumpul',
      iconKey: 'hammer',
      iconColorClass: 'text-rose-400',
      caption: 'Benda Tumpul',
    }),
  },
  {
    pattern: 'cairan kimia',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'cairan_kimia',
      iconKey: 'flask',
      iconColorClass: 'text-sky-400',
      caption: 'Cairan Kimia',
    }),
  },
  {
    pattern: 'retakan fatal',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'retakan_fatal',
      iconKey: 'skull',
      iconColorClass: 'text-rose-400',
      caption: 'Retakan Fatal',
    }),
  },
  {
    pattern: 'hubungan dekat',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'hubungan_dekat',
      iconKey: 'heart',
      iconColorClass: 'text-rose-400',
      caption: 'Hubungan Dekat',
    }),
  },
  {
    pattern: 'di atas 170 cm',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'tinggi_170',
      iconKey: 'ruler',
      iconColorClass: 'text-amber-400',
      caption: 'Tinggi > 170 cm',
    }),
  },
  {
    pattern: 'lahan sawit ilegal',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'lahan_sawit_ilegal',
      iconKey: 'scale',
      iconColorClass: 'text-rose-400',
      caption: 'Lahan Ilegal',
    }),
  },
  {
    pattern: 'lahan sawit',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'lahan_sawit',
      imageSrc: SCENE_BG_TKP_B,
      caption: 'Lahan Sawit',
    }),
  },
  {
    pattern: 'Rumah Brando',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'rumah_brando',
      imageSrc: SCENE_BG_TKP_C,
      caption: 'Rumah Brando',
    }),
  },
  {
    pattern: 'rumahku',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'rumah_brando',
      imageSrc: SCENE_BG_TKP_C,
      caption: 'Rumah Brando',
    }),
  },
  {
    pattern: 'koper',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'koper',
      imageSrc: getSceneSpriteSrc('koper'),
      caption: 'Koper',
      isSprite: true,
    }),
  },
  {
    pattern: 'abu rokok',
    colorClass: 'text-rose-400 font-bold',
    getPolaroid: () => ({
      key: 'abu_rokok',
      iconKey: 'smoker',
      iconColorClass: 'text-amber-400',
      caption: 'Abu Rokok',
    }),
  },
  {
    pattern: 'Perokok',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'perokok',
      iconKey: 'smoker',
      iconColorClass: 'text-amber-400',
      caption: 'Perokok',
    }),
  },
  {
    pattern: 'merokok',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'perokok',
      iconKey: 'smoker',
      iconColorClass: 'text-amber-400',
      caption: 'Merokok',
    }),
  },
  {
    pattern: 'otopsi ulang',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'dokter_otopsi',
      iconKey: 'stethoscope',
      iconColorClass: 'text-sky-400',
      caption: 'Otopsi Ulang',
    }),
  },
  {
    pattern: 'pengadilan',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'hukum',
      iconKey: 'scale',
      iconColorClass: 'text-amber-400',
      caption: 'Pengadilan',
    }),
  },
  {
    pattern: 'tanam sawit',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'lahan_sawit',
      imageSrc: SCENE_BG_TKP_B,
      caption: 'Lahan Sawit',
    }),
  },
  {
    pattern: 'sahabat',
    colorClass: 'text-rose-300 font-bold',
    getPolaroid: () => ({
      key: 'hubungan_dekat',
      iconKey: 'heart',
      iconColorClass: 'text-rose-400',
      caption: 'Sahabat Dekat',
    }),
  },
  {
    pattern: 'saingan bisnis',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'saingan_bisnis',
      iconKey: 'briefcase',
      iconColorClass: 'text-sky-400',
      caption: 'Saingan Bisnis',
    }),
  },
  {
    pattern: 'miliarder',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'miliarder',
      iconKey: 'banknote',
      iconColorClass: 'text-amber-400',
      caption: 'Miliarder',
    }),
  },
  {
    pattern: 'uang pelicin',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'suap',
      iconKey: 'banknote',
      iconColorClass: 'text-amber-400',
      caption: 'Uang Pelicin',
    }),
  },
  {
    pattern: 'disuap',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'suap',
      iconKey: 'banknote',
      iconColorClass: 'text-amber-400',
      caption: 'Dugaan Suap',
    }),
  },
  {
    pattern: 'jual beli saham',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'saham',
      iconKey: 'trending',
      iconColorClass: 'text-sky-400',
      caption: 'Saham',
    }),
  },
  {
    pattern: 'sahamnya',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'saham',
      iconKey: 'trending',
      iconColorClass: 'text-sky-400',
      caption: 'Saham Sawit',
    }),
  },
  {
    pattern: 'saham',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'saham',
      iconKey: 'trending',
      iconColorClass: 'text-sky-400',
      caption: 'Saham Sawit',
    }),
  },
  {
    pattern: 'Raja',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'raja_sawit',
      iconKey: 'crown',
      iconColorClass: 'text-amber-400',
      caption: 'Raja Sawit',
    }),
  },
  {
    pattern: 'ranah hukum',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'hukum',
      iconKey: 'scale',
      iconColorClass: 'text-amber-400',
      caption: 'Ranah Hukum',
    }),
  },
  {
    pattern: 'dokter otopsi',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'dokter_otopsi',
      iconKey: 'stethoscope',
      iconColorClass: 'text-sky-400',
      caption: 'Dokter Otopsi',
    }),
  },
  {
    pattern: 'pemeriksa teknologi',
    colorClass: 'text-sky-300 font-bold',
    getPolaroid: () => ({
      key: 'pemeriksa_teknologi',
      iconKey: 'cpu',
      iconColorClass: 'text-cyan-400',
      caption: 'Ahli Teknologi',
    }),
  },
  {
    pattern: 'kasus pembunuhan',
    colorClass: 'text-rose-300 font-bold',
    getPolaroid: () => ({
      key: 'kasus_pembunuhan',
      iconKey: 'alert',
      iconColorClass: 'text-rose-400',
      caption: 'Pembunuhan',
    }),
  },
  {
    pattern: 'Kota Bandung',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'kota_bandung',
      iconKey: 'mapPin',
      iconColorClass: 'text-amber-400',
      caption: 'Kota Bandung',
    }),
  },
  {
    pattern: 'ruang kerjanya',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'ruang_kerja',
      iconKey: 'building',
      iconColorClass: 'text-amber-400',
      caption: 'Ruang Kerja',
    }),
  },
  {
    pattern: 'ruang kerja',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'ruang_kerja',
      iconKey: 'building',
      iconColorClass: 'text-amber-400',
      caption: 'Ruang Kerja',
    }),
  },
  {
    pattern: 'TKP',
    colorClass: 'text-amber-300 font-bold',
    getPolaroid: () => ({
      key: 'tkp',
      iconKey: 'mapPin',
      iconColorClass: 'text-rose-400',
      caption: 'TKP',
    }),
  },
];

function renderPlaceholderIcon(iconKey: PlaceholderIconKey, className: string) {
  switch (iconKey) {
    case 'mapPin':
      return <MapPin className={className} />;
    case 'alert':
      return <AlertTriangle className={className} />;
    case 'building':
      return <Building2 className={className} />;
    case 'userUnknown':
      return <UserRoundSearch className={className} />;
    case 'hammer':
      return <Hammer className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'skull':
      return <Bone className={className} />;
    case 'heart':
      return <Heart className={`${className} fill-current`} />;
    case 'ruler':
      return <Ruler className={className} />;
    case 'trees':
      return <Trees className={className} />;
    case 'banknote':
      return <Banknote className={className} />;
    case 'trending':
      return <TrendingUp className={className} />;
    case 'scale':
      return <Scale className={className} />;
    case 'stethoscope':
      return <Stethoscope className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'smoker':
      return <Cigarette className={className} />;
    case 'droplet':
      return <Droplet className={`${className} fill-current`} />;
    case 'dna':
      return <Dna className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'gavel':
      return <Gavel className={className} />;
  }
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const COMBINED_REGEX = new RegExp(
  `\\b(${KEYWORD_RULES.map((r) => escapeRegex(r.pattern)).join('|')})\\b`,
  'gi'
);

interface MatchedSpan {
  start: number;
  end: number;
  colorClass: string;
  polaroid: DialogPolaroidInfo;
}

export interface DialogSegment {
  text: string;
  colorClass?: string;
}

const MAX_CORNER_POLAROIDS = 3;

export function parseDialogVisuals(
  fullText: string,
  typedCount: number,
  ctx: DialogKeywordContext
): {
  segments: DialogSegment[];
  polaroids: DialogPolaroidInfo[];
} {
  const spans: MatchedSpan[] = [];
  COMBINED_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = COMBINED_REGEX.exec(fullText)) !== null) {
    const matchedWord = match[0];
    const lowerWord = matchedWord.toLowerCase();
    const rule = KEYWORD_RULES.find((r) => r.pattern.toLowerCase() === lowerWord);
    if (rule) {
      spans.push({
        start: match.index,
        end: match.index + matchedWord.length,
        colorClass: rule.colorClass,
        polaroid: rule.getPolaroid(ctx),
      });
    }
  }

  const visibleEnd = Math.max(0, Math.min(typedCount, fullText.length));
  const segments: DialogSegment[] = [];
  let cursor = 0;

  for (const span of spans) {
    if (span.start >= visibleEnd) break;
    if (span.start > cursor) {
      segments.push({ text: fullText.slice(cursor, Math.min(span.start, visibleEnd)) });
    }
    const segEnd = Math.min(span.end, visibleEnd);
    if (segEnd > span.start) {
      segments.push({
        text: fullText.slice(span.start, segEnd),
        colorClass: span.colorClass,
      });
    }
    cursor = segEnd;
  }

  if (cursor < visibleEnd) {
    segments.push({ text: fullText.slice(cursor, visibleEnd) });
  }

  const polaroids: DialogPolaroidInfo[] = [];
  const seenKeys = new Set<string>();
  for (const span of spans) {
    const triggerThreshold = Math.min(span.end, span.start + 3);
    if (visibleEnd >= triggerThreshold && !seenKeys.has(span.polaroid.key)) {
      seenKeys.add(span.polaroid.key);
      polaroids.push(span.polaroid);
      if (polaroids.length >= MAX_CORNER_POLAROIDS) break;
    }
  }

  return { segments, polaroids };
}

export const HighlightedDialogText: React.FC<{
  segments: DialogSegment[];
  isTypingDone: boolean;
}> = ({ segments, isTypingDone }) => (
  <>
    {segments.map((seg, idx) =>
      seg.colorClass ? (
        <span key={idx} className={seg.colorClass}>
          {seg.text}
        </span>
      ) : (
        <React.Fragment key={idx}>{seg.text}</React.Fragment>
      )
    )}
    {!isTypingDone && (
      <span className="inline-block w-0.5 h-4 bg-amber-400 ml-0.5 align-middle animate-pulse" />
    )}
  </>
);

const POLAROID_TILTS = ['-rotate-2', 'rotate-1', 'rotate-3'];

export const DialogCornerPolaroids: React.FC<{
  polaroids: DialogPolaroidInfo[];
}> = ({ polaroids }) => (
  <div className="flex items-start justify-end gap-2.5 sm:gap-3 pointer-events-none">
    <AnimatePresence>
      {polaroids.map((polaroid, idx) => (
        <motion.div
          key={polaroid.key}
          initial={{ opacity: 0, scale: 0.78, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: -6 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-24 sm:w-28 bg-[#f8fafc] p-1.5 pb-2 rounded-[3px] shadow-[0_18px_38px_rgba(0,0,0,0.9)] border border-slate-300 shrink-0 ${
            POLAROID_TILTS[idx % POLAROID_TILTS.length]
          }`}
        >
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
            <RedPushPin className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div
            className={`aspect-square w-full overflow-hidden rounded-[2px] bg-slate-900 flex items-center justify-center ${
              polaroid.isSprite ? 'p-2' : ''
            }`}
          >
            {polaroid.imageSrc ? (
              <img
                src={polaroid.imageSrc}
                alt={polaroid.caption}
                referrerPolicy="no-referrer"
                className={
                  polaroid.isSprite
                    ? 'w-full h-full object-contain'
                    : 'w-full h-full object-cover object-top'
                }
              />
            ) : (
              polaroid.iconKey &&
              renderPlaceholderIcon(
                polaroid.iconKey,
                `w-9 h-9 sm:w-10 sm:h-10 ${polaroid.iconColorClass ?? 'text-amber-400'}`
              )
            )}
          </div>
          <p className="mt-1 text-[10px] sm:text-[11px] font-extrabold text-slate-900 text-center leading-tight truncate">
            {polaroid.caption}
          </p>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);
