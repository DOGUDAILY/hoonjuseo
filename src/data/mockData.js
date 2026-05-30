function ts(hoursAgo = 0, minutesAgo = 0) {
  const d = new Date();
  d.setHours(d.getHours() - hoursAgo);
  d.setMinutes(d.getMinutes() - minutesAgo);
  return d.toISOString();
}

function genHistory(baseScore, hours = 24, trend = 'up') {
  return Array.from({ length: hours }, (_, i) => {
    const hoursAgo = hours - 1 - i;
    const progress = i / (hours - 1);
    const trendDelta = trend === 'up' ? progress * 25 : trend === 'down' ? -progress * 25 : 0;
    const noise = (Math.random() - 0.5) * 4;
    const score = Math.min(99, Math.max(1, baseScore + trendDelta + noise));
    return {
      timestamp: ts(hoursAgo),
      viral_score: Math.round(score * 10) / 10,
      platforms: {
        youtube:   Math.floor(Math.random() * 1200000) + 400000,
        tiktok:    Math.floor(Math.random() * 5000000) + 1500000,
        instagram: Math.floor(Math.random() * 600000)  + 150000,
      },
    };
  });
}

/**
 * Standardized JSON Schema (schema_version: "1.0")
 *
 * track: {
 *   id, title, artist, group, release_date, thumbnail,
 *   ranking, previous_ranking,
 *   viral_score, viral_score_previous,
 *   trending_velocity_percent,
 *   alert_status: 'none'|'rising'|'viral'|'explosive'|'ranking_surge',
 *   platforms: {
 *     youtube|tiktok|instagram: {
 *       views, shares, mentions,
 *       last_updated: ISO8601,
 *       update_interval_minutes: number
 *     }
 *   },
 *   history: [{ timestamp, viral_score, platforms: {yt,tt,ig} }]
 * }
 */
export const SCHEMA_VERSION = '1.0';

export const PLATFORM_COLORS = {
  youtube:   '#ff4444',
  tiktok:    '#00d4c8',
  instagram: '#e1306c',
};

export const PLATFORM_LABELS = {
  youtube:   'YouTube',
  tiktok:    'TikTok',
  instagram: 'Instagram',
};

