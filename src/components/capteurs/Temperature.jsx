import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function Temperature({ historique }) {
  const valeurs = historique.map(d => d.valeur);
  const min = valeurs.length ? Math.min(...valeurs).toFixed(1) : '--';
  const max = valeurs.length ? Math.max(...valeurs).toFixed(1) : '--';
  const moy = valeurs.length
    ? (valeurs.reduce((a, b) => a + b, 0) / valeurs.length).toFixed(1)
    : '--';

  return (
    <div style={card}>
      <p style={titre}>🌡️ Température en temps réel</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={historique}>
          <XAxis dataKey="heure" tick={{ fill: '#475569', fontSize: 9 }}
            tickLine={false} interval="preserveStartEnd" />
          <YAxis domain={[0, 80]} tick={{ fill: '#475569', fontSize: 10 }}
            unit="°C" tickLine={false} width={42} />
          <Tooltip contentStyle={tooltip}
            formatter={v => [`${v}°C`, 'Température']} />
          <ReferenceLine y={55} stroke="#f59e0b" strokeDasharray="4 2"
            label={{ value: '⚠ 55°C', fill: '#f59e0b', fontSize: 9 }} />
          <ReferenceLine y={65} stroke="#ef4444" strokeDasharray="4 2"
            label={{ value: '✕ 65°C', fill: '#ef4444', fontSize: 9 }} />
          <Line type="monotone" dataKey="valeur" stroke="#ef4444"
            strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', gap: 20, marginTop: 10, fontSize: '0.7rem', color: '#475569' }}>
        <span>Min : <b style={{ color: '#94a3b8' }}>{min}°C</b></span>
        <span>Moy : <b style={{ color: '#94a3b8' }}>{moy}°C</b></span>
        <span>Max : <b style={{ color: '#94a3b8' }}>{max}°C</b></span>
      </div>
    </div>
  );
}

const card    = { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 18 };
const titre   = { fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14 };
const tooltip = { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 };