# K-Pop Trend Dashboard

> 실시간 바이럴 지수 분석 대시보드 — React + Recharts + 다크 모드

---

## ■ 실행 방법

```bash
npm install
npm start
```

---

## ■ 전체 아키텍처 흐름도

```
┌────────────────────────────────────────────────────────────────────────────────────┐
│  1. DATA LAYER                                                      │
│  mockData.js  ───► JSON Schema v1.0                               │
│                         track → platforms{yt, tt, ig} → history[] │
│                                                                    │
│  2. ANALYTICS LAYER                                                │
│  normalization.js                                                  │
│    Min-Max Scaling: (x − min) / (max − min)                       │
│    → 플랫폼별로 스케일이 다른 데이터를 0–1 범위로 정규화                    │
│                                                                    │
│  viralScore.js                                                     │
│    VS = (0.40×views_n + 0.35×shares_n + 0.25×mentions_n)         │
│         × 100 × velocity_multiplier                                │
│    velocity_multiplier = clamp(1 + Δ%/200, [0.5, 2.0])             │
│                                                                    │
│  trendVelocity.js                                                  │
│    Δ% = (current − prev) / prev × 100  (현재 vs 1시간 전 비교)         │
│                                                                    │
│  alertLogic.js                                                     │
│    EXPLOSIVE (VS≥75 AND Δ%>30) > RANKING_SURGE (jump≥5)            │
│    > VIRAL (VS≥75) > RISING (VS≥50)                               │
│                                                                    │
│  3. STATE MANAGEMENT LAYER                                         │
│  usePlatformFilter  → { activePlatforms, togglePlatform, list }     │
│  Dashboard (useState) → selectedId, comparisonId, comparisonMode   │
│                         dismissed alerts, lastRefresh              │
│  setInterval(30s)   → real-time viral score tick simulation         │
│                                                                    │
│  4. UI COMPONENT LAYER                                             │
│  Dashboard                                                         │
│    ├─ PlatformToggle   (YouTube / TikTok / Instagram ON/OFF 토글)    │
│    ├─ TrendingAlert    (알림 배너: Explosive / Viral / Surge)    │
│    ├─ [일반 모드]                                                 │
│    │   ├─ TrendingRankings (토플 10 + 속도% + 점수바)             │
│    │   ├─ PlatformDonutChart (점유율 + Last Updated)            │
│    │   └─ TrendLineChart (24h 시계열: VS + 플랫폼 index)          │
│    └─ [비교 모드]                                                 │
│        └─ ComparisonMode (Track A vs B — metric bars + 송)       │
│                                                                    │
│  5. VISUALIZATION LAYER (Recharts)                                 │
│  PieChart  → Donut (플랫폼 점유율, 옵션 필터 적용)                    │
│  LineChart → 24h 시계열 (VS 종합선 + 플랫폼별 normalized index)     │
│             ReferenceLine: Viral=75, Rising=50 임계치 표시          │
└────────────────────────────────────────────────────────────────────────────────────┘
```

---

## ■ 핵심 공식

### Viral Score Formula

```
VS = (0.40 × norm_views + 0.35 × norm_shares + 0.25 × norm_mentions)
     × 100
     × velocity_multiplier

단계 1: 플랫폼별 raw 데이터 수집
단계 2: Min-Max Normalization 적용 (플랫폼 간 스케일 통일)
단계 3: 가중 합산 (views 40%, shares 35%, mentions 25%)
단계 4: 속도 보정 × velocity_multiplier
```

### Trending Velocity

```python
# Python 동등 로직
def viral_velocity_pct(current_score, prev_score):
    if not prev_score: return 0
    return round((current_score - prev_score) / prev_score * 100, 1)

def velocity_multiplier(pct):
    return min(2.0, max(0.5, 1 + pct / 200))
```

---

## ■ Standardized JSON Schema (v1.0)

```json
{
  "schema_version": "1.0",
  "track": {
    "id": "track-001",
    "title": "APT.",
    "artist": "ROSÉ & Bruno Mars",
    "ranking": 1,
    "previous_ranking": 3,
    "viral_score": 94.2,
    "viral_score_previous": 78.5,
    "trending_velocity_percent": 20.0,
    "alert_status": "explosive",
    "platforms": {
      "youtube":   { "views": 48200000, "shares": 1820000, "mentions": 924000,
                     "last_updated": "2026-05-30T12:48:00Z", "update_interval_minutes": 15 },
      "tiktok":    { "views": 215000000, "shares": 8400000, "mentions": 3200000,
                     "last_updated": "2026-05-30T12:57:00Z", "update_interval_minutes": 5 },
      "instagram": { "views": 22400000, "shares": 980000, "mentions": 412000,
                     "last_updated": "2026-05-30T12:32:00Z", "update_interval_minutes": 30 }
    },
    "history": [
      { "timestamp": "2026-05-29T13:00:00Z", "viral_score": 72.1,
        "platforms": { "youtube": 32100000, "tiktok": 145000000, "instagram": 15800000 } }
    ]
  }
}
```

---

## ■ Alert 임계치

| 상태 | 조건 |
|---|---|
| 💥 Explosive | VS ≥ 75 AND Velocity > +30% |
| ⚡ Ranking Surge | 릭킹 +5위 이상 상승 |
| 🔥 Viral | VS ≥ 75 |
| 📈 Rising | VS ≥ 50 |

## ■ 데이터 갱신 주기

| 플랫폼 | 주기 |
|---|---|
| TikTok | 5분 |
| YouTube | 15분 |
| Instagram | 30분 |
| 대시보드 틱 | 30초 |
