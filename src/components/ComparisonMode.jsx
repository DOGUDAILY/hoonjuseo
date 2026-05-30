import React from 'react';
import { PLATFORM_COLORS, PLATFORM_LABELS } from '../data/mockData';
import { scoreToColor } from '../utils/viralScore';
import { formatVelocity } from '../utils/trendVelocity';

function fmtNum(n) {
  if (n >= 1e8) return `${(n / 1e8).toFixed(1)}억`;
  if (n >= 1e4) return `${Math.floor(n / 1e4)}만`;
  return n.toLocaleString();
}

function timeAgo(isoStr) {
  try {
    const diff = Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000);
    if (diff < 60)   return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  } catch { return '—'; }
}

function MetricBar({ label, valueA, valueB, formatter, colorA, colorB }) {
  const max = Math.max(valueA, valueB, 1);
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 56, textAlign: 'right', fontSize: 11, fontWeight: 700, color: colorA }}>
          {formatter(valueA)}
        </span>
        <div style={{ flex: 1, display: 'flex', height: 8, gap: 2 }}>
          <div style={{
            flex: valueA / max, background: colorA,
            borderRadius: '4px 2px 2px 4px', transition: 'flex 0.4s ease', opacity: 0.85,
          }} />
          <div style={{ width: 2, background: 'var(--border)', flexShrink: 0 }} />
          <div style={{
            flex: valueB / max, background: colorB,
            borderRadius: '2px 4px 4px 2px', transition: 'flex 0.4s ease', opacity: 0.85,
          }} />
        </div>
        <span style={{ width: 56, fontSize: 11, fontWeight: 700, color: colorB }}>
          {formatter(valueB)}
        </span>
      </div>
    </div>
  );
}

