import React from 'react';
import { PLATFORM_LABELS, PLATFORM_COLORS } from '../data/mockData';

const PLATFORM_IDS = ['youtube', 'tiktok', 'instagram'];
const ACTIVE_CLASS = { youtube: 'active-yt', tiktok: 'active-tt', instagram: 'active-ig' };

export default function PlatformToggle({ activePlatforms, onToggle }) {
  return (
    <div className="platform-toggles">
      {PLATFORM_IDS.map((p) => {
        const isActive = activePlatforms[p];
        return (
          <button
            key={p}
            className={`toggle-btn${isActive ? ` ${ACTIVE_CLASS[p]}` : ''}`}
            onClick={() => onToggle(p)}
            aria-pressed={isActive}
            title={`${PLATFORM_LABELS[p]} ${isActive ? 'OFF' : 'ON'}`}
          >
            <span
              className="toggle-dot"
              style={{ background: isActive ? PLATFORM_COLORS[p] : 'var(--text-muted)' }}
            />
            <span>{PLATFORM_LABELS[p]}</span>
            <span className="toggle-switch">
              <span className="toggle-thumb" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
