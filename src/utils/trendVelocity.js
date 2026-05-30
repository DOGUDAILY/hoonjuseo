/**
 * Trending Velocity (Viral Momentum)
 * ─────────────────────────────────────────────────────────────────
 * Velocity % = ((current - previous) / previous) × 100
 *
 * Velocity Multiplier maps the % into the [0.5, 2.0] range:
 *   multiplier = clamp(1 + velocity_pct / 200, 0.5, 2.0)
 *
 * Python equivalent:
 *   def velocity_pct(current, previous):
 *       if not previous: return 0
 *       return round((current - previous) / previous * 100, 1)
 * ─────────────────────────────────────────────────────────────────
 */

export function calcVelocityPercent(current, previous) {
  if (!previous || previous === 0) return 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function velocityToMultiplier(pct) {
  return Math.min(2.0, Math.max(0.5, 1 + pct / 200));
}

export function computeTrackVelocity(history) {
  if (!history || history.length < 2) {
    return { percent: 0, multiplier: 1.0, direction: 'stable' };
  }
  const current  = history[history.length - 1].viral_score;
  const previous = history[history.length - 2].viral_score;
  const percent  = calcVelocityPercent(current, previous);
  return {
    percent,
    multiplier: velocityToMultiplier(percent),
    direction: percent > 0.5 ? 'up' : percent < -0.5 ? 'down' : 'stable',
  };
}

export function formatVelocity(pct) {
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

export function velocityLabel(direction) {
  return direction === 'up' ? '▲' : direction === 'down' ? '▼' : '─';
}
