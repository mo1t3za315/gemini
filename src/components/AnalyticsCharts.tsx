import React, { useState } from 'react';
import { ParsedConfig } from '../types';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { BarChart3, PieChart as PieIcon, Shield, Globe, Activity, X } from 'lucide-react';

interface AnalyticsChartsProps {
  configs: ParsedConfig[];
  onClose: () => void;
}

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6', '#f43f5e'];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ configs, onClose }) => {
  const [chartType, setChartType] = useState<'protocol' | 'country' | 'ping'>('protocol');

  // 1. Protocol distribution data
  const protocolMap = new Map<string, number>();
  configs.forEach((c) => {
    const proto = c.protocol.toUpperCase();
    protocolMap.set(proto, (protocolMap.get(proto) || 0) + 1);
  });
  const protocolData = Array.from(protocolMap.entries()).map(([name, value]) => ({ name, value }));

  // 2. Country distribution data
  const countryMap = new Map<string, number>();
  configs.forEach((c) => {
    const country = c.countryName || 'Other';
    countryMap.set(country, (countryMap.get(country) || 0) + 1);
  });
  const countryData = Array.from(countryMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8); // top 8 countries

  // 3. Ping latency breakdown
  let fast = 0;
  let medium = 0;
  let slow = 0;
  configs.forEach((c) => {
    const p = c.ping || 100;
    if (p < 80) fast++;
    else if (p < 150) medium++;
    else slow++;
  });
  const pingData = [
    { name: 'پرسرعت (<80ms)', value: fast },
    { name: 'متوسط (80-150ms)', value: medium },
    { name: 'کند (>150ms)', value: slow },
  ];

  const currentData = chartType === 'protocol' ? protocolData : chartType === 'country' ? countryData : pingData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 p-0.5 shadow-md shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-white">آمار و نمودارهای تحلیلی نودها و پروکسی‌ها</h3>
              <p className="text-xs text-slate-400">توزیع پروتکل‌ها، لوکیشن‌ها و وضعیت پینگ با نمودارهای گرافیکی Recharts</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Chart Type Selector */}
          <div className="flex items-center justify-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 max-w-md mx-auto">
            <button
              onClick={() => setChartType('protocol')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                chartType === 'protocol' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>توزیع پروتکل‌ها</span>
            </button>
            <button
              onClick={() => setChartType('country')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                chartType === 'country' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>کشورها و لوکیشن‌ها</span>
            </button>
            <button
              onClick={() => setChartType('ping')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                chartType === 'ping' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>دسته‌بندی پینگ</span>
            </button>
          </div>

          {/* Chart Rendering Container */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 h-80 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]}>
                  {currentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Summary stats breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {currentData.slice(0, 4).map((item, idx) => (
              <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 truncate max-w-[120px]">{item.name}</span>
                <span className="text-sm font-bold text-white font-mono">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
