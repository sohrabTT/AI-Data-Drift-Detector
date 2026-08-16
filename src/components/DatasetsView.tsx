import React, { useState } from 'react';
import { Database, Search, ArrowUpDown, Filter, Eye, Layers } from 'lucide-react';
import { DriftAnalysisResult } from '../types/drift';

interface DatasetsViewProps {
  analysis: DriftAnalysisResult | null;
  onSelectFeature: (featureName: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const DatasetsView: React.FC<DatasetsViewProps> = ({
  analysis,
  onSelectFeature,
  onNavigateTab
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'schema' | 'comparison'>('schema');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');

  if (!analysis) {
    return (
      <div className="p-8 text-center border border-neutral-800 m-6 bg-neutral-900/30 text-xs text-neutral-400 font-mono">
        [ دیتاست فعالی برای نمایش ساختار یافت نشد ]
      </div>
    );
  }

  const filteredFeatures = analysis.featureResults.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'ALL' || f.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex items-center justify-between">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            DATASET REPOSITORY & SCHEMA COMPARISON
          </div>
          <h1 className="text-xl font-bold text-neutral-100">
            مقایسه ساختار و مشخصات مجموعه‌های داده (Datasets)
          </h1>
        </div>

        <div className="flex items-center gap-1 border border-neutral-800 bg-neutral-950 p-0.5 font-mono text-xs">
          <button
            onClick={() => setActiveSubTab('schema')}
            className={`px-3 py-1.5 transition-colors ${
              activeSubTab === 'schema'
                ? 'bg-neutral-800 text-neutral-100 font-bold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            SCHEMA STATUS
          </button>
          <button
            onClick={() => setActiveSubTab('comparison')}
            className={`px-3 py-1.5 transition-colors ${
              activeSubTab === 'comparison'
                ? 'bg-neutral-800 text-neutral-100 font-bold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            DATASET COMPARISON
          </button>
        </div>
      </div>

      {/* High-Level Comparison Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Baseline Card */}
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <span className="text-xs font-bold text-neutral-200 tracking-wider">
              BASELINE DATASET (TRAINING)
            </span>
            <span className="text-[10px] text-neutral-400 border border-neutral-800 px-1">
              GROUND TRUTH
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs pt-1">
            <div>
              <div className="text-neutral-400 text-[11px]">ردیف‌ها (Rows)</div>
              <div className="text-lg font-bold text-neutral-100 mt-0.5">
                {analysis.baselineRowCount.toLocaleString('fa-IR')}
              </div>
            </div>
            <div>
              <div className="text-neutral-400 text-[11px]">ویژگی‌ها (Features)</div>
              <div className="text-lg font-bold text-neutral-100 mt-0.5">
                {analysis.schemaComparison.totalBaselineCols}
              </div>
            </div>
            <div>
              <div className="text-neutral-400 text-[11px]">تاریخ ثبت</div>
              <div className="text-xs font-bold text-neutral-300 mt-1">
                2026-07-01
              </div>
            </div>
          </div>

          <div className="text-[11px] text-neutral-400 pt-2 border-t border-neutral-900 truncate">
            فایل منبع: <span className="text-neutral-300">{analysis.baselineDatasetName}</span>
          </div>
        </div>

        {/* Current Production Card */}
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <span className="text-xs font-bold text-neutral-200 tracking-wider">
              CURRENT DATASET (PRODUCTION)
            </span>
            <span className="text-[10px] text-neutral-400 border border-neutral-800 px-1">
              LIVE SERVING
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs pt-1">
            <div>
              <div className="text-neutral-400 text-[11px]">ردیف‌ها (Rows)</div>
              <div className="text-lg font-bold text-neutral-100 mt-0.5">
                {analysis.currentRowCount.toLocaleString('fa-IR')}
              </div>
            </div>
            <div>
              <div className="text-neutral-400 text-[11px]">ویژگی‌ها (Features)</div>
              <div className="text-lg font-bold text-neutral-100 mt-0.5">
                {analysis.schemaComparison.totalCurrentCols}
              </div>
            </div>
            <div>
              <div className="text-neutral-400 text-[11px]">تاریخ آخرین پایش</div>
              <div className="text-xs font-bold text-neutral-300 mt-1">
                2026-08-15
              </div>
            </div>
          </div>

          <div className="text-[11px] text-neutral-400 pt-2 border-t border-neutral-900 truncate">
            فایل منبع: <span className="text-neutral-300">{analysis.currentDatasetName}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی نام ستون یا ویژگی..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 pr-9 pl-3 py-1.5 text-xs font-mono focus:outline-none focus:border-neutral-500"
          />
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-neutral-400 text-[11px]">TYPE:</span>
          {['ALL', 'numeric', 'categorical'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 text-xs border ${
                filterType === t
                  ? 'border-neutral-200 bg-neutral-900 text-neutral-100 font-bold'
                  : 'border-neutral-800 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Schema / Comparison Table */}
      <div className="border border-neutral-800 bg-neutral-950 overflow-x-auto">
        <table className="w-full text-right border-collapse text-xs">
          <thead>
            <tr className="border-b border-neutral-800 bg-neutral-900/50 font-mono text-[11px] text-neutral-400">
              <th className="py-2.5 px-3 font-normal">#</th>
              <th className="py-2.5 px-3 font-normal">FEATURE</th>
              <th className="py-2.5 px-3 font-normal">TYPE</th>
              <th className="py-2.5 px-3 font-normal">DRIFT SCORE</th>
              <th className="py-2.5 px-3 font-normal">PSI</th>
              <th className="py-2.5 px-3 font-normal">NULL RATE (B / C)</th>
              <th className="py-2.5 px-3 font-normal">STATUS</th>
              <th className="py-2.5 px-3 font-normal text-left">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900 font-mono">
            {filteredFeatures.map((feat, idx) => {
              let statusLabel = 'OK';
              if (feat.severity === 'HIGH') statusLabel = 'DRIFT DETECTED';
              else if (feat.severity === 'MEDIUM') statusLabel = 'DRIFT WARNING';
              else if (feat.severity === 'LOW') statusLabel = 'LOW DRIFT';

              const bNull = feat.baselineNumericStats?.nullRate ?? feat.baselineCategoricalStats?.nullRate ?? 0;
              const cNull = feat.currentNumericStats?.nullRate ?? feat.currentCategoricalStats?.nullRate ?? 0;

              return (
                <tr key={feat.name} className="hover:bg-neutral-900/40 transition-colors">
                  <td className="py-3 px-3 text-neutral-500 text-[11px]">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-3 font-bold text-neutral-200">
                    {feat.name}
                  </td>
                  <td className="py-3 px-3 text-neutral-400 text-[11px]">
                    {feat.type}
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-neutral-100">{feat.driftScore.toFixed(2)}</span>
                  </td>
                  <td className="py-3 px-3 text-neutral-300">
                    {feat.psi.toFixed(4)}
                  </td>
                  <td className="py-3 px-3 text-neutral-400 text-[11px]">
                    {(bNull * 100).toFixed(1)}% / {(cNull * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 text-[10px] font-bold border ${
                      statusLabel === 'DRIFT DETECTED'
                        ? 'border-neutral-200 bg-neutral-200 text-neutral-950 font-black'
                        : (statusLabel === 'DRIFT WARNING'
                            ? 'border-neutral-500 bg-neutral-800 text-neutral-200'
                            : 'border-neutral-800 text-neutral-400')
                    }`}>
                      {statusLabel}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-left">
                    <button
                      onClick={() => {
                        onSelectFeature(feat.name);
                        onNavigateTab('features');
                      }}
                      className="text-[11px] text-neutral-300 hover:text-neutral-100 border border-neutral-700 hover:border-neutral-400 px-2 py-1 bg-neutral-900"
                    >
                      تحلیل آماری &larr;
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
