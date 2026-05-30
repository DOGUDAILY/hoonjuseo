import React from 'react';
import { ALERT_META } from '../utils/alertLogic';
import { formatVelocity } from '../utils/trendVelocity';

export default function TrendingAlert({ track, alertType, onDismiss }) {
  const meta = ALERT_META[alertType];
  if (!meta?.label) return null;

  return (
    <div
      className={`alert-item${meta.pulse ? ' alert-pulse' : ''}`}
      style={{ background: meta.bg, borderColor: meta.borderColor, color: meta.color }}
    >
      <span style={{ fontWeight: 700, flexShrink: 0 }}>{meta.label}</span>
      <span style={{ fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0 }}>
        {track.title}
      </span>
      <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{track.artist}</span>
      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
        VS&nbsp;<strong style={{ color: meta.color }}>{track.viral_score.toFixed(1)}</strong>
      </span>
      <span
        style={{
          fontSize: 11, fontWeight: 600, flexShrink: 0,
          color: (track.trending_velocity_percent ?? 0) > 0 ? 'var(--green)' : 'var(--red)',
        }}
      >
        {formatVelocity(track.trending_velocity_percent ?? 0)}
      </span>
      <button className="alert-dismiss" onClick={onDismiss} title="알림 닫기">✕</button>
    </div>
  );
}
