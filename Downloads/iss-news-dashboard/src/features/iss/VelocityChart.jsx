import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';

export default function VelocityChart({ speedHistory }) {
  if (!speedHistory || speedHistory.length === 0) return null;

  const data = speedHistory.map(d => ({
    time: d.time.substring(0, 5), // 'HH:mm'
    speed: Math.round(d.speed)
  }));

  // Calculate min and max for Y-axis domain
  const speeds = data.map(d => d.speed);
  const minSpeed = Math.min(...speeds) - 50;
  const maxSpeed = Math.max(...speeds) + 50;

  return (
    <div className="glass-panel p-6 h-[300px] flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="text-neon-cyan" size={18} />
        <h3 className="text-white font-bold text-sm tracking-wider font-mono">VELOCITY TRENDS</h3>
      </div>
      <div className="flex-grow w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#66fcf1" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#66fcf1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={10} tickMargin={10} tickLine={false} />
            <YAxis domain={[minSpeed, maxSpeed]} stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(11,12,16,0.9)', border: '1px solid rgba(102,252,241,0.3)', borderRadius: '8px' }}
              itemStyle={{ color: '#66fcf1', fontWeight: 'bold' }}
              labelStyle={{ color: '#aaa', fontSize: '12px' }}
            />
            <Area type="monotone" dataKey="speed" stroke="#66fcf1" strokeWidth={3} fillOpacity={1} fill="url(#colorSpeed)" animationDuration={1000} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
