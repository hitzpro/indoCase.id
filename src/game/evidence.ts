import type {
  CaseData,
  EvidenceAnalysisState,
  GameConfig,
} from '../types/game';
import { spendStars } from './stars';

export function createInitialEvidenceStates(
  caseData: CaseData
): Record<string, EvidenceAnalysisState> {
  const map: Record<string, EvidenceAnalysisState> = {};
  for (const item of caseData.evidence) {
    map[item.id] = {
      status: 'uncollected',
      startedAt: null,
      completesAt: null,
    };
  }
  return map;
}

export function collectEvidenceByStoryKeys(
  states: Record<string, EvidenceAnalysisState>,
  storyKeys: string[],
  caseData: CaseData
): {
  nextStates: Record<string, EvidenceAnalysisState>;
  newlyCollectedIds: string[];
} {
  const nextStates = { ...states };
  const newlyCollectedIds: string[] = [];

  for (const ev of caseData.evidence) {
    if (storyKeys.includes(ev.storyKey)) {
      const prev = nextStates[ev.id];
      if (!prev || prev.status === 'uncollected') {
        nextStates[ev.id] = {
          status: 'collected',
          startedAt: null,
          completesAt: null,
        };
        newlyCollectedIds.push(ev.id);
      }
    }
  }

  return { nextStates, newlyCollectedIds };
}

export function startEvidenceAnalysis(
  states: Record<string, EvidenceAnalysisState>,
  evidenceId: string,
  currentStars: number,
  now: number,
  caseData: CaseData,
  config: GameConfig
): {
  ok: boolean;
  reason?: 'not_found' | 'not_collected' | 'insufficient_stars';
  nextStars: number;
  nextStates: Record<string, EvidenceAnalysisState>;
} {
  const evidence = caseData.evidence.find((e) => e.id === evidenceId);
  if (!evidence) {
    return { ok: false, reason: 'not_found', nextStars: currentStars, nextStates: states };
  }

  const current = states[evidenceId];
  if (!current || current.status !== 'collected') {
    return {
      ok: false,
      reason: 'not_collected',
      nextStars: currentStars,
      nextStates: states,
    };
  }

  const spend = spendStars(currentStars, evidence.starCost);
  if (!spend.ok) {
    return {
      ok: false,
      reason: 'insufficient_stars',
      nextStars: currentStars,
      nextStates: states,
    };
  }

  const nextStates: Record<string, EvidenceAnalysisState> = {
    ...states,
    [evidenceId]: {
      status: 'analyzing',
      startedAt: now,
      completesAt: now + config.analysisMs,
    },
  };

  return {
    ok: true,
    nextStars: spend.remainingStars,
    nextStates,
  };
}

export function resolveCompletedAnalyses(
  states: Record<string, EvidenceAnalysisState>,
  unlockedClueIds: string[],
  now: number,
  caseData: CaseData,
  forceAll = false
): {
  nextStates: Record<string, EvidenceAnalysisState>;
  nextUnlockedClueIds: string[];
  newlyUnlockedClueIds: string[];
} {
  const nextStates = { ...states };
  const clueSet = new Set(unlockedClueIds);
  const newlyUnlockedClueIds: string[] = [];

  for (const ev of caseData.evidence) {
    const st = nextStates[ev.id];
    if (st && st.status === 'analyzing') {
      const done = forceAll || (st.completesAt !== null && now >= st.completesAt);
      if (done) {
        nextStates[ev.id] = {
          status: 'analyzed',
          startedAt: st.startedAt,
          completesAt: st.completesAt,
        };
        if (!clueSet.has(ev.clueId)) {
          clueSet.add(ev.clueId);
          newlyUnlockedClueIds.push(ev.clueId);
        }
      }
    }
  }

  return {
    nextStates,
    nextUnlockedClueIds: Array.from(clueSet),
    newlyUnlockedClueIds,
  };
}
