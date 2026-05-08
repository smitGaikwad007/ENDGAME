import React from 'react';
import TelemetryPanel from './features/iss/TelemetryPanel';
import OrbitalMap from './features/iss/OrbitalMap';
import VelocityChart from './features/iss/VelocityChart';
import NewsStream from './features/news/NewsStream';
import IntelChart from './features/news/IntelChart';
import AICommandCenter from './features/chat/AICommandCenter';
import { useISS } from './features/iss/useISS';
import { useNews } from './features/news/useNews';

function App() {
  const telemetryData = useISS();
  const newsData = useNews();

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col max-w-[1600px] mx-auto gap-6 relative">
      {/* Abstract Background Elements */}
      <div className="fixed top-20 left-10 w-[500px] h-[500px] bg-neon-cyan/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-20 right-10 w-[600px] h-[600px] bg-neon-purple/5 rounded-full blur-[150px] pointer-events-none"></div>

      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 mb-2 relative z-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></span>
            <span className="text-red-400 font-mono tracking-[0.2em] text-xs">LIVE SATELLITE UPLINK</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight uppercase">
            Astro<span className="text-gradient">Dash</span>
          </h1>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-4 font-mono text-sm text-gray-400">
          <div className="px-3 py-1 border border-white/10 rounded bg-space-800/50">
            SEC: ENCRYPTED
          </div>
          <div className="px-3 py-1 border border-white/10 rounded bg-space-800/50">
            NET: STABLE
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 flex-grow">
        
        {/* Left/Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <TelemetryPanel telemetry={telemetryData} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <VelocityChart speedHistory={telemetryData.speedHistory} />
            <IntelChart newsList={newsData.newsList} />
          </div>

          <OrbitalMap telemetry={telemetryData} />
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           <AICommandCenter telemetry={telemetryData} />
           <NewsStream newsData={newsData} />
        </div>

      </main>
    </div>
  );
}

export default App;
