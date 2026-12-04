import type {
  CaseData,
  EvidenceAnalysisState,
  GameConfig,
  SceneData,
  SceneItem,
} from '../types/game';

export function getItemsCountForTier(tierStar: number, config: GameConfig): number {
  const found = config.tiers.find((t) => t.star === tierStar);
  return found ? found.items : config.tiers[0].items;
}

export function getCollectedStoryKeys(
  evidenceStates: Record<string, EvidenceAnalysisState> | undefined,
  caseData: CaseData
): Set<string> {
  const collected = new Set<string>();
  if (!evidenceStates) return collected;
  for (const ev of caseData.evidence) {
    const status = evidenceStates[ev.id]?.status;
    if (status && status !== 'uncollected') {
      collected.add(ev.storyKey);
    }
  }
  return collected;
}

export function selectTargetItemsForTier(
  tierStar: number,
  caseData: CaseData,
  config: GameConfig,
  evidenceStates?: Record<string, EvidenceAnalysisState>,
  sceneId = 'tkp-1'
): SceneItem[] {
  const count = getItemsCountForTier(tierStar, config);
  const targetScene: SceneData = caseData.scenes?.[sceneId] ?? caseData.scene;
  const allItems = targetScene.items;
  const collectedKeys = getCollectedStoryKeys(evidenceStates, caseData);

  // Exclude story evidence items that were already collected in earlier runs
  const uncollectedStoryItems = allItems.filter(
    (item) => Boolean(item.storyKey) && !collectedKeys.has(item.storyKey as string)
  );
  const optionalItems = allItems.filter((item) => !item.storyKey);

  // Shuffle optional items cleanly using Fisher-Yates
  const shuffled = [...optionalItems];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const neededOptional = Math.max(0, count - uncollectedStoryItems.length);
  const selected = [...uncollectedStoryItems, ...shuffled.slice(0, neededOptional)];
  for (let i = selected.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }
  return selected;
}

export function isChapterOneComplete(
  unlockedClueIds: string[],
  caseData: CaseData
): boolean {
  return unlockedClueIds.length >= caseData.clues.length;
}

