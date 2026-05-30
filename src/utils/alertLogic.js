import { VIRAL_THRESHOLD, RISING_THRESHOLD } from './viralScore';

export const ALERT_TYPES = {
  NONE:          'none',
  RISING:        'rising',
  VIRAL:         'viral',
  EXPLOSIVE:     'explosive',
  RANKING_SURGE: 'ranking_surge',
};

/**
 * Evaluate the alert status for a track.
 *
 * Priority order (highest first):
 *  1. EXPLOSIVE  — viral AND velocity > 30%
 *  2. RANKING_SURGE — jumped 5+ spots
 *  3. VIRAL      — score ≥ 75
 *  4. RISING     — score ≥ 50
 */
export function evaluateAlert(track) {
  const { viral_score, trending_velocity_percent, ranking, previous_ranking } = track;
  const rankJump = (previous_ranking ?? ranking) - ranking;

  if (viral_score >= VIRAL_THRESHOLD && trending_velocity_percent > 30)
    return ALERT_TYPES.EXPLOSIVE;
  if (rankJump >= 5)
    return ALERT_TYPES.RANKING_SURGE;
  if (viral_score >= VIRAL_THRESHOLD)
    return ALERT_TYPES.VIRAL;
  if (viral_score >= RISING_THRESHOLD)
    return ALERT_TYPES.RISING;
  return ALERT_TYPES.NONE;
}

export const ALERT_META = {
  [ALERT_TYPES.NONE]:  { label: '', color: 'transparent', bg: 'transparent', pulse: false },
  [ALERT_TYPES.RISING]: {
    label: '📈 Rising',
    color: '#58a6ff',
    bg: 'rgba(88,166,255,0.08)',
    borderColor: 'rgba(88,166,255,0.3)',
    pulse: false,
  },
  [ALERT_TYPES.VIRAL]: {
    label: '🔥 Viral',
    color: '#d29922',
    bg: 'rgba(210,153,34,0.08)',
    borderColor: 'rgba(210,153,34,0.35)',
    pulse: true,
  },
  [ALERT_TYPES.EXPLOSIVE]: {
    label: '💥 Explosive',
    color: '#f85149',
    bg: 'rgba(248,81,73,0.08)',
    borderColor: 'rgba(248,81,73,0.35)',
    pulse: true,
  },
  [ALERT_TYPES.RANKING_SURGE]: {
    label: '⚡ Surge',
    color: '#a371f7',
    bg: 'rgba(163,113,247,0.08)',
    borderColor: 'rgba(163,113,247,0.35)',
    pulse: true,
  },
};
