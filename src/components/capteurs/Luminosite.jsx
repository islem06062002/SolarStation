import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Luminosite({ historique }) {
  return (
    <div style={card}>
      <p style={titre}>☀️ Luminosité — LDR1 & LDR2 (lux)</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={historique}>
          <XAxis dataKey="heure" tick={{ fill: '#475569', fontSize: 9 }}
            tickLine={false} interval="preserveStartEnd" />
          <YAxis domain={[0, 1100]} tick={{ fill: '#475569', fontSize: 10 }}
            unit="lx" tickLine={false} width={45} />
          <Tooltip contentStyle={tooltip}
            formatter={(v, name) => [`${v} lux`, name]} />
          <Legend wrapperStyle={{ fontSize: '0.72rem', color: '#94a3b8' }} />
          <Line type="monotone" dataKey="ldr1" name="LDR 1"
            stroke="#f59e0b" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="ldr2" name="LDR 2"
            stroke="#fde047" strokeWidth={2} strokeDasharray="5 3" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const card    = { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 18 };
const titre   = { fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14 };
const tooltip = { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 };