function TrackCard({ track, label, color, tracks, trackId, setTrackId, activePlatforms, isWinner }) {
  return (
    <div
      className="comparison-card"
      style={isWinner ? { borderColor: `${color}55`, boxShadow: `0 0 24px ${color}10` } : {}}
    >
      <div className="comparison-header">
        <div style={{ fontSize: 10, color, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase' }}>
          {label} {isWinner && '👑'}
        </div>
        <select
          className="comparison-selector"
          value={trackId}
          onChange={(e) => setTrackId(e.target.value)}
          style={{ borderColor: `${color}44` }}
        >
          {tracks.map((t) => (
            <option key={t.id} value={t.id}>{t.title} — {t.artist}</option>
          ))}
        </select>
      </div>

      <div className="comparison-total-score">
        <div className="total-score-value" style={{ color: scoreToColor(track.viral_score) }}>
          {track.viral_score.toFixed(1)}
        </div>
        <div className="total-score-label">Viral Score</div>
        <div style={{
          fontSize: 12, marginTop: 6, fontWeight: 600,
          color: (track.trending_velocity_percent ?? 0) > 0 ? 'var(--green)' : 'var(--red)',
        }}>
          {formatVelocity(track.trending_velocity_percent ?? 0)}&nbsp;전시간 대비
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
          릭킹 #{track.ranking}
          {track.previous_ranking !== track.ranking && (
            <span style={{
              marginLeft: 4,
              color: track.ranking < track.previous_ranking ? 'var(--green)' : 'var(--red)',
            }}>
              ({track.ranking < track.previous_ranking ? '+' : ''}{track.previous_ranking - track.ranking})
            </span>
          )}
        </div>
      </div>

      <div className="comparison-metrics" style={{ paddingTop: 12 }}>
        {activePlatforms.map((p) => {
          const pd = track.platforms[p];
          if (!pd) return null;
          return (
            <div key={p} style={{ paddingBottom: 10, borderBottom: '1px solid var(--border)', marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ color: PLATFORM_COLORS[p], fontSize: 11, fontWeight: 700 }}>
                  {PLATFORM_LABELS[p]}
                </span>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {timeAgo(pd.last_updated)}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  조회 <strong style={{ color: 'var(--text-primary)' }}>{fmtNum(pd.views)}</strong>
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  공유 <strong style={{ color: 'var(--text-primary)' }}>{fmtNum(pd.shares)}</strong>
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  언급 <strong style={{ color: 'var(--text-primary)' }}>{fmtNum(pd.mentions)}</strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ComparisonMode({
  tracks, trackA, trackB,
  selectedId, setSelectedId,
  comparisonId, setComparisonId,
  activePlatforms,
}) {
  const isAWinner = trackA.viral_score > trackB.viral_score;
  const isBWinner = trackB.viral_score > trackA.viral_score;

  const totA = {
    views:    activePlatforms.reduce((s, p) => s + (trackA.platforms[p]?.views    ?? 0), 0),
    shares:   activePlatforms.reduce((s, p) => s + (trackA.platforms[p]?.shares   ?? 0), 0),
    mentions: activePlatforms.reduce((s, p) => s + (trackA.platforms[p]?.mentions ?? 0), 0),
  };
  const totB = {
    views:    activePlatforms.reduce((s, p) => s + (trackB.platforms[p]?.views    ?? 0), 0),
    shares:   activePlatforms.reduce((s, p) => s + (trackB.platforms[p]?.shares   ?? 0), 0),
    mentions: activePlatforms.reduce((s, p) => s + (trackB.platforms[p]?.mentions ?? 0), 0),
  };

  return (
    <div className="comparison-layout">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px 1fr', gap: 14 }}>
        <TrackCard
          track={trackA} label="TRACK A" color="#58a6ff"
          tracks={tracks} trackId={selectedId} setTrackId={setSelectedId}
          activePlatforms={activePlatforms} isWinner={isAWinner}
        />

        {/* Center metrics panel */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--r-lg)', padding: '16px 14px',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 700 }}>
              비교 분석
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <span style={{ fontSize: 10, color: '#58a6ff', fontWeight: 700 }}>A</span>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>VS</span>
              <span style={{ fontSize: 10, color: '#a371f7', fontWeight: 700 }}>B</span>
            </div>
          </div>

          <MetricBar label="Viral Score" valueA={trackA.viral_score} valueB={trackB.viral_score}
            formatter={(v) => v.toFixed(1)} colorA="#58a6ff" colorB="#a371f7" />
          <MetricBar label="종 조회수" valueA={totA.views} valueB={totB.views}
            formatter={fmtNum} colorA="#58a6ff" colorB="#a371f7" />
          <MetricBar label="종 공유수" valueA={totA.shares} valueB={totB.shares}
            formatter={fmtNum} colorA="#58a6ff" colorB="#a371f7" />
          <MetricBar label="종 언급량" valueA={totA.mentions} valueB={totB.mentions}
            formatter={fmtNum} colorA="#58a6ff" colorB="#a371f7" />
          <MetricBar
            label="Velocity (%)"
            valueA={Math.abs(trackA.trending_velocity_percent ?? 0)}
            valueB={Math.abs(trackB.trending_velocity_percent ?? 0)}
            formatter={(v) => `${v.toFixed(1)}%`}
            colorA="#58a6ff" colorB="#a371f7"
          />

          <div style={{
            marginTop: 'auto', paddingTop: 14,
            borderTop: '1px solid var(--border)', textAlign: 'center',
          }}>
            {(isAWinner || isBWinner) ? (
              <div style={{ fontSize: 11, fontWeight: 700, color: isAWinner ? '#58a6ff' : '#a371f7' }}>
                🏆 {isAWinner ? 'TRACK A' : 'TRACK B'} 리드
              </div>
            ) : (
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>🤝 동등</div>
            )}
            <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 4 }}>
              차이: {Math.abs(trackA.viral_score - trackB.viral_score).toFixed(1)} pts
            </div>
          </div>
        </div>

        <TrackCard
          track={trackB} label="TRACK B" color="#a371f7"
          tracks={tracks} trackId={comparisonId} setTrackId={setComparisonId}
          activePlatforms={activePlatforms} isWinner={isBWinner}
        />
      </div>
    </div>
  );
}
