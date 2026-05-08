import React from 'react';
import { Activity, Map, Users, Zap } from 'lucide-react';

export default function TelemetryPanel({ telemetry }) {
  const { positions, speed, nearestPlace, astronauts, isLive, setIsLive, fetchTelemetry } = telemetry;
  
  const latest = positions.length > 0 ? positions[positions.length - 1] : { lat: 0, lon: 0 };

  return (
    <div className="glass-panel p-6">
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Activity className="text-neon-cyan" />
            Vessel Telemetry
          </h2>
          <p className="text-xs text-gray-400 font-mono mt-1">SYS_STATUS: OPTIMAL // ORBIT: LEO</p>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={fetchTelemetry}
             className="px-4 py-2 bg-space-700/50 hover:bg-space-700 text-white text-xs font-mono rounded border border-white/10 transition-colors"
           >
             SYNC
           </button>
           <button 
             onClick={() => setIsLive(!isLive)}
             className={`px-4 py-2 text-xs font-mono rounded border transition-colors flex items-center gap-2 ${
               isLive 
                 ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan shadow-[0_0_10px_rgba(102,252,241,0.2)]' 
                 : 'bg-space-700/50 border-white/10 text-gray-400'
             }`}
           >
             <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-neon-cyan animate-pulse' : 'bg-gray-500'}`}></div>
             {isLive ? 'AUTO-LINK ON' : 'AUTO-LINK OFF'}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<Map className="text-neon-cyan" size={20} />}
          label="COORDINATES"
          value={`${latest.lat.toFixed(4)}°, ${latest.lon.toFixed(4)}°`}
        />
        <StatCard 
          icon={<Zap className="text-yellow-400" size={20} />}
          label="VELOCITY"
          value={`${speed.toFixed(1)} km/h`}
          highlight
        />
        <StatCard 
          icon={<Activity className="text-neon-purple" size={20} />}
          label="PROXIMITY ZONE"
          value={nearestPlace}
          truncate
        />
        <StatCard 
          icon={<Users className="text-green-400" size={20} />}
          label="ACTIVE CREW"
          value={astronauts.number.toString()}
          subValue={astronauts.names.slice(0, 2).join(', ') + (astronauts.names.length > 2 ? '...' : '')}
        />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, highlight, truncate }) {
  return (
    <div className={`p-4 rounded-xl border bg-space-800/30 ${highlight ? 'border-neon-cyan/30 shadow-[inset_0_0_20px_rgba(102,252,241,0.05)]' : 'border-white/5'} relative overflow-hidden group hover:border-white/20 transition-all`}>
      <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110">
        {icon && React.cloneElement(icon, { size: 80 })}
      </div>
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <span className="text-xs font-mono text-gray-400 tracking-wider">{label}</span>
      </div>
      <div className={`text-xl font-bold text-white font-mono ${truncate ? 'truncate' : ''}`} title={value}>
        {value}
      </div>
      {subValue && (
        <div className="text-xs text-gray-500 mt-1 truncate" title={subValue}>{subValue}</div>
      )}
    </div>
  );
}
