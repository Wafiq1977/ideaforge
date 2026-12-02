// IdeaForge - Hybrid AI Recommendation Engine
// Weighted Scoring Model: S = 0.30R + 0.25F + 0.20I + 0.15A + 0.10C
// All values normalized to 0-100 scale.

export const SCORE_WEIGHTS = {
  relevance: 0.3,      // R - Relevance to user needs
  feasibility: 0.25,   // F - Ease of implementation
  impact: 0.2,         // I - Potential impact
  affordability: 0.15, // A - Budget fit
  capability: 0.1,     // C - Match with user capability
} as const;

export const SCORE_LABELS: Record<keyof typeof SCORE_WEIGHTS, { id: string; label: string; desc: string; weight: number }> = {
  relevance: { id: "R", label: "Relevance", desc: "Kesesuaian dengan kebutuhan pengguna", weight: 30 },
  feasibility: { id: "F", label: "Feasibility", desc: "Kemudahan implementasi", weight: 25 },
  impact: { id: "I", label: "Impact", desc: "Potensi dampak", weight: 20 },
  affordability: { id: "A", label: "Affordability", desc: "Kesesuaian biaya", weight: 15 },
  capability: { id: "C", label: "Capability", desc: "Kesesuaian kemampuan pengguna", weight: 10 },
};

export interface IdeaScores {
  relevance: number;
  feasibility: number;
  impact: number;
  affordability: number;
  capability: number;
}

/**
 * Compute the weighted total score using the IdeaForge formula.
 * S = 0.30R + 0.25F + 0.20I + 0.15A + 0.10C
 */
export function computeTotalScore(scores: IdeaScores): number {
  const total =
    scores.relevance * SCORE_WEIGHTS.relevance +
    scores.feasibility * SCORE_WEIGHTS.feasibility +
    scores.impact * SCORE_WEIGHTS.impact +
    scores.affordability * SCORE_WEIGHTS.affordability +
    scores.capability * SCORE_WEIGHTS.capability;
  return Math.round(total * 10) / 10;
}

/**
 * Clamp a value to the 0-100 range and round to nearest integer.
 */
export function clampScore(value: number): number {
  if (Number.isNaN(value)) return 50;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Generate a human-readable explanation for why an idea received its score.
 */
export function explainScore(scores: IdeaScores, total: number): string {
  const parts: string[] = [];
  const entries = Object.entries(scores) as [keyof IdeaScores, number][];

  // Find the strongest dimension
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  if (total >= 85) {
    parts.push("Sangat direkomendasikan");
  } else if (total >= 70) {
    parts.push("Direkomendasikan");
  } else if (total >= 55) {
    parts.push("Cukup layak dipertimbangkan");
  } else {
    parts.push("Perlu evaluasi lebih lanjut");
  }

  parts.push(
    `Kekuatan utama pada ${SCORE_LABELS[strongest[0]].label.toLowerCase()} (${strongest[1]}/100)`
  );

  if (weakest[1] < 60) {
    parts.push(
      `Perlu perhatian pada ${SCORE_LABELS[weakest[0]].label.toLowerCase()} (${weakest[1]}/100)`
    );
  }

  return parts.join(". ");
}

/**
 * Determine a qualitative tier from a numeric total score.
 */
export function scoreTier(total: number): {
  label: string;
  color: string;
  rank: number;
} {
  if (total >= 85) return { label: "Excellent", color: "emerald", rank: 1 };
  if (total >= 70) return { label: "Strong", color: "accent", rank: 2 };
  if (total >= 55) return { label: "Moderate", color: "amber", rank: 3 };
  return { label: "Weak", color: "rose", rank: 4 };
}

/**
 * Rank ideas by total score (descending). Returns a new array.
 */
export function rankIdeas<T extends { totalScore: number }>(ideas: T[]): T[] {
  return [...ideas].sort((a, b) => b.totalScore - a.totalScore);
}
