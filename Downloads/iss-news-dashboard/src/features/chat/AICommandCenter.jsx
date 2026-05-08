import React, { useState, useEffect, useRef } from 'react';
import { Cpu, Send, Terminal } from 'lucide-react';

export default function AICommandCenter({ telemetry }) {
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('ai_core_history');
    return saved ? JSON.parse(saved) : [{ role: 'assistant', content: 'SYSTEM ONLINE. I am the central AI matrix. Query me regarding orbital telemetry or global intel.' }];
  });
  const [inputStr, setInputStr] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('ai_core_history', JSON.stringify(history.slice(-20)));
    }
  }, [history]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isProcessing]);

  const generateContext = () => {
    const { speed, nearestPlace, astronauts, positions } = telemetry;
    const latest = positions.length > 0 ? positions[positions.length - 1] : { lat: 0, lon: 0 };
    
    let newsCtx = 'NO DATA';
    const cachedNews = localStorage.getItem('space_news_cache');
    if (cachedNews) {
      const { data } = JSON.parse(cachedNews);
      if (data?.length) {
        newsCtx = data.slice(0,3).map(n => `[${n.source}] ${n.title}`).join(' | ');
      }
    }

    return `You are the central AI of a space station tracking dashboard.
RULES:
1. ONLY answer using the provided DATA BLOCK. Do not hallucinate external knowledge.
2. If data is missing, reply: "DATA NOT FOUND IN DATABANKS."
3. Speak in a highly technical, brief, futuristic tone. Use terms like "Affirmative", "Telemetry indicates", etc. Keep answers under 3 sentences.

DATA BLOCK:
- Coordinates: LAT ${latest.lat.toFixed(4)}, LON ${latest.lon.toFixed(4)}
- Velocity: ${speed.toFixed(2)} km/h
- Current Zone: ${nearestPlace}
- Active Crew (${astronauts.number}): ${astronauts.names.join(', ')}
- Latest Intel: ${newsCtx}`;
  };

  const transmit = async () => {
    if (!inputStr.trim() || isProcessing) return;

    const req = inputStr.trim();
    setHistory(prev => [...prev, { role: 'user', content: req }]);
    setInputStr('');
    setIsProcessing(true);

    try {
      const token = import.meta.env.VITE_AI_TOKEN;
      if (!token) throw new Error('AUTH_TOKEN_MISSING');

      let payload = [...history].slice(-8);
      payload = payload.filter(m => !(m.role === 'assistant' && m.content.includes('SYSTEM ONLINE')));
      
      while (payload.length && payload[0].role !== 'user') payload.shift();

      const validSeq = [];
      let nextRole = 'user';
      for (const msg of payload) {
         if (msg.role === nextRole) {
            validSeq.push(msg);
            nextRole = nextRole === 'user' ? 'assistant' : 'user';
         }
      }
      if (validSeq.length && validSeq[validSeq.length - 1].role === 'user') {
         validSeq.pop();
      }

      const sysMsg = { role: 'system', content: generateContext() };

      const res = await fetch('https://router.huggingface.co/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'mistralai/Mistral-7B-Instruct-v0.2:featherless-ai',
          messages: [sysMsg, ...validSeq, { role: 'user', content: req }],
          max_tokens: 150,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'API_FAIL');
      
      const reply = data.choices?.[0]?.message?.content || 'ERR_EMPTY_RESPONSE';
      setHistory(prev => [...prev, { role: 'assistant', content: reply }]);

    } catch (err) {
      setHistory(prev => [...prev, { role: 'assistant', content: `[CRITICAL_ERR] ${err.message}` }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') transmit();
  };

  return (
    <div className="glass-panel p-6 flex flex-col h-[600px]">
      <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-4">
         <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <Cpu className="text-neon-cyan" />
              AI Core
            </h2>
            <p className="text-xs text-gray-400 font-mono mt-1">STATUS: ONLINE // SECURITY: OMEGA</p>
         </div>
         <button 
           onClick={() => setHistory([{ role: 'assistant', content: 'MEMORY WIPED. SYSTEM ONLINE.' }])}
           className="text-[10px] text-gray-500 border border-gray-600 px-2 py-1 rounded hover:bg-red-500/20 hover:border-red-500 hover:text-red-400 transition-colors"
         >
           WIPE MEMORY
         </button>
      </div>

      <div className="flex-grow overflow-y-auto space-y-4 pr-2 custom-scrollbar mb-4 font-mono text-sm">
        {history.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-lg border ${
              msg.role === 'user' 
                ? 'bg-neon-cyan/10 border-neon-cyan/30 text-neon-cyan' 
                : 'bg-space-800/80 border-white/10 text-gray-300'
            }`}>
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-2 mb-1 opacity-50">
                  <Terminal size={12} /> <span className="text-[10px]">SYS_REPLY</span>
                </div>
              )}
              {msg.content}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className="max-w-[85%] p-3 rounded-lg border bg-space-800/80 border-white/10 text-neon-cyan flex items-center gap-3">
              <div className="w-4 h-4 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin"></div>
              Processing query...
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="relative mt-auto border-t border-white/10 pt-4">
        <input 
          type="text" 
          value={inputStr}
          onChange={e => setInputStr(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Enter command directive..."
          className="w-full bg-space-900 border border-white/20 rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-neon-cyan transition-colors pr-12"
          disabled={isProcessing}
        />
        <button 
          onClick={transmit}
          disabled={isProcessing || !inputStr.trim()}
          className="absolute right-3 top-[50%] p-2 bg-neon-cyan/20 text-neon-cyan rounded-lg hover:bg-neon-cyan hover:text-black transition-colors disabled:opacity-50 disabled:hover:bg-neon-cyan/20 disabled:hover:text-neon-cyan"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
