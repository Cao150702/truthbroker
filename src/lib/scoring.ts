import type { Review } from '@/types';

// Rule-based fake review detection
// Fast pre-screening before expensive AI analysis

interface FakeDetectionSignals {
  fakePositive: number;
  fakeNegative: number;
  genericPattern: number;
  emotionalExtreme: number;
  lowSubstance: number;
}

const FAKE_POSITIVE_PATTERNS = [
  /非常(专业|负责|靠谱|耐心|细心)/,
  /强烈推荐/,
  /(最好|最棒|最佳)/,
  /百分百(推荐|靠谱)/,
  /完美/,
  /没有任何问题/,
  /非常满意/,
  /superb|excellent|amazing|perfect/i,
];

const FAKE_NEGATIVE_PATTERNS = [
  /骗子/,
  /黑心/,
  /千万别找/,
  /千万不要/,
  /血亏/,
  /坑人/,
  /scam|fraud|thief/i,
];

const GENERIC_PATTERNS = [
  /^.{5,20}$/,
  /不错$/,
  /很好$/,
  /推荐$/,
  /一般$/,
  /还行$/,
  /(态度|服务)(很好|不错|一般|差)/,
];

const EMOTIONAL_EXTREME = [
  /[!！]{4,}/,
  /(太|超级|极其|特别|非常){2,}/,
  /(绝对|一定|必须){2,}/,
];

export function analyzeReviewRules(content: string, score: number): FakeDetectionSignals {
  const lower = content.toLowerCase();

  let fakePositive = 0;
  let fakeNegative = 0;
  let genericPattern = 0;
  let emotionalExtreme = 0;
  let lowSubstance = 0;

  // Fake positive: high score + promotional language
  if (score >= 4) {
    const matches = FAKE_POSITIVE_PATTERNS.filter(p => p.test(content));
    fakePositive = Math.min(1, matches.length * 0.3);
  }

  // Fake negative: low score + attack language
  if (score <= 2) {
    const matches = FAKE_NEGATIVE_PATTERNS.filter(p => p.test(content));
    fakeNegative = Math.min(1, matches.length * 0.35);
  }

  // Generic patterns
  for (const pattern of GENERIC_PATTERNS) {
    if (pattern.test(content.trim())) {
      genericPattern = Math.min(1, genericPattern + 0.4);
    }
  }

  // Emotional extremes
  for (const pattern of EMOTIONAL_EXTREME) {
    if (pattern.test(content)) {
      emotionalExtreme = Math.min(1, emotionalExtreme + 0.35);
    }
  }

  // Low substance: short content with extreme rating
  if (content.length < 20) lowSubstance = 0.4;
  if (content.length < 10) lowSubstance = 0.7;
  if ((score === 5 || score === 1) && content.length < 30) lowSubstance = Math.min(1, lowSubstance + 0.3);

  return { fakePositive, fakeNegative, genericPattern, emotionalExtreme, lowSubstance };
}

export function calculateFakeProbability(signals: FakeDetectionSignals): number {
  return Math.min(1, (
    signals.fakePositive * 0.25 +
    signals.fakeNegative * 0.25 +
    signals.genericPattern * 0.2 +
    signals.emotionalExtreme * 0.15 +
    signals.lowSubstance * 0.15
  ));
}

export function mergeWithAI(
  rules: FakeDetectionSignals,
  ai: { fakeProbability: number; isFake: boolean; signals?: { type: string; detected: boolean; confidence: number }[] }
): { fakeProbability: number; isFake: boolean; credibility: number } {
  const ruleProb = calculateFakeProbability(rules);
  const mergedProb = ruleProb * 0.4 + (ai.fakeProbability ?? 0) * 0.6;
  const isFake = mergedProb > 0.5 || ai.isFake === true;
  const credibility = Math.max(0, Math.min(1, 1 - mergedProb));

  return {
    fakeProbability: Math.round(mergedProb * 100) / 100,
    isFake,
    credibility: Math.round(credibility * 100) / 100,
  };
}
