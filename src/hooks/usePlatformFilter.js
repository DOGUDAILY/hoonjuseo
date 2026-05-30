import { useState, useCallback } from 'react';

const DEFAULTS = { youtube: true, tiktok: true, instagram: true };

export function usePlatformFilter() {
  const [activePlatforms, setActivePlatforms] = useState(DEFAULTS);

  const togglePlatform = useCallback((platform) => {
    setActivePlatforms((prev) => {
      const next = { ...prev, [platform]: !prev[platform] };
      // At least one platform must remain active
      const anyActive = Object.values(next).some(Boolean);
      return anyActive ? next : prev;
    });
  }, []);

  const activePlatformList = Object.entries(activePlatforms)
    .filter(([, on]) => on)
    .map(([p]) => p);

  return { activePlatforms, togglePlatform, activePlatformList };
}