export const TRACKS = [
  {
    id: 'track-001', title: 'APT.', artist: 'ROSÉ & Bruno Mars', group: 'ROSÉ',
    release_date: '2024-10-18', thumbnail: null,
    ranking: 1, previous_ranking: 3,
    viral_score: 94.2, viral_score_previous: 78.5,
    trending_velocity_percent: 20.0, alert_status: 'explosive',
    platforms: {
      youtube:   { views: 48200000, shares: 1820000, mentions: 924000,  last_updated: ts(0, 12), update_interval_minutes: 15 },
      tiktok:    { views: 215000000,shares: 8400000, mentions: 3200000, last_updated: ts(0,  3), update_interval_minutes:  5 },
      instagram: { views: 22400000, shares: 980000,  mentions: 412000,  last_updated: ts(0, 28), update_interval_minutes: 30 },
    },
    history: genHistory(72, 24, 'up'),
  },
  {
    id: 'track-002', title: 'Supernova', artist: 'aespa', group: 'aespa',
    release_date: '2024-05-13', thumbnail: null,
    ranking: 2, previous_ranking: 2,
    viral_score: 88.7, viral_score_previous: 91.2,
    trending_velocity_percent: -2.7, alert_status: 'viral',
    platforms: {
      youtube:   { views: 38100000, shares: 1240000, mentions: 780000,  last_updated: ts(0,  8), update_interval_minutes: 15 },
      tiktok:    { views: 182000000,shares: 7100000, mentions: 2850000, last_updated: ts(0,  2), update_interval_minutes:  5 },
      instagram: { views: 19800000, shares: 820000,  mentions: 355000,  last_updated: ts(0, 22), update_interval_minutes: 30 },
    },
    history: genHistory(88, 24, 'stable'),
  },
  {
    id: 'track-003', title: 'How Sweet', artist: 'NewJeans', group: 'NewJeans',
    release_date: '2024-05-24', thumbnail: null,
    ranking: 3, previous_ranking: 1,
    viral_score: 82.1, viral_score_previous: 89.4,
    trending_velocity_percent: -8.2, alert_status: 'viral',
    platforms: {
      youtube:   { views: 31400000, shares: 980000,  mentions: 620000,  last_updated: ts(0, 14), update_interval_minutes: 15 },
      tiktok:    { views: 156000000,shares: 5900000, mentions: 2100000, last_updated: ts(0,  4), update_interval_minutes:  5 },
      instagram: { views: 16200000, shares: 710000,  mentions: 298000,  last_updated: ts(0, 19), update_interval_minutes: 30 },
    },
    history: genHistory(89, 24, 'down'),
  },
  {
    id: 'track-004', title: 'Love Dive', artist: 'IVE', group: 'IVE',
    release_date: '2022-04-05', thumbnail: null,
    ranking: 4, previous_ranking: 7,
    viral_score: 76.4, viral_score_previous: 58.1,
    trending_velocity_percent: 31.5, alert_status: 'ranking_surge',
    platforms: {
      youtube:   { views: 24800000, shares: 780000,  mentions: 445000,  last_updated: ts(0, 11), update_interval_minutes: 15 },
      tiktok:    { views: 124000000,shares: 4800000, mentions: 1680000, last_updated: ts(0,  6), update_interval_minutes:  5 },
      instagram: { views: 13100000, shares: 560000,  mentions: 241000,  last_updated: ts(0, 25), update_interval_minutes: 30 },
    },
    history: genHistory(58, 24, 'up'),
  },
  {
    id: 'track-005', title: 'Magnetic', artist: 'ILLIT', group: 'ILLIT',
    release_date: '2024-03-25', thumbnail: null,
    ranking: 5, previous_ranking: 4,
    viral_score: 71.8, viral_score_previous: 74.2,
    trending_velocity_percent: -3.2, alert_status: 'rising',
    platforms: {
      youtube:   { views: 20100000, shares: 640000,  mentions: 380000,  last_updated: ts(0,  9), update_interval_minutes: 15 },
      tiktok:    { views: 98000000, shares: 3900000, mentions: 1420000, last_updated: ts(0,  1), update_interval_minutes:  5 },
      instagram: { views: 10500000, shares: 440000,  mentions: 198000,  last_updated: ts(0, 31), update_interval_minutes: 30 },
    },
    history: genHistory(74, 24, 'stable'),
  },
  {
    id: 'track-006', title: 'Crazy', artist: '4EVE', group: '4EVE',
    release_date: '2024-08-14', thumbnail: null,
    ranking: 6, previous_ranking: 10,
    viral_score: 65.3, viral_score_previous: 42.8,
    trending_velocity_percent: 52.6, alert_status: 'ranking_surge',
    platforms: {
      youtube:   { views: 15800000, shares: 510000,  mentions: 295000,  last_updated: ts(0, 13), update_interval_minutes: 15 },
      tiktok:    { views: 78000000, shares: 3100000, mentions: 1120000, last_updated: ts(0,  5), update_interval_minutes:  5 },
      instagram: { views: 8200000,  shares: 350000,  mentions: 158000,  last_updated: ts(0, 27), update_interval_minutes: 30 },
    },
    history: genHistory(43, 24, 'up'),
  },
  {
    id: 'track-007', title: 'TOMBOY', artist: '(G)I-DLE', group: '(G)I-DLE',
    release_date: '2022-03-14', thumbnail: null,
    ranking: 7, previous_ranking: 6,
    viral_score: 60.1, viral_score_previous: 63.4,
    trending_velocity_percent: -5.2, alert_status: 'rising',
    platforms: {
      youtube:   { views: 12400000, shares: 410000,  mentions: 228000,  last_updated: ts(0, 16), update_interval_minutes: 15 },
      tiktok:    { views: 62000000, shares: 2500000, mentions: 890000,  last_updated: ts(0,  7), update_interval_minutes:  5 },
      instagram: { views: 6800000,  shares: 285000,  mentions: 128000,  last_updated: ts(0, 24), update_interval_minutes: 30 },
    },
    history: genHistory(63, 24, 'down'),
  },
  {
    id: 'track-008', title: 'Hype Boy', artist: 'NewJeans', group: 'NewJeans',
    release_date: '2022-08-22', thumbnail: null,
    ranking: 8, previous_ranking: 8,
    viral_score: 54.8, viral_score_previous: 55.1,
    trending_velocity_percent: -0.5, alert_status: 'rising',
    platforms: {
      youtube:   { views: 9800000,  shares: 322000,  mentions: 185000,  last_updated: ts(0, 10), update_interval_minutes: 15 },
      tiktok:    { views: 49000000, shares: 1980000, mentions: 710000,  last_updated: ts(0,  2), update_interval_minutes:  5 },
      instagram: { views: 5400000,  shares: 225000,  mentions: 102000,  last_updated: ts(0, 29), update_interval_minutes: 30 },
    },
    history: genHistory(55, 24, 'stable'),
  },
  {
    id: 'track-009', title: 'UNFORGIVEN', artist: 'LE SSERAFIM', group: 'LE SSERAFIM',
    release_date: '2023-05-01', thumbnail: null,
    ranking: 9, previous_ranking: 9,
    viral_score: 49.2, viral_score_previous: 50.8,
    trending_velocity_percent: -3.1, alert_status: 'none',
    platforms: {
      youtube:   { views: 7600000,  shares: 248000,  mentions: 141000,  last_updated: ts(0, 17), update_interval_minutes: 15 },
      tiktok:    { views: 38000000, shares: 1520000, mentions: 548000,  last_updated: ts(0,  8), update_interval_minutes:  5 },
      instagram: { views: 4100000,  shares: 172000,  mentions: 78000,   last_updated: ts(0, 33), update_interval_minutes: 30 },
    },
    history: genHistory(51, 24, 'down'),
  },
  {
    id: 'track-010', title: 'Next Level', artist: 'aespa', group: 'aespa',
    release_date: '2021-05-17', thumbnail: null,
    ranking: 10, previous_ranking: 5,
    viral_score: 44.5, viral_score_previous: 72.3,
    trending_velocity_percent: -38.4, alert_status: 'none',
    platforms: {
      youtube:   { views: 5900000,  shares: 192000,  mentions: 108000,  last_updated: ts(0, 15), update_interval_minutes: 15 },
      tiktok:    { views: 29500000, shares: 1180000, mentions: 422000,  last_updated: ts(0,  4), update_interval_minutes:  5 },
      instagram: { views: 3200000,  shares: 133000,  mentions: 60000,   last_updated: ts(0, 28), update_interval_minutes: 30 },
    },
    history: genHistory(72, 24, 'down'),
  },
];
