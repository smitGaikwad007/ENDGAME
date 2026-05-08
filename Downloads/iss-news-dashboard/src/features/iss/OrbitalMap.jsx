import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// High-tech ISS icon
const issTrackerIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [60, 60],
  iconAnchor: [30, 30],
  className: 'drop-shadow-[0_0_10px_rgba(102,252,241,0.8)]'
});

export default function OrbitalMap({ telemetry }) {
  const { positions, astronauts } = telemetry;
  
  if (!positions || positions.length === 0) {
    return (
      <div className="glass-panel h-[450px] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin"></div>
        <p className="text-neon-cyan font-mono animate-pulse">Acquiring Orbital Lock...</p>
      </div>
    );
  }

  const latest = positions[positions.length - 1];
  const trajectory = positions.map(p => [p.lat, p.lon]);

  return (
    <div className="glass-panel p-1 flex flex-col h-[450px] relative overflow-hidden group">
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-neon-cyan z-10 opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-neon-purple z-10 opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-neon-purple z-10 opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-neon-cyan z-10 opacity-50 group-hover:opacity-100 transition-opacity"></div>

      <div className="absolute top-4 left-4 z-[400] bg-space-900/80 px-3 py-1 rounded backdrop-blur border border-white/10 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></div>
        <span className="font-mono text-xs text-neon-cyan tracking-widest">LIVE TRAJECTORY</span>
      </div>

      <div className="w-full h-full rounded-xl overflow-hidden relative z-0">
        <MapContainer center={[latest.lat, latest.lon]} zoom={3} style={{ height: '100%', width: '100%', background: '#0b0c10' }}>
          {/* CartoDB Dark Matter tiles for a space-like look */}
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <Marker position={[latest.lat, latest.lon]} icon={issTrackerIcon}>
            <Popup className="orbital-popup">
              <div className="bg-space-900 text-white p-2 rounded border border-neon-cyan/30">
                <h4 className="font-bold text-neon-cyan mb-1 font-mono text-sm">ISS COMMAND MODULE</h4>
                <p className="text-xs text-gray-300">Lat: {latest.lat.toFixed(4)}°</p>
                <p className="text-xs text-gray-300">Lon: {latest.lon.toFixed(4)}°</p>
                <p className="text-xs text-gray-300 mt-1 pt-1 border-t border-white/10">
                  Crew Size: <span className="text-neon-purple font-bold">{astronauts?.number || 0}</span>
                </p>
              </div>
            </Popup>
          </Marker>
          {trajectory.length > 1 && (
            <Polyline 
              positions={trajectory} 
              color="#66fcf1" 
              weight={4} 
              opacity={0.6}
              dashArray="10, 10" 
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
