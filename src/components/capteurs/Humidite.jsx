import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';

export default function Humidite({ valeur }) {
  const couleur = valeur >= 90 ? '#ef4444' : valeur >= 80 ? '#f59e0b' : '#3b82f6';

  return (
    <div style={{ ...card, alignItems: 'center', display: 'flex', flexDirection: 'column' }}>
      <p style={titre}>💧 Humidité</p>
      <div style={{ position: 'relative', width: '100%', height: 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart innerRadius="60%" outerRadius="90%"
            data={[{ valeur, fill: couleur }]} startAngle={180} endAngle={0}>
            <RadialBar dataKey="valeur" cornerRadius={10}
              background={{ fill: '#0f172a' }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div style={{
          position: 'absolute', bottom: 10,
          left: '50%', transform: 'translateX(-50%)', textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: couleur }}>
            {valeur.toFixed(0)}%
          </div>
          <div style={{ fontSize: '0.6rem', color: '#475569', letterSpacing: 2 }}>
            HUMIDITÉ
          </div>
        </div>
      </div>
    </div>
  );
}

const card  = { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 18 };
const titre = { fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14 };