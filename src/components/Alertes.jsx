export default function Alertes({ alertes, onEffacer }) {
  return (
    <div style={card}>
      <div style={{ ...titre, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>🔔 Alert Log</span>
        <button onClick={onEffacer} style={{
          background: 'none', border: '1px solid #334155', color: '#64748b',
          cursor: 'pointer', padding: '2px 10px', borderRadius: 4, fontSize: '0.65rem',
        }}>Clear all</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
        {alertes.length === 0
          ? <div style={{ textAlign: 'center', color: '#22c55e', padding: '30px 0', fontSize: '0.8rem' }}>
              ✓ No active alerts
            </div>
          : alertes.map((a, i) => (
            <div key={i} style={{
              padding: '8px 12px', borderRadius: 8, fontSize: '0.75rem',
              borderLeft: `3px solid ${a.niveau === 'danger' ? '#ef4444' : a.niveau === 'warning' ? '#f59e0b' : '#3b82f6'}`,
              background: a.niveau === 'danger' ? 'rgba(239,68,68,0.07)' : 'rgba(245,158,11,0.07)',
            }}>
              <div style={{ fontWeight: 600, color: '#e2e8f0', marginBottom: 2 }}>{a.icone} {a.message}</div>
              <div style={{ color: '#475569', fontSize: '0.65rem' }}>{a.heure}</div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

const card  = { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 18 };
const titre = { fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14, display: 'flex' };
