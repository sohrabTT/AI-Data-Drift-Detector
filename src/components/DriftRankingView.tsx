import React, { useState } from 'react';
import { ArrowUpDown, Search, ArrowUpRight, Filter } from 'lucide-react';
import { DriftAnalysisResult, FeatureDriftResult } from '../types/drift';

interface DriftRankingViewProps {
  analysis: DriftAnalysisResult | null;
  onSelectFeature: (featureName: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const DriftRankingView: React.FC<DriftRankingViewProps> = ({
  analysis,
  onSelectFeature,
  onNavigateTab
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'score' | 'psi' | 'name'>('score');

  if (!analysis) {
    return (
      <div className="p-8 text-center border border-neutral-800 m-6 bg-neutral-900/30 text-xs text-neutral-400 font-mono">
        [ تحلیل فعالی برای رتبه‌بندی رانش یافت نشد ]
      </div>
    );
  }

  let filtered = analysis.featureResults.filter((f) => {
    const matchSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSev = severityFilter === 'ALL' || f.severity === severityFilter;
    return matchSearch && matchSev;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'score') return b.driftScore - a.driftScore;
    if (sortBy === 'psi') return b.psi - a.psi;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex items-center justify-between">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            FEATURE DRIFT RANKING MATRIX
          </div>
          <h1 className="text-xl font-bold text-neutral-100">
            رتبه‌بندی ویژگی‌های دارای بیشترین رانش توزیع (Drift Ranking)
          </h1>
        </div>

        <div className="font-mono text-xs text-neutral-400">
          TOTAL: {analysis.featureResults.length} FEATURES
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی ویژگی..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 pr-9 pl-3 py-1.5 text-xs font-mono focus:outline-none focus:border-neutral-500"
          />
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="flex items-center gap-1">
            <span className="text-neutral-400 text-[11px]">SEVERITY:</span>
            {['ALL', 'HIGH', 'MEDIUM', 'LOW', 'NONE'].map((s) => (
              <button
                key={s}
                onClick={() => setSeverityFilter(s)}
                className={`px-2.5 py-1 text-xs border ${
                  severityFilter === s
                    ? 'border-neutral-200 bg-neutral-900 text-neutral-100 font-bold'
                    : 'border-neutral-800 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 border-r border-neutral-800 pr-3">
            <span className="text-neutral-400 text-[11px]">SORT:</span>
            <button
              onClick={() => setSortBy('score')}
              className={`px-2 py-1 text-xs border ${
                sortBy === 'score' ? 'border-neutral-300 bg-neutral-900 text-neutral-100 font-bold' : 'border-neutral-800 text-neutral-400'
              }`}
            >
              SCORE
            </button>
            <button
              onClick={() => setSortBy('psi')}
              className={`px-2 py-1 text-xs border ${
                sortBy === 'psi' ? 'border-neutral-300 bg-neutral-900 text-neutral-100 font-bold' : 'border-neutral-800 text-neutral-400'
              }`}
            >
              PSI
            </button>
          </div>
        </div>
      </div>

      {/* Ranking Table */}
      <div className="border border-neutral-800 bg-neutral-950 overflow-x-auto">
        <table className="w-full text-right border-collapse text-xs font-mono">
          <thead>
            <tr className="border-b border-neutral-800 bg-neutral-900/50 text-[11px] text-neutral-400">
              <th className="py-3 px-3 font-normal">RANK</th>
              <th className="py-3 px-3 font-normal">FEATURE</th>
              <th className="py-3 px-3 font-normal">TYPE</th>
              <th className="py-3 px-3 font-normal">DRIFT SCORE</th>
              <th className="py-3 px-3 font-normal">PSI</th>
              <th className="py-3 px-3 font-normal">TEST STATISTIC</th>
              <th className="py-3 px-3 font-normal">P-VALUE</th>
              <th className="py-3 px-3 font-normal">SEVERITY</th>
              <th className="py-3 px-3 font-normal text-left">INSPECTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {filtered.map((feat, idx) => (
              <tr 
                key={feat.name}
                className="hover:bg-neutral-900/50 transition-colors group cursor-pointer"
                onClick={() => {
                  onSelectFeature(feat.name);
                  onNavigateTab('features');
                }}
              >
                <td className="py-3.5 px-3 font-bold text-neutral-400">
                  {String(idx + 1).padStart(2, '0')}
                </td>
                <td className="py-3.5 px-3 font-bold text-neutral-100 text-sm">
                  {feat.name}
                </td>
                <td className="py-3.5 px-3 text-neutral-400 text-[11px]">
                  {feat.type}
                </td>
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-neutral-100 text-sm">{feat.driftScore.toFixed(2)}</span>
                    <div className="w-20 h-1.5 bg-neutral-800 border border-neutral-700 overflow-hidden">
                      <div 
                        className="h-full bg-neutral-200" 
                        style={{ width: `${Math.min(100, feat.driftScore * 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-3 text-neutral-200">
                  {feat.psi.toFixed(4)}
                </td>
                <td className="py-3.5 px-3 text-neutral-300">
                  {feat.type === 'numeric' 
                    ? `KS = ${feat.ksStat?.toFixed(4) || '0.0000'}` 
                    : `χ² = ${feat.chiSquare?.toFixed(2) || '0.00'}`}
                </td>
                <td className="py-3.5 px-3 text-neutral-400 text-[11px]">
                  {feat.type === 'numeric' 
                    ? (feat.ksPValue !== undefined ? feat.ksPValue.toFixed(6) : '--')
                    : (feat.chiPValue !== undefined ? feat.chiPValue.toFixed(6) : '--')}
                </td>
                <td className="py-3.5 px-3">
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold border ${
                    feat.severity === 'HIGH'
                      ? 'border-neutral-200 bg-neutral-200 text-neutral-950 font-black'
                      : (feat.severity === 'MEDIUM'
                          ? 'border-neutral-500 bg-neutral-800 text-neutral-200'
                          : (feat.severity === 'LOW'
                              ? 'border-neutral-700 text-neutral-400'
                              : 'border-transparent text-neutral-600'))
                  }`}>
                    {feat.severity}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-left">
                  <span className="text-[11px] text-neutral-400 group-hover:text-neutral-100 flex items-center justify-end gap-1 underline underline-offset-4">
                    تحلیل آماری
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
