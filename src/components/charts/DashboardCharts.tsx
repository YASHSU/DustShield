import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts';

export function useIsDark() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface TooltipEntry { name: string; value: number; color?: string; fill?: string; unit?: string }

const ChartTooltip: React.FC<{ active?: boolean; payload?: TooltipEntry[]; label?: string }> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-panel p-3 rounded-lg shadow-xl text-xs space-y-1.5">
      {label && <p className="font-semibold text-foreground border-b border-border pb-1">{label}</p>}
      {payload.map((item) => (
        <div key={item.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
          <span className="text-muted-foreground">{item.name}:</span>
          <span className="font-semibold text-foreground">{item.value?.toLocaleString('en-IN')}{item.unit ?? ''}</span>
        </div>
      ))}
    </div>
  );
};

interface TrendChartProps {
  data: object[];
  xKey: string;
  dataKeys: string[];
  colors: string[];
  units?: string[];
  type?: 'area' | 'line' | 'bar';
  height?: number;
  references?: { value: number; label: string; color: string }[];
}

export const TrendChart: React.FC<TrendChartProps> = ({ data, xKey, dataKeys, colors, units = [], type = 'line', height = 280, references = [] }) => {
  const isDark = useIsDark();
  const axis = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.62)';
  const grid = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const margin = { top: 10, right: 12, left: -8, bottom: 0 };

  const shared = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
      <XAxis dataKey={xKey} stroke={axis} fontSize={11} tickLine={false} axisLine={false} minTickGap={36} />
      <YAxis stroke={axis} fontSize={11} tickLine={false} axisLine={false} width={48} />
      <Tooltip content={<ChartTooltip />} />
      {dataKeys.length > 1 && <Legend verticalAlign="top" height={30} iconType="circle" wrapperStyle={{ fontSize: 12 }} />}
      {references.map((r) => (
        <ReferenceLine key={r.label} y={r.value} stroke={r.color} strokeDasharray="5 4" label={{ value: r.label, position: 'insideTopRight', fontSize: 10, fill: axis }} />
      ))}
    </>
  );

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'area' ? (
          <AreaChart data={data} margin={margin}>
            {shared}
            {dataKeys.map((key, i) => (
              <Area key={key} type="monotone" dataKey={key} stroke={colors[i]} strokeWidth={2} fill={colors[i]} fillOpacity={0.14} unit={units[i]} connectNulls />
            ))}
          </AreaChart>
        ) : type === 'bar' ? (
          <BarChart data={data} margin={margin}>
            {shared}
            {dataKeys.map((key, i) => <Bar key={key} dataKey={key} fill={colors[i]} radius={[4, 4, 0, 0]} unit={units[i]} />)}
          </BarChart>
        ) : (
          <LineChart data={data} margin={margin}>
            {shared}
            {dataKeys.map((key, i) => (
              <Line key={key} type="monotone" dataKey={key} stroke={colors[i]} strokeWidth={2} dot={false} unit={units[i]} connectNulls />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};
