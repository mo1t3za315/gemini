import React from 'react';
import { ProtocolFilter, SecurityFilter, SortOption } from '../types';
import { Search, Filter, ArrowUpDown, X, Globe, Shield } from 'lucide-react';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedProtocol: ProtocolFilter;
  onProtocolChange: (protocol: ProtocolFilter) => void;
  selectedSecurity: SecurityFilter;
  onSecurityChange: (security: SecurityFilter) => void;
  selectedCountry: string;
  onCountryChange: (country: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  availableCountries: { code: string; name: string; count: number }[];
  onReset: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  selectedProtocol,
  onProtocolChange,
  selectedSecurity,
  onSecurityChange,
  selectedCountry,
  onCountryChange,
  sortBy,
  onSortChange,
  availableCountries,
  onReset,
}) => {
  const protocols: { id: ProtocolFilter; label: string; countBadge?: string }[] = [
    { id: 'all', label: 'همه پروتکل‌ها' },
    { id: 'vless', label: 'VLESS' },
    { id: 'vmess', label: 'VMess' },
    { id: 'trojan', label: 'Trojan' },
    { id: 'hysteria2', label: 'Hysteria 2' },
    { id: 'shadowsocks', label: 'Shadowsocks' },
    { id: 'tuic', label: 'TUIC' },
  ];

  const hasActiveFilters = 
    searchTerm !== '' || 
    selectedProtocol !== 'all' || 
    selectedSecurity !== 'all' || 
    selectedCountry !== 'all';

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 mb-6 space-y-4">
      {/* Top row: Search + Selectors */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جستجو بر اساس نام، آدرس سرور، پورت، SNI..."
            className="w-full bg-slate-950/70 border border-slate-700/80 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pr-10 pl-4 py-2.5 text-sm text-white placeholder-slate-400 transition outline-none"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Country Filter */}
        <div className="relative min-w-[160px]">
          <div className="relative">
            <Globe className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCountry}
              onChange={(e) => onCountryChange(e.target.value)}
              className="w-full bg-slate-950/70 border border-slate-700/80 focus:border-indigo-500 rounded-xl pr-9 pl-4 py-2.5 text-xs sm:text-sm text-slate-200 transition outline-none appearance-none cursor-pointer"
            >
              <option value="all">همه کشورها (لوکیشن‌ها)</option>
              {availableCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Security Filter */}
        <div className="relative min-w-[150px]">
          <div className="relative">
            <Shield className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedSecurity}
              onChange={(e) => onSecurityChange(e.target.value as SecurityFilter)}
              className="w-full bg-slate-950/70 border border-slate-700/80 focus:border-indigo-500 rounded-xl pr-9 pl-4 py-2.5 text-xs sm:text-sm text-slate-200 transition outline-none appearance-none cursor-pointer"
            >
              <option value="all">همه رمزنگاری‌ها</option>
              <option value="reality">فقط Reality</option>
              <option value="tls">فقط TLS</option>
              <option value="none">بدون TLS / ساده</option>
            </select>
          </div>
        </div>

        {/* Sort */}
        <div className="relative min-w-[150px]">
          <div className="relative">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="w-full bg-slate-950/70 border border-slate-700/80 focus:border-indigo-500 rounded-xl pr-9 pl-4 py-2.5 text-xs sm:text-sm text-slate-200 transition outline-none appearance-none cursor-pointer"
            >
              <option value="ping-asc">کمترین پینگ (سریع‌ترین)</option>
              <option value="ping-desc">بیشترین پینگ</option>
              <option value="name-asc">نام (الفبا)</option>
              <option value="country">کشور / لوکیشن</option>
            </select>
          </div>
        </div>

        {/* Reset button */}
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium border border-rose-500/30 transition shrink-0"
            title="پاک کردن تمام فیلترها"
          >
            <X className="w-3.5 h-3.5" />
            <span>حذف فیلترها</span>
          </button>
        )}
      </div>

      {/* Protocol filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs text-slate-400 font-medium shrink-0 ml-1">پروتکل:</span>
        {protocols.map((p) => {
          const isActive = selectedProtocol === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onProtocolChange(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700/70 hover:border-slate-600'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
