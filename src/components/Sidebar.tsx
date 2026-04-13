import { useMemo, useState, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { HISTORICAL_EVENTS, CATEGORY_LABELS, CATEGORY_COLORS } from '../data/events';
import { useGeocoding } from '../hooks/useGeocoding';
import type { HistoricalEvent } from '../types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function CategoryPill({ category, active, onClick }: {
  category: string; active: boolean; onClick: () => void;
}) {
  const color = CATEGORY_COLORS[category] ?? '#8892a4';
  return (
    <button
      onClick={onClick}
      style={{
        padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 500,
        letterSpacing: '0.03em',
        border: `1px solid ${active ? color : '#1e2333'}`,
        background: active ? `${color}22` : 'transparent',
        color: active ? color : '#4a5268',
        cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap',
      }}
    >
      {category === 'all' ? 'All' : CATEGORY_LABELS[category]}
    </button>
  );
}

function EventCard({ event, active, onClick }: {
  event: HistoricalEvent; active: boolean; onClick: () => void;
}) {
  const color = CATEGORY_COLORS[event.category] ?? '#8892a4';
  const year = event.date.startsWith('~')
    ? '~' + event.date.slice(1, 5) + ' BCE'
    : event.date.slice(0, 4);

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%', textAlign: 'left',
        padding: '10px 12px', borderRadius: 7, marginBottom: 3,
        border: `1px solid ${active ? color + '55' : '#1e2333'}`,
        background: active ? `${color}0f` : 'transparent',
        cursor: 'pointer', transition: 'all 0.12s',
        display: 'flex', flexDirection: 'column', gap: 3,
      }}
      onMouseEnter={(e) => {
        if (!active) {
          (e.currentTarget as HTMLElement).style.background = '#141828';
          (e.currentTarget as HTMLElement).style.borderColor = '#2a3050';
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          (e.currentTarget as HTMLElement).style.background = 'transparent';
          (e.currentTarget as HTMLElement).style.borderColor = '#1e2333';
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{
          width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0,
          boxShadow: active ? `0 0 6px ${color}` : 'none',
        }} />
        <span style={{ fontSize: 12.5, fontWeight: 500, color: active ? '#e8eaf0' : '#b8c0ce', flex: 1, lineHeight: 1.3 }}>
          {event.name}
        </span>
        <span style={{ fontSize: 10.5, color: '#4a5268', flexShrink: 0 }}>{year}</span>
      </div>
      <div style={{ paddingLeft: 13 }}>
        <span style={{ fontSize: 10, letterSpacing: '0.05em', textTransform: 'uppercase', color: active ? color : '#3a4258' }}>
          {CATEGORY_LABELS[event.category]}
        </span>
      </div>
    </button>
  );
}

// ─── Active event detail card ─────────────────────────────────────────────────

