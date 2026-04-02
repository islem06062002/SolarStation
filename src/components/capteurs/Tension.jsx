import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function Tension({ historique }) {
  return (
    <div style={card}>
      <p style={titre}>🔋 Tension batterie (V)</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={historique}>
          <XAxis dataKey="heure" tick={{ fill: '#475569', fontSize: 9 }}
            tickLine={false} interval="preserveStartEnd" />
          <YAxis domain={[9, 15]} tick={{ fill: '#475569', fontSize: 10 }}
            unit="V" tickLine={false} width={40} />
          <Tooltip contentStyle={tooltip} formatter={v => [`${v} V`, 'Tension']} />
          <ReferenceLine y={11.5} stroke="#f59e0b" strokeDasharray="4 2"
            label={{ value: '⚠ 11.5V', fill: '#f59e0b', fontSize: 9 }} />
          <ReferenceLine y={10.5} stroke="#ef4444" strokeDasharray="4 2"
            label={{ value: '✕ 10.5V', fill: '#ef4444', fontSize: 9 }} />
          <Line type="monotone" dataKey="valeur" stroke="#22c55e"
            strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const card    = { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 18 };
const titre   = { fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14 };
const tooltip = { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 };