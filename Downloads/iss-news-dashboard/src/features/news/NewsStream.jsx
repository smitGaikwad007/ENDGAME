import React from 'react';
import { format } from 'date-fns';
import { Globe, ExternalLink, RefreshCw } from 'lucide-react';

export default function NewsStream({ newsData }) {
  const { newsList, isLoading, fetchError, fetchGlobalNews } = newsData;

  return (
    <div className="glass-panel p-6 flex flex-col h-[600px]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Globe className="text-neon-purple" />
            Intel Feed
          </h2>
          <p className="text-xs text-gray-400 font-mono mt-1">SOURCE: GLOBAL NETWORK</p>
        </div>
        <button 
          onClick={() => fetchGlobalNews(true)}
          className="p-2 bg-space-700/50 hover:bg-space-700 text-white rounded border border-white/10 transition-colors group"
          title="Refresh Feed"
        >
          <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
        </button>
      </div>

      <div className="flex-grow overflow-y-auto pr-2 space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4 text-neon-purple">
             <RefreshCw className="animate-spin" size={32} />
             <p className="font-mono text-sm animate-pulse">Decrypting transmission...</p>
          </div>
        ) : fetchError ? (
          <div className="p-4 border border-red-500/30 bg-red-500/10 rounded-xl text-red-400 font-mono text-sm">
            [ERR] INTEL_FAIL: {fetchError}
          </div>
        ) : newsList.length === 0 ? (
          <div className="text-center py-10 text-gray-500 font-mono">
            NO SIGNALS DETECTED
          </div>
        ) : (
          newsList.map((item, idx) => (
            <div key={item.id} className="group relative bg-space-800/40 border border-white/5 rounded-xl p-4 hover:bg-space-800/60 hover:border-neon-purple/50 transition-all">
              <div className="absolute top-0 left-0 w-1 h-full bg-neon-purple/0 group-hover:bg-neon-purple/100 rounded-l-xl transition-colors"></div>
              
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-mono text-neon-purple uppercase px-2 py-0.5 bg-neon-purple/10 rounded border border-neon-purple/20">
                  {item.source}
                </span>
                <span className="text-xs text-gray-500 font-mono">
                  {format(item.timestamp, 'HH:mm • dd MMM')}
                </span>
              </div>
              
              <h3 className="text-white font-bold text-sm mb-2 line-clamp-2 group-hover:text-neon-purple transition-colors">
                {item.title}
              </h3>
              
              <p className="text-gray-400 text-xs mb-4 line-clamp-2">
                {item.excerpt}
              </p>

              <div className="flex justify-between items-center mt-auto border-t border-white/5 pt-3">
                <span className="text-[10px] text-gray-500 truncate max-w-[60%]">
                  OP: {item.author}
                </span>
                <a 
                  href={item.url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-neon-cyan hover:text-white flex items-center gap-1 text-xs font-mono transition-colors"
                >
                  ACCESS FILE <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