function EventDetail() {
  const { activeEvent } = useAppStore();
  const color = CATEGORY_COLORS[activeEvent.category] ?? '#4a9eff';
  const year = activeEvent.date.startsWith('~')
    ? '~' + activeEvent.date.slice(1, 5) + ' BCE'
    : activeEvent.date.slice(0, 10);

  return (
    <div className="fade-in" style={{
      padding: 12, borderRadius: 9,
      background: '#0d0f1a',
      border: `1px solid ${color}2a`,
      display: 'flex', flexDirection: 'column', gap: 9,
    }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <span style={{
          width: 7, height: 7, borderRadius: '50%', background: color,
          boxShadow: `0 0 7px ${color}`, marginTop: 4, flexShrink: 0,
        }} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e8eaf0', lineHeight: 1.35 }}>
            {activeEvent.name}
          </div>
          <div style={{ fontSize: 10.5, color: color, marginTop: 1 }}>
            {CATEGORY_LABELS[activeEvent.category]} · {year}
          </div>
        </div>
      </div>
      <p style={{ fontSize: 11.5, color: '#7a8494', lineHeight: 1.65 }}>
        {activeEvent.description}
      </p>
      {activeEvent.impact && (
        <div style={{
          padding: '7px 9px', borderRadius: 5,
          background: `${color}0a`, border: `1px solid ${color}1e`,
        }}>
          <div style={{ fontSize: 9.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: color, marginBottom: 3 }}>
            Impact
          </div>
          <p style={{ fontSize: 11, color: '#b0b8c8', lineHeight: 1.6 }}>
            {activeEvent.impact}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Events list tab ──────────────────────────────────────────────────────────

function EventsList() {
  const { activeEventId, setActiveEvent, categoryFilter, setCategoryFilter } = useAppStore();

  const allCategories = useMemo(
    () => [...new Set(HISTORICAL_EVENTS.map((e) => e.category))],
    [],
  );

  const filtered = useMemo(() => {
    if (!categoryFilter) return HISTORICAL_EVENTS;
    return HISTORICAL_EVENTS.filter((e) => e.category === categoryFilter);
  }, [categoryFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 10 }}>
      {/* Category pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, paddingBottom: 8, borderBottom: '1px solid #1e2333', flexShrink: 0 }}>
        <CategoryPill
          category="all"
          active={!categoryFilter}
          onClick={() => setCategoryFilter(null)}
        />
        {allCategories.map((c) => (
          <CategoryPill
            key={c}
            category={c}
            active={categoryFilter === c}
            onClick={() => setCategoryFilter(categoryFilter === c ? null : c)}
          />
        ))}
      </div>

      <div style={{ fontSize: 10, color: '#3a4258', flexShrink: 0 }}>
        {filtered.length} event{filtered.length !== 1 ? 's' : ''}
      </div>

      <div style={{ overflowY: 'auto', flex: 1 }}>
        {filtered.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            active={event.id === activeEventId}
            onClick={() => setActiveEvent(event.id)}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Geocoding search tab ─────────────────────────────────────────────────────

function LocationSearch() {
  const { setCustomLocation, setActiveEvent, activeEventId } = useAppStore();
  const { results, loading, error, search, clear } = useGeocoding();
  const [query, setQuery] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleInput(val: string) {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim()) { clear(); return; }
    debounceRef.current = setTimeout(() => search(val), 500);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
      {/* Search input */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <input
          type="text"
          value={query}
          onChange={(e) => handleInput(e.target.value)}
          placeholder="Search any place on Earth…"
          style={{
            width: '100%', padding: '9px 36px 9px 12px',
            borderRadius: 7, background: '#0d0f1a',
            border: '1px solid #1e2333', color: '#e8eaf0', fontSize: 12.5,
            outline: 'none', transition: 'border-color 0.15s',
          }}
          onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = '#4a9eff'; }}
          onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = '#1e2333'; }}
        />
        {loading && (
          <div className="spinner" style={{
            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
            width: 14, height: 14,
            border: '2px solid #1e2333', borderTopColor: '#4a9eff', borderRadius: '50%',
          }} />
        )}
        {query && !loading && (
          <button
            onClick={() => { setQuery(''); clear(); }}
            style={{
              position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', color: '#4a5268', cursor: 'pointer', fontSize: 14,
            }}
          >×</button>
        )}
      </div>

      {error && (
        <div style={{ fontSize: 11, color: '#ff6b6b' }}>{error}</div>
      )}

      {/* Search results */}
      {results.length > 0 && (
        <div style={{ overflowY: 'auto', flex: 1 }}>
          <div style={{ fontSize: 10, color: '#3a4258', marginBottom: 6 }}>
            {results.length} result{results.length !== 1 ? 's' : ''} from OpenStreetMap
          </div>
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => {
                setCustomLocation(r.shortName, r.location, r.bbox);
                setQuery(r.shortName);
                clear();
              }}
              style={{
                width: '100%', textAlign: 'left',
                padding: '9px 11px', borderRadius: 7, marginBottom: 3,
                border: '1px solid #1e2333',
                background: 'transparent', cursor: 'pointer',
                transition: 'all 0.12s', color: '#b8c0ce', fontSize: 12,
                lineHeight: 1.4,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = '#141828';
                (e.currentTarget as HTMLElement).style.borderColor = '#2a3050';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'transparent';
                (e.currentTarget as HTMLElement).style.borderColor = '#1e2333';
              }}
            >
              <div style={{ fontWeight: 500, color: '#d0d8e8' }}>{r.shortName}</div>
              <div style={{ fontSize: 10, color: '#4a5268', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {r.displayName}
              </div>
              <div style={{ fontSize: 10, color: '#3a4258', marginTop: 1, fontFamily: 'monospace' }}>
                {r.location.lat.toFixed(3)}°, {r.location.lon.toFixed(3)}°
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results */}
      {!loading && results.length === 0 && query.trim() && (
        <div style={{ fontSize: 12, color: '#3a4258', textAlign: 'center', paddingTop: 20 }}>
          No results found
        </div>
      )}

      {/* Hint when empty */}
      {!query && (
        <div style={{ fontSize: 11.5, color: '#3a4258', lineHeight: 1.6, paddingTop: 4 }}>
          Search for any mountain, city, region, or landmark — elevation data will be fetched and rendered in 3D.
        </div>
      )}

      {/* Curated quick-picks */}
      {!query && (
        <div style={{ flexShrink: 0 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#3a4258', marginBottom: 6 }}>
            Curated events
          </div>
          <div style={{ overflowY: 'auto', maxHeight: 240 }}>
            {HISTORICAL_EVENTS.slice(0, 8).map((event) => (
              <EventCard
                key={event.id}
                event={event}
                active={event.id === activeEventId}
                onClick={() => setActiveEvent(event.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sidebar shell ────────────────────────────────────────────────────────────

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, activeTab, setActiveTab } = useAppStore();
  const [detailOpen, setDetailOpen] = useState(true);

  return (
    <>
      {/* Open button when collapsed */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          title="Open sidebar"
          style={{
            position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
            zIndex: 20, width: 26, height: 52, borderRadius: 5,
            background: '#0f1117', border: '1px solid #1e2333',
            color: '#8892a4', cursor: 'pointer', fontSize: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >›</button>
      )}

      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 296,
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s cubic-bezier(0.4,0,0.2,1)',
        zIndex: 15, display: 'flex', flexDirection: 'column',
        background: '#090a10', borderRight: '1px solid #1a1e2e',
      }}>

        {/* Header */}
        <div style={{
          padding: '14px 14px 10px', borderBottom: '1px solid #1a1e2e',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
        }}>
          <div>
            <div style={{ fontSize: 15.5, fontWeight: 700, letterSpacing: '-0.02em', color: '#e8eaf0' }}>
              ter<span style={{ color: '#4a9eff' }}>RAIN</span>
            </div>
            <div style={{ fontSize: 9.5, color: '#3a4258', letterSpacing: '0.07em', textTransform: 'uppercase', marginTop: 1 }}>
              3D Terrain Explorer
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{
              width: 24, height: 24, borderRadius: 5,
              background: 'transparent', border: '1px solid #1e2333',
              color: '#4a5268', cursor: 'pointer', fontSize: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            title="Collapse"
          >‹</button>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', padding: '7px 10px', gap: 3,
          borderBottom: '1px solid #1a1e2e', flexShrink: 0,
        }}>
          {(['events', 'search'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1, padding: '5px 0', borderRadius: 5, border: 'none',
                background: activeTab === tab ? '#1a1e2e' : 'transparent',
                color: activeTab === tab ? '#e8eaf0' : '#3a4258',
                cursor: 'pointer', fontSize: 12,
                fontWeight: activeTab === tab ? 600 : 400,
                transition: 'all 0.12s', textTransform: 'capitalize',
              }}
            >
              {tab === 'events' ? '⚡ Events' : '🔍 Search'}
            </button>
          ))}
        </div>

        {/* Active event detail */}
        <div style={{ padding: '10px 10px 0', flexShrink: 0 }}>
          <button
            onClick={() => setDetailOpen(!detailOpen)}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: 'none', border: 'none', color: '#3a4258',
              cursor: 'pointer', fontSize: 9.5, letterSpacing: '0.06em',
              textTransform: 'uppercase', marginBottom: 6, padding: 0,
            }}
          >
            <span style={{ transition: 'transform 0.12s', display: 'inline-block', transform: detailOpen ? 'rotate(90deg)' : '' }}>›</span>
            Active Location
          </button>
          {detailOpen && <EventDetail />}
        </div>

        {/* Main scrollable area */}
        <div style={{ flex: 1, overflow: 'hidden', padding: '10px', display: 'flex', flexDirection: 'column' }}>
          {activeTab === 'events' ? <EventsList /> : <LocationSearch />}
        </div>
      </div>
    </>
  );
}