export interface CheckpointMilestone {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

export const CHAPTER_ONE_CHECKPOINTS: Record<string, CheckpointMilestone> = {
  cp_tkp1_initial: {
    id: 'cp_tkp1_initial',
    label: 'Penyelidikan Awal Ruang Kerja',
    detail: 'Barang bukti awal dari TKP 1 telah diamankan untuk pemeriksaan.',
    weight: 8,
  },
  cp_ev_mayat: {
    id: 'cp_ev_mayat',
    label: 'Hasil Otopsi Korban Terungkap',
    detail: 'Identitas Bambang, senjata benda tumpul, dan saksi Sutardi terungkap.',
    weight: 8,
  },
  cp_ev_cctv: {
    id: 'cp_ev_cctv',
    label: 'Rekaman CCTV Ruang Kerja Pulih',
    detail: 'Ciri fisik pelaku dengan tinggi di atas 170 cm berhasil tercatat.',
    weight: 8,
  },
  cp_ev_dokumen: {
    id: 'cp_ev_dokumen',
    label: 'Berkas Lahan Sawit Terbongkar',
    detail: 'Motif suap antara Kang Owi dan Brando masuk ke daftar penyelidikan.',
    weight: 8,
  },
  cp_talk_suspect_sutardi: {
    id: 'cp_talk_suspect_sutardi',
    label: 'Keterangan Sutardi Diperoleh',
    detail: 'Pengakuan adik korban mengenai ketegangan modal telah dicatat.',
    weight: 4,
  },
  cp_talk_suspect_kang_owi: {
    id: 'cp_talk_suspect_kang_owi',
    label: 'Keterangan Kang Owi Diperoleh',
    detail: 'Pengakuan awal pemilik lahan sawit terkait sengketa bisnis telah dicatat.',
    weight: 4,
  },
  cp_talk_suspect_brando: {
    id: 'cp_talk_suspect_brando',
    label: 'Keterangan Brando & TKP Lahan Sawit',
    detail: 'Pengakuan Brando membuka petunjuk baru menuju lokasi TKP 2: Lahan Sawit.',
    weight: 5,
  },
  cp_tkp2_koper: {
    id: 'cp_tkp2_koper',
    label: 'Koper Lahan Sawit Diamankan',
    detail: 'Koper dari TKP Lahan Sawit berhasil dibawa ke laboratorium untuk diperiksa.',
    weight: 5,
  },
  cp_ev_koper: {
    id: 'cp_ev_koper',
    label: 'Bukti Lahan Ilegal & Robekkan Kertas',
    detail: 'Pelanggaran lahan ilegal Kang Owi terungkap bersama tumpukkan robekkan kertas.',
    weight: 8,
  },
  cp_ev_robekkan_kertas: {
    id: 'cp_ev_robekkan_kertas',
    label: 'Rekonstruksi Kontrak Lama Brando',
    detail: 'Robekkan kertas ternyata perjanjian lama atas nama Brando.',
    weight: 8,
  },
  cp_talk_kang_owi_2: {
    id: 'cp_talk_kang_owi_2',
    label: 'Otopsi Ulang: Pelaku Perokok',
    detail: 'Kang Owi mengaku didesak Bambang dan Dr. Tear menemukan abu rokok di jasad.',
    weight: 8,
  },
  cp_talk_brando_2: {
    id: 'cp_talk_brando_2',
    label: 'TKP Baru Terbuka: Rumah Brando',
    detail: 'Brando terkonfirmasi sebagai perokok dan sempat dilabrak di Rumah Brando.',
    weight: 10,
  },
  cp_tkp3_tongkat: {
    id: 'cp_tkp3_tongkat',
    label: 'Tongkat Bisbol Berdarah Ditemukan',
    detail: 'Tongkat bisbol dengan jejak darah berhasil diamankan dari Rumah Brando.',
    weight: 6,
  },
  cp_ev_tongkat_bisbol: {
    id: 'cp_ev_tongkat_bisbol',
    label: 'Tes DNA & Golongan Darah A+ Terungkap',
    detail: 'Dua DNA teridentifikasi (korban & pelaku bergolongan darah A+). Pelaku siap ditangkap!',
    weight: 8,
  },
  cp_culprit_captured: {
    id: 'cp_culprit_captured',
    label: 'Pelaku Kasus Tertangkap',
    detail: 'Brando terbukti bersalah dan mengakui seluruh kejahatannya.',
    weight: 2,
  },
};

export function calculateCaseProgressPercent(params: {
  postTkpDialogShown: boolean;
  postTkp2DialogShown?: boolean;
  postTkp3DialogShown?: boolean;
  viewedEvidenceResultIds: string[];
  talkedSuspectIds: string[];
  talkedPhase2SuspectIds?: string[];
  smokerClueUnlocked?: boolean;
  tkp3Unlocked?: boolean;
  capturedSuspectId: string | null;
}): number {
  let pct = 0;
  if (params.postTkpDialogShown) pct += CHAPTER_ONE_CHECKPOINTS.cp_tkp1_initial.weight;
  if (params.viewedEvidenceResultIds.includes('ev_mayat')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_ev_mayat.weight;
  }
  if (params.viewedEvidenceResultIds.includes('ev_cctv')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_ev_cctv.weight;
  }
  if (params.viewedEvidenceResultIds.includes('ev_dokumen')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_ev_dokumen.weight;
  }
  if (params.talkedSuspectIds.includes('suspect_sutardi')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_talk_suspect_sutardi.weight;
  }
  if (params.talkedSuspectIds.includes('suspect_kang_owi')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_talk_suspect_kang_owi.weight;
  }
  if (params.talkedSuspectIds.includes('suspect_brando')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_talk_suspect_brando.weight;
  }
  if (params.postTkp2DialogShown) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_tkp2_koper.weight;
  }
  if (params.viewedEvidenceResultIds.includes('ev_koper')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_ev_koper.weight;
  }
  if (params.viewedEvidenceResultIds.includes('ev_robekkan_kertas')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_ev_robekkan_kertas.weight;
  }
  if (params.smokerClueUnlocked || params.talkedPhase2SuspectIds?.includes('suspect_kang_owi')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_talk_kang_owi_2.weight;
  }
  if (params.tkp3Unlocked || params.talkedPhase2SuspectIds?.includes('suspect_brando')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_talk_brando_2.weight;
  }
  if (params.postTkp3DialogShown) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_tkp3_tongkat.weight;
  }
  if (params.viewedEvidenceResultIds.includes('ev_tongkat_bisbol')) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_ev_tongkat_bisbol.weight;
  }
  if (params.capturedSuspectId) {
    pct += CHAPTER_ONE_CHECKPOINTS.cp_culprit_captured.weight;
  }
  return Math.min(100, pct);
}
