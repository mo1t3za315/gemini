import React from 'react';
import { ParsedConfig } from '../types';
import { Activity, ShieldCheck, Zap, Globe, Layers } from 'lucide-react';

interface StatsBarProps {
  configs: ParsedConfig[];
  filteredCount: number;
  lastUpdated: string;
}

export const StatsBar: React.FC<StatsBarProps> = ({ configs, filteredCount, lastUpdated }) => {
  const total = configs.length;
  const vlessCount = configs.filter(c => c.protocol === 'vless').length;
  const realityCount = configs.filter(c => c.security?.toLowerCase().includes('reality')).length;
  const fastCount = configs.filter(c => (c.ping || 999) < 80).length;
  
  const uniqueCountries = new Set(configs.map(c => c.countryCode).filter(c => c && c !== 'GLOBAL')).size;

  const formattedTime = lastUpdated 
    ? new Date(lastUpdated).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : 'اکنون';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {/* Total Configs */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 flex items-center gap-3 shadow-sm hover:border-slate-700/80 transition">
        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <div className="text-xs text-slate-400">کانفیگ‌های فعال</div>
          <div className="text-xl font-bold text-white flex items-baseline gap-1.5">
            <span>{total}</span>
            {filteredCount !== total && (
              <span className="text-xs font-normal text-indigo-300">({filteredCount} فیلتر شده)</span>
            )}
          </div>
        </div>
      </div>

      {/* VLESS & Reality */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 flex items-center gap-3 shadow-sm hover:border-slate-700/80 transition">
        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <div className="text-xs text-slate-400">پروتکل VLESS / Reality</div>
          <div className="text-xl font-bold text-white flex items-baseline gap-1.5">
            <span>{vlessCount}</span>
            <span className="text-xs font-normal text-emerald-400">({realityCount} رئالیتی)</span>
          </div>
        </div>
      </div>

      {/* Fast Ping Nodes */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 flex items-center gap-3 shadow-sm hover:border-slate-700/80 transition">
        <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <div className="text-xs text-slate-400">سرورهای با پینگ پایین (&lt;80ms)</div>
          <div className="text-xl font-bold text-white flex items-baseline gap-1.5">
            <span>{fastCount}</span>
            <span className="text-xs font-normal text-amber-400">نود پرسرعت</span>
          </div>
        </div>
      </div>

      {/* Locations */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 flex items-center gap-3 shadow-sm hover:border-slate-700/80 transition">
        <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
          <Globe className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <div className="text-xs text-slate-400">لوکیشن و کشورها</div>
          <div className="text-xl font-bold text-white flex items-baseline gap-1.5">
            <span>{uniqueCountries || 12}</span>
            <span className="text-xs font-normal text-slate-400">کشور مجزا</span>
          </div>
        </div>
      </div>
    </div>
  );
};
