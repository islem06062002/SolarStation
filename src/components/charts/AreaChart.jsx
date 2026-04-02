// src/components/charts/AreaChart.jsx
import React from 'react';
import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import theme from '../../config/theme';

const CustomTooltip = ({ active, payload, label, formatter, colors }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div
      style={{
        background: theme.colors.bg[2],
        border: `1px solid ${theme.colors.bg[4]}`,
        borderRadius: theme.borderRadius.lg,
        padding: '12px 16px',
        boxShadow: theme.shadows.lg,
        backdropFilter: 'blur(10px)',
      }}
    >
      <p style={{ 
        color: theme.colors.text.secondary, 
        fontSize: theme.typography.sizes.xs,
        fontFamily: theme.typography.fontFamily.mono,
        marginBottom: '8px',
      }}>
        {label}
      </p>
      
      {payload.map((entry, index) => (
        <div key={index} style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          marginBottom: index < payload.length - 1 ? '4px' : 0,
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: entry.color || colors?.[index] || theme.colors.accent.primary,
          }} />
          <span style={{
            color: theme.colors.text.primary,
            fontSize: theme.typography.sizes.sm,
            fontFamily: theme.typography.fontFamily.mono,
          }}>
            {formatter ? formatter(entry.value, entry.name) : `${entry.value}`}
          </span>
        </div>
      ))}
    </div>
  );
};

const AreaChart = ({ 
  data, 
  areas,
  height = 200,
  showGrid = true,
  yDomain,
  colors = [],
  formatter,
  className = '',
}) => {
  return (
    <ResponsiveContainer width="100%" height={height} className={className}>
      <RechartsAreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        {showGrid && (
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke={theme.colors.bg[4]}
            vertical={false}
          />
        )}
        
        <XAxis 
          dataKey="heure" 
          tick={{ 
            fill: theme.colors.text.tertiary, 
            fontSize: 10,
            fontFamily: theme.typography.fontFamily.mono,
          }}
          tickLine={false}
          axisLine={{ stroke: theme.colors.bg[4] }}
          interval="preserveStartEnd"
        />
        
        <YAxis 
          domain={yDomain || ['auto', 'auto']}
          tick={{ 
            fill: theme.colors.text.tertiary, 
            fontSize: 10,
            fontFamily: theme.typography.fontFamily.mono,
          }}
          tickLine={false}
          axisLine={{ stroke: theme.colors.bg[4] }}
          width={40}
        />
        
        <Tooltip 
          content={<CustomTooltip formatter={formatter} colors={colors} />}
        />
        
        {areas.map((area, index) => (
          <Area
            key={area.key || index}
            type="monotone"
            dataKey={area.key}
            name={area.name}
            stroke={area.color || colors[index] || theme.colors.accent.primary}
            fill={`url(#gradient-${index})`}
            strokeWidth={2}
            dot={false}
          />
        ))}
        
        <defs>
          {areas.map((area, index) => (
            <linearGradient key={index} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={area.color || colors[index] || theme.colors.accent.primary} stopOpacity={0.3} />
              <stop offset="95%" stopColor={area.color || colors[index] || theme.colors.accent.primary} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
      </RechartsAreaChart>
    </ResponsiveContainer>
  );
};

export default AreaChart;