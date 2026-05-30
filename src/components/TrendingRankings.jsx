import React from 'react';
import { scoreToColor } from '../utils/viralScore';
import { formatVelocity } from '../utils/trendVelocity';
import { evaluateAlert, ALERT_META } from '../utils/alertLogic';

function getRankChange(current, previous) {
  const delta = (previous ?? current) - current;
  if (delta > 0) return { label: `▲${delta}`, cls: 'up' };
  if (delta < 0) return { label: `▼${Math.abs(delta)}`, cls: 'down' };
  return { label: '—', cls: 'same' };
}

export default function TrendingRankings({ tracks, selectedId, onSelect }) {
  return (
    <div className="card" style={{ height: '100%' }}>
      <div className="card-header">
        <span className="card-title">실시간 급상승 랭킹</span>
        <span className="card-badge">TOP 10</span>
      </div>
      <div className="rankings-list">
        {tracks.map((track) => {
          const chg       = getRankChange(track.ranking, track.previous_ranking);
          const alertMeta = ALERT_META[evaluateAlert(track)];
          const velPct    = track.trending_velocity_percent ?? 0;
          const velDir    = velPct > 0.5 ? 'up' : velPct < -0.5 ? 'down' : 'stable';
          const color     = scoreToColor(track.viral_score);
          return (
            <div
              key={track.id}
              className={`rank-row${track.id === selectedId ? ' selected' : ''}`}
              onClick={() => onSelect(track.id)}
            >
              <span className={`rank-number${track.ranking <= 3 ? ' top3' : ''}`}>
                {track.ranking}
              </span>
              <span className={`rank-change ${chg.cls}`}>{chg.label}</span>
              <div className="rank-info">
                <div className="rank-title">{track.title}</div>
                <div className="rank-artist">{track.artist}</div>
                <div className="rank-score-bar">
                  <div
                    className="rank-score-fill"
                    style={{ width: `${track.viral_score}%`, background: color }}
                  />
                </div>
              </div>
              <div className="rank-score-col">
                <div className="rank-score-value" style={{ color }}>
                  {track.viral_score.toFixed(1)}
                </div>
                <div className={`rank-velocity ${velDir}`}>
                  {formatVelocity(velPct)}
                </div>
                {alertMeta?.label && (
                  <div style={{ fontSize: 9, color: alertMeta.color, marginTop: 2, whiteSpace: 'nowrap' }}>
                    {alertMeta.label}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
