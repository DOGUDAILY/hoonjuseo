/**
 * Min-Max Normalization
 * Scales a value to [0, 1] within the given range.
 * Used to compare metrics across platforms with very different scales.
 */
export function minMaxNormalize(value, min, max) {
  if (max === min) return 0;
  return (value - min) / (max - min);
}

export function normalizeField(data, field) {
  const values = data.map((d) => d[field]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  return data.map((d) => ({
    ...d,
    [`${field}_normalized`]: minMaxNormalize(d[field], min, max),
  }));
}

/**
 * Cross-platform normalization.
 * Given { youtube: {views, shares, mentions}, tiktok: {...}, instagram: {...} },
 * returns the same shape with added *_normalized fields — min/max computed
 * globally across all platforms so the scales are directly comparable.
 *
 * Python equivalent:
 *   from sklearn.preprocessing import MinMaxScaler
 *   scaler = MinMaxScaler()
 *   scaled = scaler.fit_transform([[yt_views, tt_views, ig_views]])
 */
export function normalizePlatformMetrics(platformsData) {
  const platforms = Object.keys(platformsData);
  if (!platforms.length) return platformsData;

  const fields = ['views', 'shares', 'mentions'];
  const bounds = {};

  fields.forEach((field) => {
    const vals = platforms.map((p) => platformsData[p][field] ?? 0);
    bounds[field] = { min: Math.min(...vals), max: Math.max(...vals) };
  });

  const result = {};
  platforms.forEach((p) => {
    result[p] = { ...platformsData[p] };
    fields.forEach((field) => {
      result[p][`${field}_normalized`] = minMaxNormalize(
        platformsData[p][field] ?? 0,
        bounds[field].min,
        bounds[field].max
      );
    });
  });

  return result;
}
