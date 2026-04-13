import { useMemo, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { HISTORICAL_EVENTS, CATEGORY_COLORS } from '../data/events';

export function Timeline() {
  const { timelineIndex, setTimelineIndex, activeEventId } = useAppStore();
  const trackRef = useRef<HTMLDivElement>(null);
  const total = HISTORICAL_EVENTS.length;

  // Sort events for display in the timeline strip
  const sortedEvents = useMemo(() => {
    return HISTORICAL_EVENTS.map((e, i) => ({ event: e, originalIndex: i }));
  }, []);

  function handleTrackClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    const idx = Math.round(ratio * (total - 1));
    setTimelineIndex(idx);
  }

  const progress = total > 1 ? timelineIndex / (total - 1) : 0;
  const activeEvent = HISTORICAL_EVENTS[timelineIndex];

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 64,
        background: 'rgba(8, 9, 14, 0.92)',
        borderTop: '1px solid #1e2333',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 20px',
        gap: 6,
        zIndex: 10,
      }}
    >
      {/* Event label row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 16 }}>
        <span style={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: CATEGORY_COLORS[activeEvent?.category] ?? '#4a9eff',
          boxShadow: `0 0 6px ${CATEGORY_COLORS[activeEvent?.category] ?? '#4a9eff'}`,
          flexShrink: 0,
        }} />
        <span style={{ fontSize: 12, color: '#e8eaf0', fontWeight: 500 }}>
          {activeEvent?.name}
        </span>
        <span style={{ fontSize: 11, color: '#4a5268' }}>
          {activeEvent?.date?.replace(/^~/, '~')?.slice(0, 10)}
        </span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: '#4a5268' }}>
          {timelineIndex + 1} / {total}
        </span>
      </div>

      {/* Scrubber track */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Prev button */}
        <button
          onClick={() => setTimelineIndex(Math.max(0, timelineIndex - 1))}
          disabled={timelineIndex === 0}
          style={{
            width: 22,
            height: 22,
            borderRadius: 4,
            background: 'transparent',
            border: '1px solid #1e2333',
            color: timelineIndex === 0 ? '#2a3050' : '#8892a4',
            cursor: timelineIndex === 0 ? 'default' : 'pointer',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          ‹
        </button>

        {/* Track */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          style={{
            flex: 1,
            height: 4,
            background: '#1e2333',
            borderRadius: 2,
            position: 'relative',
            cursor: 'pointer',
          }}
        >
          {/* Progress fill */}
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: `${progress * 100}%`,
            background: 'linear-gradient(to right, #2a5a99, #4a9eff)',
            borderRadius: 2,
            transition: 'width 0.15s ease',
          }} />

          {/* Event dots */}
          {sortedEvents.map(({ event, originalIndex }) => {
            const dotPos = total > 1 ? (originalIndex / (total - 1)) * 100 : 50;
            const isActive = event.id === activeEventId;
            const dotColor = CATEGORY_COLORS[event.category] ?? '#4a9eff';
            return (
              <button
                key={event.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setTimelineIndex(originalIndex);
                }}
                title={event.name}
                style={{
                  position: 'absolute',
                  left: `${dotPos}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: isActive ? 10 : 6,
                  height: isActive ? 10 : 6,
                  borderRadius: '50%',
                  background: dotColor,
                  border: isActive ? `2px solid #e8eaf0` : 'none',
                  boxShadow: isActive ? `0 0 8px ${dotColor}` : 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.15s ease',
                  zIndex: isActive ? 2 : 1,
                }}
              />
            );
          })}

          {/* Thumb */}
          <div style={{
            position: 'absolute',
            left: `${progress * 100}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: '#4a9eff',
            border: '2px solid #e8eaf0',
            boxShadow: '0 0 0 3px rgba(74, 158, 255, 0.25)',
            pointerEvents: 'none',
            zIndex: 3,
            transition: 'left 0.15s ease',
          }} />
        </div>

        {/* Next button */}
        <button
          onClick={() => setTimelineIndex(Math.min(total - 1, timelineIndex + 1))}
          disabled={timelineIndex === total - 1}
          style={{
            width: 22,
            height: 22,
            borderRadius: 4,
            background: 'transparent',
            border: '1px solid #1e2333',
            color: timelineIndex === total - 1 ? '#2a3050' : '#8892a4',
            cursor: timelineIndex === total - 1 ? 'default' : 'pointer',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          ›
        </button>
      </div>
    </div>
  );
}
