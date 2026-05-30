import { normalizePlatformMetrics } from './normalization';

/**
 * Viral Score Formula
 * ─────────────────────────────────────────────────────────────────
 * VS = (0.40 × norm_views + 0.35 × norm_shares + 0.25 × norm_mentions)
 *      × 100
 *      × velocity_multiplier   ← clamped to [0.5, 2.0]
 *
 * Rationale:
 *  - Views  (40%): broadest reach signal
 *  - Shares (35%): active propagation — strongest viral indicator
 *  - Mentions(25%): cultural conversation depth
 *  - Velocity multiplier: amplifies accelerating content,
 *    dampens content losing momentum
 * ─────────────────────────────────────────────────────────────────
 */
export const WEIGHTS = { views: 0.40, shares: 0.35, mentions: 0.25 };
export const VIRAL_THRESHOLD  = 75;
export const RISING_THRESHOLD = 50;

export function calculateViralScore(normalizedPlatformData, velocityMultiplier = 1.0) {
  const base =
    WEIGHTS.views    * (normalizedPlatformData.views_normalized    ?? 0) +
    WEIGHTS.shares   * (normalizedPlatformData.shares_normalized   ?? 0) +
    WEIGHTS.mentions * (normalizedPlatformData.mentions_normalized ?? 0);

  const multiplier = Math.min(2.0, Math.max(0.5, velocityMultiplier));
  return Math.min(100, Math.round(base * 100 * multiplier * 10) / 10);
}

export function getCompositeScore(track, activePlatforms = ['youtube', 'tiktok', 'instagram']) {
  const selected = {};
  activePlatforms.forEach((p) => {
    if (track.platforms[p]) selected[p] = track.platforms[p];
  });
  if (!Object.keys(selected).length) return 0;

  const normalized = normalizePlatformMetrics(selected);
  const velocityMult = 1 + (track.trending_velocity_percent ?? 0) / 200;
  const scores = Object.values(normalized).map((pd) =>
    calculateViralScore(pd, velocityMult)
  );
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
}

export function scoreToColor(score) {
  if (score >= VIRAL_THRESHOLD)  return '#f85149';
  if (score >= RISING_THRESHOLD) return '#d29922';
  return '#3fb950';
}
