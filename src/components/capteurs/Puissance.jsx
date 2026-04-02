import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Puissance({ historique, energieTotale, pic }) {
  return (
    <div style={card}>
      <p style={titre}>💡 Puissance produite (W)</p>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={historique}>
          <defs>
            <linearGradient id="gradP" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis dataKey="heure" tick={{ fill: '#475569', fontSize: 9 }}
            tickLine={false} interval="preserveStartEnd" />
          <YAxis domain={[0, 25]} tick={{ fill: '#475569', fontSize: 10 }}
            unit="W" tickLine={false} width={40} />
          <Tooltip contentStyle={tooltip} formatter={v => [`${v} W`, 'Puissance']} />
          <Area type="monotone" dataKey="valeur" stroke="#f59e0b"
            fill="url(#gradP)" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', gap: 20, marginTop: 10, fontSize: '0.7rem', color: '#475569' }}>
        <span>Énergie totale : <b style={{ color: '#94a3b8' }}>{energieTotale} Wh</b></span>
        <span>Pic : <b style={{ color: '#94a3b8' }}>{pic} W</b></span>
      </div>
    </div>
  );
}

const card    = { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 18 };
const titre   = { fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14 };
const tooltip = { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 };