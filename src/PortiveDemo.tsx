import React from 'react';
import {
  Series,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
  spring,
  Easing,
} from 'remotion';

// ─── Design Tokens ────────────────────────────────────────────
const SIDEBAR_BG = '#161630';
const APP_BG = '#eef0f8';
const CARD = '#ffffff';
const BRAND = '#4f46e5';
const TEXT = '#0f172a';
const TEXT_MID = '#374151';
const TEXT_GRAY = '#6b7280';
const GREEN = '#10b981';
const GREEN_BG = '#d1fae5';
const GREEN_TEXT = '#065f46';
const AMBER = '#f59e0b';
const AMBER_BG = '#fef3c7';
const AMBER_TEXT = '#92400e';
const RED = '#ef4444';
const RED_BG = '#fee2e2';
const RED_TEXT = '#991b1b';
const PURPLE_BG = '#ede9fe';
const PURPLE_TEXT = '#4c1d95';
const TEAL = '#14b8a6';

// ─── Cursor ───────────────────────────────────────────────────
const Cursor: React.FC<{ x: number; y: number; clicking?: boolean }> = ({ x, y, clicking }) => (
  <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', zIndex: 1000, transform: `scale(${clicking ? 0.82 : 1})`, transformOrigin: 'top left' }}>
    <svg width="26" height="34" viewBox="0 0 26 34" fill="none">
      <path d="M2 2L2 28L8 21L13 31L16 29.5L11.5 20L20 20L2 2Z" fill="white" stroke="#1e1b4b" strokeWidth="2" strokeLinejoin="round" />
    </svg>
    {clicking && (
      <div style={{ position: 'absolute', top: -6, left: -6, width: 30, height: 30, borderRadius: '50%', border: `2.5px solid ${BRAND}88` }} />
    )}
  </div>
);

// ─── Badge ────────────────────────────────────────────────────
type BadgeType = 'booked' | 'info' | 'missed' | 'scheduled';
const BADGE_CFG: Record<BadgeType, { bg: string; color: string; dot: string; label: string }> = {
  booked:    { bg: GREEN_BG,  color: GREEN_TEXT,  dot: GREEN,  label: 'Booked' },
  info:      { bg: PURPLE_BG, color: PURPLE_TEXT, dot: BRAND,  label: 'Info only' },
  missed:    { bg: RED_BG,    color: RED_TEXT,    dot: RED,    label: 'Missed' },
  scheduled: { bg: AMBER_BG,  color: AMBER_TEXT,  dot: AMBER,  label: 'Scheduled' },
};
const Badge: React.FC<{ type: BadgeType }> = ({ type }) => {
  const c = BADGE_CFG[type];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, backgroundColor: c.bg, color: c.color, borderRadius: 100, padding: '3px 11px', fontSize: 11, fontWeight: 600 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: c.dot, display: 'inline-block' }} />
      {c.label}
    </span>
  );
};

// ─── Sidebar Icon SVGs ────────────────────────────────────────
type IconName = 'clock' | 'grid' | 'person' | 'phone' | 'calendar' | 'chart' | 'globe' | 'gear' | 'sun' | 'logout';
const Icon: React.FC<{ name: IconName; color: string }> = ({ name, color }) => {
  const s = { width: 18, height: 18 } as React.CSSProperties;
  const props = { viewBox: '0 0 20 20', style: s, fill: 'none' } as React.SVGProps<SVGSVGElement>;
  switch (name) {
    case 'clock':    return <svg {...props}><circle cx="10" cy="10" r="8" stroke={color} strokeWidth="1.5"/><path d="M10 6v4l3 2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case 'grid':     return <svg {...props}><rect x="2" y="2" width="6" height="6" rx="1" stroke={color} strokeWidth="1.5"/><rect x="12" y="2" width="6" height="6" rx="1" stroke={color} strokeWidth="1.5"/><rect x="2" y="12" width="6" height="6" rx="1" stroke={color} strokeWidth="1.5"/><rect x="12" y="12" width="6" height="6" rx="1" stroke={color} strokeWidth="1.5"/></svg>;
    case 'person':   return <svg {...props}><circle cx="10" cy="6" r="3" stroke={color} strokeWidth="1.5"/><path d="M3 18c0-3.866 3.134-7 7-7s7 3.134 7 7" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case 'phone':    return <svg {...props}><path d="M3 3l3 1 1 3-1.5 1.5C7 11 9 13 12.5 14l1.5-1.5 3 1L17 17l-2.5 1C5 17 3 7 4 3.5L3 3z" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/></svg>;
    case 'calendar': return <svg {...props}><rect x="2" y="4" width="16" height="14" rx="2" stroke={color} strokeWidth="1.5"/><path d="M6 2v4M14 2v4M2 9h16" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case 'chart':    return <svg {...props}><path d="M2 16l4-6 4 3 4-8 4 3" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    case 'globe':    return <svg {...props}><circle cx="10" cy="10" r="8" stroke={color} strokeWidth="1.5"/><path d="M2 10h16M10 2c-2 3-3 5-3 8s1 5 3 8M10 2c2 3 3 5 3 8s-1 5-3 8" stroke={color} strokeWidth="1.5"/></svg>;
    case 'gear':     return <svg {...props}><circle cx="10" cy="10" r="3" stroke={color} strokeWidth="1.5"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.5 4.5l1.5 1.5M14 14l1.5 1.5M4.5 15.5L6 14M14 6l1.5-1.5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case 'sun':      return <svg {...props}><circle cx="10" cy="10" r="3" stroke={color} strokeWidth="1.5"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.5 4.5l1.5 1.5M14 14l1.5 1.5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case 'logout':   return <svg {...props}><path d="M8 4H4v12h4M13 7l3 3-3 3M7 10h9" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  }
};

