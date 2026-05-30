import React, { useState, useEffect, useMemo } from 'react';
import { TRACKS } from '../data/mockData';
import { evaluateAlert, ALERT_TYPES } from '../utils/alertLogic';
import { usePlatformFilter } from '../hooks/usePlatformFilter';
import PlatformToggle from './PlatformToggle';
import TrendingAlert from './TrendingAlert';
import TrendingRankings from './TrendingRankings';
import PlatformDonutChart from './PlatformDonutChart';
import TrendLineChart from './TrendLineChart';
import ComparisonMode from './ComparisonMode';

export default function Dashboard() {
  const [tracks, setTracks] = useState(TRACKS);
  const [selectedId, setSelectedId] = useState(TRACKS[0].id);
  const [comparisonId, setComparisonId] = useState(TRACKS[1].id);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [dismissed, setDismissed] = useState(new Set());
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const { activePlatforms, togglePlatform, activePlatformList } = usePlatformFilter();

  const selectedTrack = useMemo(
    () => tracks.find((t) => t.id === selectedId) ?? tracks[0],
    [tracks, selectedId]
  );
  const comparisonTrack = useMemo(
    () => tracks.find((t) => t.id === comparisonId) ?? tracks[1],
    [tracks, comparisonId]
  );

  const alerts = useMemo(() =>
    tracks
      .map((t) => ({ track: t, type: evaluateAlert(t) }))
      .filter(({ type, track }) => type !== ALERT_TYPES.NONE && !dismissed.has(track.id))
      .slice(0, 3),
    [tracks, dismissed]
  );

  // Simulate live data tick every 30 seconds
  useEffect(() => {
    const id = setInterval(() => {
      setTracks((prev) =>
        prev.map((t) => ({
          ...t,
          viral_score: Math.min(100, Math.max(0.5,
            t.viral_score + (Math.random() - 0.48) * 1.8
          )),
        }))
      );
      setLastRefresh(new Date());
    }, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-logo">
          <span className="logo-icon">◈</span>
          <div>
            <h1 className="header-title">K-Pop Trend Dashboard</h1>
            <p className="header-subtitle">실시간 바이럴 지수 분석 시스템 &middot; v1.0</p>
          </div>
        </div>
        <div className="header-right">
          <div className="refresh-indicator">
            <span className="refresh-dot" />
            <span className="text-muted" style={{ fontSize: 11 }}>
              Live &middot; {lastRefresh.toLocaleTimeString('ko-KR', {
                hour: '2-digit', minute: '2-digit', second: '2-digit',
              })}
            </span>
          </div>
          <button
            className={`comparison-toggle${comparisonMode ? ' active' : ''}`}
            onClick={() => setComparisonMode((v) => !v)}
          >
            {comparisonMode ? '▧ 비교 모드 ON' : '▨ 비교 모드'}
          </button>
        </div>
      </header>

      {alerts.length > 0 && (
        <div className="alert-bar">
          {alerts.map(({ track, type }) => (
            <TrendingAlert
              key={track.id}
              track={track}
              alertType={type}
              onDismiss={() => setDismissed((s) => new Set([...s, track.id]))}
            />
          ))}
        </div>
      )}

      <div className="controls-bar">
        <PlatformToggle activePlatforms={activePlatforms} onToggle={togglePlatform} />
        {!comparisonMode && (
          <div className="track-selector">
            <span className="text-muted">선택 트랙 :</span>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="track-select"
            >
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>{t.title} — {t.artist}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {comparisonMode ? (
        <ComparisonMode
          tracks={tracks}
          trackA={selectedTrack}
          trackB={comparisonTrack}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          comparisonId={comparisonId}
          setComparisonId={setComparisonId}
          activePlatforms={activePlatformList}
        />
      ) : (
        <div className="main-grid">
          <div className="grid-rankings">
            <TrendingRankings tracks={tracks} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
          <div className="grid-donut">
            <PlatformDonutChart track={selectedTrack} activePlatforms={activePlatformList} />
          </div>
          <div className="grid-line">
            <TrendLineChart track={selectedTrack} activePlatforms={activePlatforms} />
          </div>
        </div>
      )}
    </div>
  );
}
