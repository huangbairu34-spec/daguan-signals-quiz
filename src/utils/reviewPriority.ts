import { UserQuestionProgress } from '../types';

export type ReviewPriorityLevel = 'P0' | 'P1' | 'P2' | 'NEW';

export interface ReviewPriorityInfo {
  level: ReviewPriorityLevel;
  score: number;       // Higher score = should review sooner
  label: string;
  answerCount: number;
  wrongCount: number;
  correctCount: number;
  accuracy: number;    // 0 - 100
  recentTrend: boolean[]; // Last up to 5 attempts (true = correct, false = wrong)
}

/**
 * Computes a deterministic review priority score from a question's full attempt history
 * so the user always knows which questions to review FIRST.
 */
export function getReviewPriority(p?: UserQuestionProgress): ReviewPriorityInfo {
  if (!p || !p.answered) {
    return {
      level: 'NEW',
      score: 10,
      label: '未作答',
      answerCount: 0,
      wrongCount: 0,
      correctCount: 0,
      accuracy: 0,
      recentTrend: []
    };
  }

  const answerCount = Math.max(p.answerCount || 0, 1);
  const wrongCount = p.wrongCount || 0;
  const correctCount =
    typeof p.correctCount === 'number'
      ? p.correctCount
      : Math.max(0, answerCount - wrongCount);
  const accuracy = Math.round((correctCount / answerCount) * 100);
  const recentTrend = (p.attemptHistory || []).slice(-5).map(a => a.isCorrect);

  const now = Date.now();
  const isDueRetest = Boolean(p.isCorrect === false && !p.isMastered && (!p.nextReviewDate || now >= p.nextReviewDate));
  const latestWrong = p.isCorrect === false && !p.isMastered;

  // Calculate priority score (higher = more urgent to review)
  let score = 0;
  if (latestWrong) score += 100;
  if (isDueRetest) score += 40;
  score += wrongCount * 30;
  score += Math.round((100 - accuracy) * 0.5);
  if (p.isFavorite) score += 25;
  if (p.isMastered) score -= 80;

  // Determine human-readable tier
  let level: ReviewPriorityLevel = 'P2';
  let label = '已稳固';

  if (latestWrong || (!p.isMastered && wrongCount >= 2 && accuracy < 65)) {
    level = 'P0';
    label = 'P0 优先复盘';
  } else if (!p.isMastered && (wrongCount >= 1 || p.isFavorite || accuracy < 80)) {
    level = 'P1';
    label = 'P1 建议巩固';
  } else {
    level = 'P2';
    label = 'P2 已稳固';
  }

  return {
    level,
    score,
    label,
    answerCount,
    wrongCount,
    correctCount,
    accuracy,
    recentTrend
  };
}
