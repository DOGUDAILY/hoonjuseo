import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PLATFORM_COLORS, PLATFORM_LABELS } from '../data/mockData';

function fmtNum(n) {
  if (n >= 1e8) return `${(n / 1e8).toFixed(1)}억`;
  if (n >= 1e4) return `${Math.floor(n / 1e4)}만`;
  return n.toLocaleString();
}

function timeAgo(isoStr) {
  try {
    const diff = Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000);
    if (diff < 60)   return `${diff}초 전`;
    if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
    return `${Math.floor(diff / 3600)}시간 전`;
  } catch { return '—'; }
}

const DonutTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div style={{
      background: 'var(--bg-secondary)', border: '1px solid var(--border)',
      borderRadius: 6, padding: '8px 12px', fontSize: 12,
    }}>
      <div style={{ color: d.payload.fill, fontWeight: 700 }}>{PLATFORM_LABELS[d.name]}</div>
      <div style={{ color: 'var(--text-secondary)' }}>{d.value.toFixed(1)}%</div>
    </div>
  );
};

export default function PlatformDonutChart({ track, activePlatforms }) {
  const data = useMemo(() => {
    const entries = activePlatforms
      .filter((p) => track.platforms[p])
      .map((p) => ({ name: p, views: track.platforms[p].views }));
    const total = entries.reduce((s, e) => s + e.views, 0);
    return entries.map((e) => ({ ...e, pct: total ? (e.views / total) * 100 : 0 }));
  }, [track, activePlatforms]);

  const totalViews = data.reduce((s, d) => s + d.views, 0);

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">플랫폼 점유율</span>
        <span className="card-badge">{track.title}</span>
      </div>
      <div className="card-body">
        <div className="donut-wrapper">
          <ResponsiveContainer width={180} height={190}>
            <PieChart>
              <Pie
                data={data} dataKey="pct" nameKey="name"
                cx="50%" cy="50%"
                innerRadius={50} outerRadius={78}
                paddingAngle={3} startAngle={90} endAngle={-270}
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={PLATFORM_COLORS[entry.name]}
                    stroke="var(--bg-card)"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip content={<DonutTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="donut-legend">
            {data.map((entry) => (
              <div key={entry.name} className="donut-legend-item">
                <span className="legend-dot" style={{ background: PLATFORM_COLORS[entry.name] }} />
                <span className="legend-label">{PLATFORM_LABELS[entry.name]}</span>
                <span className="legend-value">{fmtNum(entry.views)}</span>
                <span className="legend-pct" style={{ color: PLATFORM_COLORS[entry.name] }}>
                  {entry.pct.toFixed(1)}%
                </span>
              </div>
            ))}

            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>LAST UPDATED</div>
              {activePlatforms.map((p) => {
                const pd = track.platforms[p];
                if (!pd) return null;
                return (
                  <div key={p} className="last-updated" style={{ marginBottom: 5 }}>
                    <span className="last-updated-dot" style={{ background: PLATFORM_COLORS[p] }} />
                    <span style={{ color: PLATFORM_COLORS[p], fontWeight: 600 }}>
                      {PLATFORM_LABELS[p]}
                    </span>
                    <span style={{ marginLeft: 'auto' }}>{timeAgo(pd.last_updated)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 10, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
          선택 트랙 종 조회수 &nbsp;
          <strong style={{ color: 'var(--text-secondary)' }}>{fmtNum(totalViews)}</strong>
        </div>
      </div>
    </div>
  );
}
