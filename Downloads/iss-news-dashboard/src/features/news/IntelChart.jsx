import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChart3 } from 'lucide-react';

export default function IntelChart({ newsList }) {
  const chartData = useMemo(() => {
    if (!newsList || newsList.length === 0) return [];
    
    const sourceCount = newsList.reduce((acc, item) => {
      const source = item.source.length > 15 ? item.source.substring(0, 15) + '...' : item.source;
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(sourceCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // top 5
  }, [newsList]);

  if (chartData.length === 0) return null;

  return (
    <div className="glass-panel p-6 h-[300px] flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="text-neon-purple" size={18} />
        <h3 className="text-white font-bold text-sm tracking-wider font-mono">INTEL DISTRIBUTION</h3>
      </div>
      <div className="flex-grow w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="rgba(255,255,255,0.3)" 
              fontSize={10} 
              tickMargin={10} 
              tickLine={false}
              angle={-45}
              textAnchor="end"
              height={40}
            />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: 'rgba(11,12,16,0.9)', border: '1px solid rgba(176,38,255,0.3)', borderRadius: '8px' }}
              itemStyle={{ color: '#b026ff', fontWeight: 'bold' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} animationDuration={1000}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#b026ff' : '#66fcf1'} opacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
