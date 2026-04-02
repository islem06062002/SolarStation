import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Courant({ historique }) {
  return (
    <div style={card}>
      <p style={titre}>⚡ Courant (A)</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={historique}>
          <XAxis dataKey="heure" tick={{ fill: '#475569', fontSize: 9 }}
            tickLine={false} interval="preserveStartEnd" />
          <YAxis domain={[0, 6]} tick={{ fill: '#475569', fontSize: 10 }}
            unit="A" tickLine={false} width={35} />
          <Tooltip contentStyle={tooltip} formatter={v => [`${v} A`, 'Courant']} />
          <Bar dataKey="valeur" fill="#f59e0b" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const card    = { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 18 };
const titre   = { fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14 };
const tooltip = { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 };