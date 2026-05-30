import React, { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { PLATFORM_COLORS, PLATFORM_LABELS } from '../data/mockData';
import { VIRAL_THRESHOLD, RISING_THRESHOLD } from '../utils/viralScore';

const PLATFORMS = ['youtube', 'tiktok', 'instagram'];

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-secondary)', border: '1px solid var(--border)',
      borderRadius: 6, padding: '8px 12px', fontSize: 11,
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} style={{ color: entry.color, marginBottom: 3 }}>
          {entry.name}: <strong>{Number(entry.value).toFixed(1)}</strong>
        </div>
      ))}
    </div>
  );
};

export default function TrendLineChart({ track, activePlatforms }) {
  const chartData = useMemo(() => {
    const bounds = {};
    PLATFORMS.forEach((p) => {
      const vals = track.history.map((h) => h.platforms?.[p] ?? 0);
      bounds[p] = { min: Math.min(...vals), max: Math.max(...vals) };
    });

    return track.history.map((point, i) => {
      const d = new Date(point.timestamp);
      const result = {
        time: `${String(d.getHours()).padStart(2, '0')}:00`,
        tickLabel: i % 4 === 0 ? `${String(d.getHours()).padStart(2, '0')}:00` : '',
        viral_score: Math.round(point.viral_score * 10) / 10,
      };
      PLATFORMS.forEach((p) => {
        const { min, max } = bounds[p];
        const raw = point.platforms?.[p] ?? 0;
        result[p] = max === min ? 50 : Math.round(((raw - min) / (max - min)) * 100 * 10) / 10;
      });
      return result;
    });
  }, [track]);

  const activePlatformList = Object.entries(activePlatforms)
    .filter(([, on]) => on)
    .map(([p]) => p);

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">트렌드 추이 (24h)</span>
        <span className="card-badge">{track.title} &mdash; {track.artist}</span>
      </div>
      <div className="card-body">
        <div className="chart-legend">
          <div className="chart-legend-item">
            <div className="chart-legend-line" style={{ background: 'var(--text-primary)' }} />
            <span>Viral Score (종합)</span>
          </div>
          {activePlatformList.map((p) => (
            <div key={p} className="chart-legend-item">
              <div className="chart-legend-line" style={{ background: PLATFORM_COLORS[p] }} />
              <span>{PLATFORM_LABELS[p]} Index</span>
            </div>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={chartData} margin={{ top: 4, right: 28, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="tickLabel"
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              axisLine={{ stroke: 'var(--border)' }}
              tickLine={false}
              interval={0}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              axisLine={false} tickLine={false} tickCount={6}
            />
            <Tooltip content={<ChartTooltip />} />
            <ReferenceLine
              y={VIRAL_THRESHOLD}
              stroke="rgba(248,81,73,0.25)"
              strokeDasharray="5 3"
              label={{ value: 'Viral 75', position: 'right', fill: 'var(--text-muted)', fontSize: 9 }}
            />
            <ReferenceLine
              y={RISING_THRESHOLD}
              stroke="rgba(210,153,34,0.25)"
              strokeDasharray="5 3"
              label={{ value: 'Rising 50', position: 'right', fill: 'var(--text-muted)', fontSize: 9 }}
            />
            <Line
              type="monotone" dataKey="viral_score" name="Viral Score"
              stroke="var(--text-primary)" strokeWidth={2.5}
              dot={false} activeDot={{ r: 4, strokeWidth: 0 }}
            />
            {activePlatformList.map((p) => (
              <Line
                key={p} type="monotone" dataKey={p}
                name={`${PLATFORM_LABELS[p]} Index`}
                stroke={PLATFORM_COLORS[p]} strokeWidth={1.5}
                dot={false} strokeOpacity={0.8}
                activeDot={{ r: 3, strokeWidth: 0 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>

        <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text-muted)', textAlign: 'right' }}>
          플랫폼 Index = Min-Max 정규화된 조회수 추이 (0–100)
        </div>
      </div>
    </div>
  );
}