// ─── App Shell ────────────────────────────────────────────────
type ActivePage = 'overview' | 'calls' | 'appointments' | 'analytics';
const NAV: { id: string; icon: IconName; page?: ActivePage }[] = [
  { id: 'overview',      icon: 'clock',    page: 'overview' },
  { id: 'grid',          icon: 'grid' },
  { id: 'contacts',      icon: 'person' },
  { id: 'calls',         icon: 'phone',    page: 'calls' },
  { id: 'appointments',  icon: 'calendar', page: 'appointments' },
  { id: 'analytics',     icon: 'chart',    page: 'analytics' },
  { id: 'integrations',  icon: 'globe' },
  { id: 'settings',      icon: 'gear' },
];

const AppShell: React.FC<{ active: ActivePage; title: string; children: React.ReactNode }> = ({ active, title, children }) => (
  <div style={{ display: 'flex', width: '100%', height: '100%', fontFamily: 'system-ui,-apple-system,"Segoe UI",sans-serif' }}>
    {/* Sidebar */}
    <div style={{ width: 64, background: SIDEBAR_BG, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 0', flexShrink: 0, gap: 2 }}>
      <div style={{ width: 34, height: 34, borderRadius: 8, background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
        <svg width="18" height="20" viewBox="0 0 18 20" fill="none"><circle cx="9" cy="7" r="5" stroke="white" strokeWidth="2"/><path d="M9 12v6M5 15h8" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
      </div>
      {NAV.map(({ id, icon, page }) => {
        const isActive = page === active;
        return (
          <div key={id} style={{ width: 40, height: 40, borderRadius: 10, background: isActive ? BRAND : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={icon} color={isActive ? '#fff' : '#6b7280'} />
          </div>
        );
      })}
      <div style={{ flex: 1 }} />
      <div style={{ width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="sun" color="#6b7280" /></div>
      <div style={{ width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="logout" color="#6b7280" /></div>
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, marginTop: 6 }}>MM</div>
    </div>
    {/* Main */}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ height: 54, background: CARD, borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', padding: '0 28px', justifyContent: 'space-between', flexShrink: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: TEXT }}>{title}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ background: '#f3f4f6', borderRadius: 20, padding: '6px 16px', fontSize: 13, color: TEXT_GRAY }}>Search calls, agents...</div>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700 }}>MM</div>
          <div style={{ background: BRAND, color: '#fff', borderRadius: 20, padding: '7px 16px', fontSize: 13, fontWeight: 600 }}>+ New agent</div>
        </div>
      </div>
      {/* Content */}
      <div style={{ flex: 1, background: APP_BG, overflow: 'hidden', position: 'relative' }}>{children}</div>
    </div>
  </div>
);

// ─── Stat Card ────────────────────────────────────────────────
const StatCard: React.FC<{ label: string; value: string | number; sub?: string; subColor?: string }> = ({ label, value, sub, subColor = TEXT_GRAY }) => (
  <div style={{ background: CARD, borderRadius: 12, padding: '22px 26px', border: '1px solid #e5e7eb', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
    <div style={{ fontSize: 11, color: TEXT_GRAY, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 34, fontWeight: 700, color: TEXT, lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: subColor, marginTop: 8, fontWeight: 500 }}>{sub}</div>}
  </div>
);

// ─── Call Row ─────────────────────────────────────────────────
const CallRow: React.FC<{ name: string; avatarColor: string; outcome: BadgeType; dur: string; time: string; highlight?: boolean }> = ({ name, avatarColor, outcome, dur, time, highlight }) => (
  <tr style={{ borderTop: '1px solid #f3f4f6', background: highlight ? '#f5f3ff' : 'transparent' }}>
    <td style={{ padding: '14px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>M</div>
        <span style={{ fontSize: 14, color: TEXT, fontWeight: 500 }}>{name}</span>
      </div>
    </td>
    <td style={{ padding: '14px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN }} />
        <span style={{ fontSize: 14, color: TEXT_MID }}>Emma</span>
      </div>
    </td>
    <td style={{ padding: '14px 24px' }}><Badge type={outcome} /></td>
    <td style={{ padding: '14px 24px', fontSize: 14, color: TEXT_MID }}>{dur}</td>
    <td style={{ padding: '14px 24px', fontSize: 14, color: TEXT_GRAY }}>{time}</td>
  </tr>
);

// ═══════════════════════════════════════════════════════════════
// SCENE 1 — Hook (96 frames / 4 s)
// ═══════════════════════════════════════════════════════════════
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeOut = interpolate(frame, [3.5 * fps, 4 * fps], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const l1o = interpolate(frame, [0, 0.6 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const l1y = interpolate(frame, [0, 0.6 * fps], [36, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const l2o = interpolate(frame, [0.8 * fps, 1.5 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const l2y = interpolate(frame, [0.8 * fps, 1.5 * fps], [36, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });

  return (
    <AbsoluteFill style={{ background: 'linear-gradient(140deg,#0f0c29 0%,#302b63 55%,#24243e 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fadeOut }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%,rgba(79,70,229,0.18) 0%,transparent 68%)' }} />
      <div style={{ textAlign: 'center', padding: '0 220px', zIndex: 1 }}>
        <div style={{ opacity: l1o, transform: `translateY(${l1y}px)`, fontSize: 68, fontWeight: 800, color: '#fff', lineHeight: 1.15, letterSpacing: -2, fontFamily: 'system-ui,-apple-system,"Segoe UI",sans-serif' }}>
          Every missed call
        </div>
        <div style={{ opacity: l2o, transform: `translateY(${l2y}px)`, fontSize: 68, fontWeight: 800, color: 'rgba(255,255,255,0.72)', lineHeight: 1.15, letterSpacing: -2, marginTop: 6, fontFamily: 'system-ui,-apple-system,"Segoe UI",sans-serif' }}>
          is a missed appointment.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SCENE 2 — Brand (72 frames / 3 s)
// ═══════════════════════════════════════════════════════════════
const BrandScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 1.4 * fps });
  const logoOpacity = interpolate(frame, [0, 0.4 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tagOp = interpolate(frame, [0.9 * fps, 1.6 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const tagY = interpolate(frame, [0.9 * fps, 1.6 * fps], [18, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const fadeOut = interpolate(frame, [2.5 * fps, 3 * fps], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fadeOut }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: logoOpacity, transform: `scale(${logoScale})` }}>
        {/* Logo */}
        <svg width="180" height="200" viewBox="0 0 200 220">
          <ellipse cx="100" cy="86" rx="68" ry="64" fill="#a7f3d0" opacity="0.55" />
          <path d="M100 16 C66 16 38 44 38 78 C38 114 100 178 100 178 C100 178 162 114 162 78 C162 44 134 16 100 16 Z" fill="none" stroke="#374151" strokeWidth="5" strokeLinejoin="round"/>
          <circle cx="100" cy="72" r="26" fill="none" stroke="#374151" strokeWidth="4"/>
          <path d="M84 64 C84 55 102 51 110 62 C118 73 108 85 96 80" fill="none" stroke="#374151" strokeWidth="3.5" strokeLinecap="round"/>
          <circle cx="100" cy="82" r="4" fill="#374151"/>
          <text x="100" y="206" textAnchor="middle" fontSize="34" fontWeight="700" fontFamily="system-ui,-apple-system,sans-serif" fill="#374151">portive</text>
        </svg>
        {/* Tagline */}
        <div style={{ opacity: tagOp, transform: `translateY(${tagY}px)`, fontSize: 22, color: TEXT_MID, fontWeight: 500, fontFamily: 'system-ui,-apple-system,"Segoe UI",sans-serif' }}>
          Your AI front desk, <span style={{ color: TEAL, fontWeight: 700 }}>always on.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SCENE 3 — Dashboard (120 frames / 5 s)
// ═══════════════════════════════════════════════════════════════
const DashboardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneIn  = interpolate(frame, [0, 0.35 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sceneOut = interpolate(frame, [4.5 * fps, 5 * fps], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom     = interpolate(frame, [0, 5 * fps], [1, 1.05], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });

  const c1 = spring({ frame: frame - 0.3 * fps, fps, config: { damping: 200 }, durationInFrames: fps });
  const c2 = spring({ frame: frame - 0.5 * fps, fps, config: { damping: 200 }, durationInFrames: fps });
  const c3 = spring({ frame: frame - 0.7 * fps, fps, config: { damping: 200 }, durationInFrames: fps });
  const c4 = spring({ frame: frame - 0.9 * fps, fps, config: { damping: 200 }, durationInFrames: fps });

  // Rows stagger in
  const rows = [0, 0.2, 0.4, 0.6].map(d =>
    interpolate(frame, [d * fps + 0.4 * fps, d * fps + 1 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );

  const livePulse = interpolate((frame % (fps * 1.4)) / (fps * 1.4), [0, 0.4, 1], [1, 1.6, 1]);
  const agentGlow = interpolate(frame, [2.5 * fps, 3.2 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Cursor moves to agent card
  const cx = interpolate(frame, [0.5 * fps, 2.8 * fps], [500, 1470], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const cy = interpolate(frame, [0.5 * fps, 2.8 * fps], [300, 510], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });

  return (
    <AbsoluteFill style={{ opacity: Math.min(sceneIn, sceneOut) }}>
      <div style={{ width: '100%', height: '100%', transform: `scale(${zoom})`, transformOrigin: 'center center' }}>
        <AppShell active="overview" title="Overview">
          <div style={{ padding: '28px 36px' }}>
            {/* Heading */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontSize: 26, fontWeight: 700, color: TEXT, margin: 0 }}>Good afternoon, Muhammad</h1>
              <p style={{ fontSize: 13, color: TEXT_GRAY, margin: '4px 0 0 0' }}>Friday, April 3 · <span style={{ color: GREEN, fontWeight: 600 }}>1 agent live</span></p>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18, marginBottom: 26 }}>
              {[
                { s: c1, label: 'Total calls today',      value: '0',  sub: 'No calls yet today',     sc: GREEN },
                { s: c2, label: 'Appointments booked',    value: '0',  sub: 'No bookings yet today',   sc: GREEN },
                { s: c3, label: 'Booking rate',           value: '—',  sub: 'No calls yet today',      sc: TEXT_GRAY },
                { s: c4, label: 'Booking sources',        value: '',   sub: 'Source data will appear…', sc: TEXT_GRAY },
              ].map(({ s, label, value, sub, sc }, i) => (
                <div key={i} style={{ opacity: s, transform: `translateY(${interpolate(s, [0, 1], [18, 0])}px)` }}>
                  <StatCard label={label} value={value} sub={sub} subColor={sc} />
                </div>
              ))}
            </div>

            {/* Main row */}
            <div style={{ display: 'flex', gap: 18 }}>
              {/* Recent calls table */}
              <div style={{ flex: 1, background: CARD, borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div style={{ padding: '18px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: TEXT }}>Recent calls</span>
                    <span style={{ background: '#f3f4f6', borderRadius: 20, padding: '2px 10px', fontSize: 11, color: TEXT_GRAY }}>0 today</span>
                  </div>
                  <span style={{ fontSize: 13, color: BRAND, fontWeight: 500 }}>View all →</span>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#fafafa' }}>
                      {['CALLER','AGENT','OUTCOME','DURATION','TIME'].map(h => (
                        <th key={h} style={{ padding: '10px 24px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: TEXT_GRAY, letterSpacing: '0.08em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { o: 'missed' as BadgeType,    c: '#ef4444', dur: '0m 53s', t: '14h ago' },
                      { o: 'info'   as BadgeType,    c: '#3b82f6', dur: '0m 42s', t: '14h ago' },
                      { o: 'info'   as BadgeType,    c: '#10b981', dur: '0m 01s', t: '14h ago' },
                      { o: 'booked' as BadgeType,    c: '#f59e0b', dur: '1m 29s', t: '19h ago' },
                    ].map((r, i) => (
                      <tr key={i} style={{ borderTop: '1px solid #f3f4f6', opacity: rows[i] }}>
                        <td style={{ padding: '12px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: r.c, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700 }}>M</div>
                            <span style={{ fontSize: 14, color: TEXT, fontWeight: 500 }}>Max</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN }} />
                            <span style={{ fontSize: 14, color: TEXT_MID }}>Emma</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 24px' }}><Badge type={r.o} /></td>
                        <td style={{ padding: '12px 24px', fontSize: 14, color: TEXT_MID }}>{r.dur}</td>
                        <td style={{ padding: '12px 24px', fontSize: 14, color: TEXT_GRAY }}>{r.t}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Right sidebar */}
              <div style={{ width: 270, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Agent card */}
                <div style={{
                  background: CARD, borderRadius: 12, padding: '20px',
                  border: `2px solid ${interpolate(agentGlow, [0, 1], [0, 1]) > 0.4 ? BRAND : '#e5e7eb'}`,
                  boxShadow: agentGlow > 0.4 ? `0 0 0 4px ${BRAND}1a` : '0 1px 4px rgba(0,0,0,0.05)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>Active agents</span>
                      <span style={{ background: GREEN_BG, color: GREEN_TEXT, borderRadius: 20, padding: '2px 9px', fontSize: 10, fontWeight: 700 }}>1 live</span>
                    </div>
                    <span style={{ fontSize: 12, color: BRAND, fontWeight: 600 }}>Manage</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: GREEN, transform: `scale(${livePulse})`, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>Emma</div>
                      <div style={{ fontSize: 12, color: TEXT_GRAY }}>+13103410536</div>
                    </div>
                  </div>
                </div>
                {/* Upcoming */}
                <div style={{ background: CARD, borderRadius: 12, padding: '20px', border: '1px solid #e5e7eb', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: TEXT, marginBottom: 10 }}>Upcoming today</div>
                  <div style={{ fontSize: 13, color: TEXT_GRAY }}>No appointments scheduled today</div>
                </div>
              </div>
            </div>
          </div>
        </AppShell>
      </div>
      <Cursor x={cx} y={cy} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SCENE 4 — Calls (120 frames / 5 s)
// ═══════════════════════════════════════════════════════════════
const CallsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneIn  = interpolate(frame, [0, 0.35 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sceneOut = interpolate(frame, [4.5 * fps, 5 * fps], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom     = interpolate(frame, [2 * fps, 3.5 * fps], [1, 1.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });

  const rowOps = [0, 0.18, 0.36, 0.54].map(d =>
    interpolate(frame, [d * fps + 0.3 * fps, d * fps + 0.9 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );
  const summaryOp = interpolate(frame, [2.2 * fps, 2.9 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const rowHover = interpolate(frame, [2 * fps, 2.5 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Cursor: hovers last row then moves to summary
  const cx = interpolate(frame, [0.5 * fps, 1.5 * fps, 2.8 * fps], [300, 650, 650], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const cy = interpolate(frame, [0.5 * fps, 1.5 * fps, 2.8 * fps], [250, 450, 640], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });

  const CALLS = [
    { o: 'missed' as BadgeType, c: '#ef4444', dur: '0m 53s', t: '14h ago', hl: false },
    { o: 'info'   as BadgeType, c: '#3b82f6', dur: '0m 42s', t: '14h ago', hl: false },
    { o: 'info'   as BadgeType, c: '#10b981', dur: '0m 01s', t: '14h ago', hl: false },
    { o: 'booked' as BadgeType, c: '#f59e0b', dur: '1m 29s', t: '19h ago', hl: true  },
  ];

  return (
    <AbsoluteFill style={{ opacity: Math.min(sceneIn, sceneOut) }}>
      <div style={{ width: '100%', height: '100%', transform: `scale(${zoom})`, transformOrigin: '50% 500px' }}>
        <AppShell active="calls" title="Calls">
          <div style={{ padding: '28px 36px' }}>
            <div style={{ marginBottom: 24 }}>
              <h1 style={{ fontSize: 26, fontWeight: 700, color: TEXT, margin: 0 }}>Call History</h1>
              <p style={{ fontSize: 13, color: TEXT_GRAY, margin: '4px 0 0 0' }}>All incoming and outgoing calls</p>
            </div>

            <div style={{ background: CARD, borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', marginBottom: 20 }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: TEXT }}>Recent calls</span>
                {['All','Booked','Info only','Missed'].map((tab, i) => (
                  <div key={tab} style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: i === 0 ? BRAND : '#f3f4f6', color: i === 0 ? '#fff' : TEXT_GRAY }}>{tab}</div>
                ))}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#fafafa' }}>
                    {['CALLER','AGENT','OUTCOME','DURATION','TIME'].map(h => (
                      <th key={h} style={{ padding: '10px 24px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: TEXT_GRAY, letterSpacing: '0.08em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CALLS.map((r, i) => (
                    <tr key={i} style={{ borderTop: '1px solid #f3f4f6', opacity: rowOps[i], background: r.hl && rowHover > 0.5 ? '#f5f3ff' : 'transparent' }}>
                      <td style={{ padding: '14px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', background: r.c, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 700 }}>M</div>
                          <span style={{ fontSize: 14, color: TEXT, fontWeight: 500 }}>Max</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN }} />
                          <span style={{ fontSize: 14, color: TEXT_MID }}>Emma</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 24px' }}><Badge type={r.o} /></td>
                      <td style={{ padding: '14px 24px', fontSize: 14, color: TEXT_MID }}>{r.dur}</td>
                      <td style={{ padding: '14px 24px', fontSize: 14, color: TEXT_GRAY }}>{r.t}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Call summary card */}
            <div style={{ opacity: summaryOp, background: CARD, borderRadius: 12, border: `2px solid ${BRAND}`, padding: '20px 24px', boxShadow: `0 0 0 4px ${BRAND}12` }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: TEXT_GRAY, letterSpacing: '0.1em', marginBottom: 8 }}>CALL SUMMARY · MAX</div>
              <p style={{ fontSize: 14, color: TEXT_MID, margin: 0, lineHeight: 1.65 }}>
                Patient called to schedule a teeth whitening appointment. Emma confirmed availability for Saturday April 4th and booked the slot. Confirmation sent via SMS.
              </p>
              <div style={{ marginTop: 12 }}><Badge type="booked" /></div>
            </div>
          </div>
        </AppShell>
      </div>
      <Cursor x={cx} y={cy} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SCENE 5 — Calendar (96 frames / 4 s)
// ═══════════════════════════════════════════════════════════════
const CalendarScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneIn  = interpolate(frame, [0, 0.35 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sceneOut = interpolate(frame, [3.5 * fps, 4 * fps], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const modalOp = interpolate(frame, [1.6 * fps, 2.2 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const modalS  = spring({ frame: frame - 1.6 * fps, fps, config: { damping: 18, stiffness: 160 }, durationInFrames: fps });
  const apr4Glow = interpolate(frame, [1.1 * fps, 1.6 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const cx = interpolate(frame, [0.4 * fps, 1.2 * fps, 1.5 * fps], [300, 1400, 1380], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const cy = interpolate(frame, [0.4 * fps, 1.2 * fps, 1.5 * fps], [300, 280, 290], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const clicking = frame > 1.2 * fps && frame < 1.55 * fps;

  const WEEKS = [
    [{ d: 29, g: true }, { d: 30, g: true }, { d: 31, g: true }, { d: 1 }, { d: 2, ev: ['George','John'] as string[] }, { d: 3, today: true }, { d: 4, ev: ['Max'] as string[], special: true }],
    [5,6,7,8,9,10,11].map(d => ({ d })),
    [12,13,14,15,16,17,18].map(d => ({ d })),
    [19,20,21,22,23,24,25].map(d => ({ d })),
    [{ d: 26 },{ d: 27 },{ d: 28 },{ d: 29 },{ d: 30 },{ d: 1, g: true },{ d: 2, g: true }],
  ] as { d: number; g?: boolean; today?: boolean; ev?: string[]; special?: boolean }[][];

  return (
    <AbsoluteFill style={{ opacity: Math.min(sceneIn, sceneOut) }}>
      <AppShell active="appointments" title="Appointments">
        <div style={{ padding: '24px 32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 700, color: TEXT, margin: 0 }}>Appointments</h1>
              <p style={{ fontSize: 13, color: TEXT_GRAY, margin: '4px 0 0 0' }}>3 appointments this month</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ display: 'flex', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
                {['Month','List'].map((v, i) => <div key={v} style={{ padding: '7px 16px', fontSize: 13, fontWeight: 500, background: i === 0 ? BRAND : CARD, color: i === 0 ? '#fff' : TEXT_GRAY }}>{v}</div>)}
              </div>
              <div style={{ padding: '7px 16px', borderRadius: 8, background: BRAND, color: '#fff', fontSize: 13, fontWeight: 600 }}>+ New</div>
            </div>
          </div>

          {/* Calendar */}
          <div style={{ background: CARD, borderRadius: 12, border: '1px solid #e5e7eb', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <span style={{ color: TEXT_GRAY, fontSize: 16, cursor: 'pointer' }}>‹</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: TEXT }}>April 2026</span>
              <span style={{ color: TEXT_GRAY, fontSize: 16, cursor: 'pointer' }}>›</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 0 }}>
              {['SUN','MON','TUE','WED','THU','FRI','SAT'].map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: 10, fontWeight: 700, color: TEXT_GRAY, letterSpacing: '0.08em', padding: '6px 0', marginBottom: 4 }}>{d}</div>
              ))}
              {WEEKS.flat().map((cell, i) => {
                const isApr4 = cell.special;
                const hl = isApr4 && apr4Glow > 0.4;
                return (
                  <div key={i} style={{ minHeight: 86, padding: '7px 9px', border: '1px solid #f0f1f8', background: hl ? `rgba(79,70,229,0.06)` : 'transparent', boxShadow: hl ? `inset 0 0 0 2px ${BRAND}50` : 'none', borderRadius: hl ? 4 : 0 }}>
                    <div style={{ width: 26, height: 26, borderRadius: '50%', background: cell.today ? BRAND : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: cell.today ? 700 : 400, color: cell.today ? '#fff' : cell.g ? '#d1d5db' : TEXT }}>
                      {cell.d}
                    </div>
                    {cell.ev && cell.ev.map((e, j) => (
                      <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: j === 0 ? BRAND : AMBER, flexShrink: 0 }} />
                        <span style={{ fontSize: 10, color: TEXT_GRAY }}>{e}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AppShell>

      {/* Appointment modal */}
      {modalOp > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.52 * modalOp})`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: CARD, borderRadius: 16, border: `2px solid ${BRAND}`, width: 480, overflow: 'hidden', opacity: modalOp, transform: `scale(${interpolate(modalS, [0, 1], [0.94, 1])}) translateY(${interpolate(modalS, [0, 1], [28, 0])}px)`, boxShadow: '0 24px 48px rgba(0,0,0,0.18)' }}>
            <div style={{ padding: '24px 28px 20px', borderBottom: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: PURPLE_BG, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="8" r="4" stroke={BRAND} strokeWidth="1.5"/><path d="M3 20c0-4.418 3.582-8 8-8s8 3.582 8 8" stroke={BRAND} strokeWidth="1.5" strokeLinecap="round"/></svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: TEXT }}>Max</div>
                    <div style={{ fontSize: 13, color: TEXT_GRAY }}>Teeth whitening</div>
                  </div>
                </div>
                <span style={{ fontSize: 18, color: TEXT_GRAY }}>✕</span>
              </div>
              <div style={{ marginTop: 12 }}><Badge type="scheduled" /></div>
            </div>
            <div style={{ padding: '20px 28px' }}>
              {[
                { icon: '📅', label: 'Date',   val: 'Saturday, April 4, 2026' },
                { icon: '🕐', label: 'Time',   val: '12:00 AM – 1:00 AM' },
                { icon: '📞', label: 'Phone',  val: '+13103410536' },
                { icon: '📡', label: 'Source', val: 'Ai' },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 16, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 15 }}>{row.icon}</span>
                  <div>
                    <div style={{ fontSize: 11, color: TEXT_GRAY, fontWeight: 500, marginBottom: 2 }}>{row.label}</div>
                    <div style={{ fontSize: 15, color: TEXT, fontWeight: 500 }}>{row.val}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: '14px 28px 22px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ padding: '9px 22px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 14, fontWeight: 500, color: TEXT_MID }}>Close</div>
            </div>
          </div>
        </div>
      )}

      <Cursor x={cx} y={cy} clicking={clicking} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SCENE 6 — Analytics + CTA (72 frames / 3 s)
// ═══════════════════════════════════════════════════════════════
const AnalyticsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneIn = interpolate(frame, [0, 0.35 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const cards = [0, 0.14, 0.28, 0.42].map(d =>
    spring({ frame: frame - d * fps, fps, config: { damping: 200 }, durationInFrames: fps })
  );

  const ctaOp = interpolate(frame, [1.6 * fps, 2.4 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const ctaY  = interpolate(frame, [1.6 * fps, 2.4 * fps], [32, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });

  const STATS = [
    { label: 'Total calls',           value: '14',     sub: 'This week' },
    { label: 'Appointments booked',   value: '3',      sub: '21% book rate' },
    { label: 'Book rate',             value: '21%',    sub: '↑ vs last week' },
    { label: 'Avg duration',          value: '1m 43s', sub: 'Per call' },
  ];

  return (
    <AbsoluteFill style={{ opacity: sceneIn }}>
      <AppShell active="analytics" title="Analytics">
        <div style={{ padding: '28px 36px' }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: TEXT, margin: 0 }}>Analytics</h1>
            <p style={{ fontSize: 13, color: TEXT_GRAY, margin: '4px 0 0 0' }}>Call performance and booking metrics</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18, marginBottom: 22 }}>
            {STATS.map((s, i) => (
              <div key={i} style={{ opacity: cards[i], transform: `translateY(${interpolate(cards[i], [0, 1], [18, 0])}px)` }}>
                <StatCard label={s.label} value={s.value} sub={s.sub} subColor={GREEN} />
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: 'flex', gap: 18 }}>
            {/* Line chart */}
            <div style={{ flex: 2, background: CARD, borderRadius: 12, border: '1px solid #e5e7eb', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: TEXT, marginBottom: 14 }}>Calls over time</div>
              <svg width="100%" height="160" viewBox="0 0 600 160" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                {[0,40,80,120].map(y => <line key={y} x1="0" y1={y+10} x2="600" y2={y+10} stroke="#f0f0f8" strokeWidth="1"/>)}
                <path d="M0 155 L100 155 L200 155 L300 148 L400 130 L500 72 L600 32 L600 160 L0 160 Z" fill="url(#lg)"/>
                <path d="M0 155 L100 155 L200 155 L300 148 L400 130 L500 72 L600 32" stroke="#10b981" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="600" cy="32" r="5" fill="#10b981"/>
              </svg>
            </div>
            {/* Donut chart */}
            <div style={{ flex: 1, background: CARD, borderRadius: 12, border: '1px solid #e5e7eb', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: TEXT, marginBottom: 14 }}>Outcome breakdown</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <svg width="110" height="110" viewBox="0 0 110 110" style={{ flexShrink: 0 }}>
                  <circle cx="55" cy="55" r="38" fill="none" stroke={BRAND} strokeWidth="20" strokeDasharray={`${0.57*239} 239`} strokeDashoffset={`${-239*0.25}`} transform="rotate(-90 55 55)"/>
                  <circle cx="55" cy="55" r="38" fill="none" stroke={GREEN} strokeWidth="20" strokeDasharray={`${0.21*239} 239`} strokeDashoffset={`${-(239*0.25+0.57*239)}`} transform="rotate(-90 55 55)"/>
                  <circle cx="55" cy="55" r="38" fill="none" stroke={RED} strokeWidth="20" strokeDasharray={`${0.21*239} 239`} strokeDashoffset={`${-(239*0.25+0.78*239)}`} transform="rotate(-90 55 55)"/>
                  <text x="55" y="50" textAnchor="middle" fontSize="17" fontWeight="700" fill={TEXT}>14</text>
                  <text x="55" y="64" textAnchor="middle" fontSize="9" fill={TEXT_GRAY}>total calls</text>
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[{ label: 'Info only', color: BRAND, pct: '57%' }, { label: 'Booked', color: GREEN, pct: '21%' }, { label: 'Missed', color: RED, pct: '21%' }].map((o, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 9, height: 9, borderRadius: '50%', background: o.color }} />
                      <span style={{ fontSize: 12, color: TEXT_MID }}>{o.label}</span>
                      <span style={{ fontSize: 11, color: TEXT_GRAY, marginLeft: 4 }}>({o.pct})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </AppShell>

      {/* CTA overlay */}
      <AbsoluteFill style={{ background: 'linear-gradient(140deg,rgba(15,12,41,0.96) 0%,rgba(48,43,99,0.96) 100%)', opacity: ctaOp, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', transform: `translateY(${ctaY}px)` }}>
          <h1 style={{ fontSize: 78, fontWeight: 800, color: '#fff', margin: '0 0 14px 0', letterSpacing: -3, fontFamily: 'system-ui,-apple-system,"Segoe UI",sans-serif' }}>
            Never miss another call.
          </h1>
          <p style={{ fontSize: 22, color: 'rgba(255,255,255,0.68)', margin: 0, fontFamily: 'system-ui,-apple-system,"Segoe UI",sans-serif' }}>
            Portive keeps your front desk running 24/7.
          </p>
          <div style={{ display: 'inline-flex', background: BRAND, borderRadius: 100, padding: '13px 34px', marginTop: 30, fontSize: 17, fontWeight: 600, color: '#fff', fontFamily: 'system-ui,-apple-system,"Segoe UI",sans-serif' }}>
            Get started with Portive →
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// ROOT COMPOSITION — 576 frames = 24 s @ 24 fps
// ═══════════════════════════════════════════════════════════════
export const PortiveProductDemo: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={96}>
      <HookScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={72}>
      <BrandScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={120}>
      <DashboardScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={120}>
      <CallsScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={96}>
      <CalendarScene />
    </Series.Sequence>
    <Series.Sequence durationInFrames={72}>
      <AnalyticsScene />
    </Series.Sequence>
  </Series>
);
