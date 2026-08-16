import React, { useState } from 'react';
import { 
  BarChart3, 
  Search, 
  ArrowLeft, 
  ArrowRight, 
  Activity, 
  CheckCircle, 
  AlertTriangle,
  Info,
  TrendingDown,
  Layers,
  Sparkles
} from 'lucide-react';
import { DriftAnalysisResult, FeatureDriftResult } from '../types/drift';

interface FeatureAnalysisViewProps {
  analysis: DriftAnalysisResult | null;
  selectedFeatureName: string | null;
  onSelectFeature: (name: string) => void;
}

export const FeatureAnalysisView: React.FC<FeatureAnalysisViewProps> = ({
  analysis,
  selectedFeatureName,
  onSelectFeature
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [chartMode, setChartMode] = useState<'histogram' | 'ecdf' | 'boxplot'>('histogram');

  if (!analysis) {
    return (
      <div className="p-8 text-center border border-neutral-800 m-6 bg-neutral-900/30 text-xs text-neutral-400 font-mono">
        [ تحلیل فعالی برای نمایش ویژگی‌ها بارگذاری نشده است ]
      </div>
    );
  }

  // Find active feature or default to first
  const activeFeature: FeatureDriftResult = 
    analysis.featureResults.find(f => f.name === selectedFeatureName) || 
    analysis.featureResults[0];

  const filteredFeatureList = analysis.featureResults.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex items-center justify-between">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            DEEP FEATURE DRIFT & DISTRIBUTION INSPECTOR
          </div>
          <h1 className="text-xl font-bold text-neutral-100 flex items-center gap-3">
            <span>تحلیل تفکیکی توزیع آماری ویژگی:</span>
            <span className="font-mono bg-neutral-900 border border-neutral-700 px-3 py-0.5 text-neutral-100">
              {activeFeature.name}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-neutral-400">DRIFT STATUS:</span>
          <span className={`px-2.5 py-1 font-bold border ${
            activeFeature.severity === 'HIGH'
              ? 'border-neutral-200 bg-neutral-200 text-neutral-950 font-black'
              : (activeFeature.severity === 'MEDIUM'
                  ? 'border-neutral-500 bg-neutral-800 text-neutral-200'
                  : 'border-neutral-800 bg-neutral-950 text-neutral-400')
          }`}>
            {activeFeature.driftDetected ? `[ ${activeFeature.severity} DRIFT ]` : '[ NO DRIFT / STABLE ]'}
          </span>
        </div>
      </div>

      {/* Main Grid: Left Sidebar for Feature Selection + Right Main Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Col: Features Selector List */}
        <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-3 font-mono text-xs h-fit">
          <div className="font-bold text-neutral-200 border-b border-neutral-800 pb-2">
            فهرست ویژگی‌ها ({analysis.featureResults.length})
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute right-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="جستجوی ویژگی..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 text-neutral-200 pr-8 pl-2 py-1.5 text-xs focus:outline-none focus:border-neutral-500"
            />
          </div>

          <div className="space-y-1 max-h-[580px] overflow-y-auto pr-0.5">
            {filteredFeatureList.map((feat, idx) => {
              const isSelected = feat.name === activeFeature.name;
              return (
                <button
                  key={feat.name}
                  onClick={() => onSelectFeature(feat.name)}
                  className={`w-full text-right p-2.5 border transition-all flex items-center justify-between text-xs ${
                    isSelected
                      ? 'border-neutral-300 bg-neutral-900 text-neutral-100 font-bold'
                      : 'border-neutral-850 hover:border-neutral-700 bg-neutral-950/40 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <div className="truncate max-w-[140px]">
                    <div className="font-bold text-neutral-200 truncate">{feat.name}</div>
                    <div className="text-[10px] text-neutral-400 font-normal mt-0.5">
                      Score: {feat.driftScore.toFixed(2)} | PSI: {feat.psi.toFixed(3)}
                    </div>
                  </div>

                  <span className={`px-1.5 py-0.2 text-[9px] font-bold border ${
                    feat.severity === 'HIGH'
                      ? 'border-neutral-200 bg-neutral-200 text-neutral-950'
                      : (feat.severity === 'MEDIUM'
                          ? 'border-neutral-600 text-neutral-300'
                          : 'border-transparent text-neutral-400')
                  }`}>
                    {feat.severity}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 3 Cols: Deep Statistical Analysis & True Chart Visualizer */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
            <div className="border border-neutral-800 bg-neutral-950 p-3.5">
              <div className="text-neutral-400 text-[11px]">DRIFT SCORE</div>
              <div className="text-2xl font-bold text-neutral-100 mt-1">
                {activeFeature.driftScore.toFixed(2)}
              </div>
              <div className="text-[10px] text-neutral-400 mt-1">RANGE: 0.00 - 1.00</div>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-3.5">
              <div className="text-neutral-400 text-[11px]">PSI (STABILITY)</div>
              <div className="text-2xl font-bold text-neutral-100 mt-1">
                {activeFeature.psi.toFixed(4)}
              </div>
              <div className="text-[10px] text-neutral-400 mt-1">
                {activeFeature.psi > 0.25 ? 'HIGH INSTABILITY' : (activeFeature.psi > 0.1 ? 'MEDIUM SHIFT' : 'STABLE')}
              </div>
            </div>

            {activeFeature.type === 'numeric' ? (
              <>
                <div className="border border-neutral-800 bg-neutral-950 p-3.5">
                  <div className="text-neutral-400 text-[11px]">KS STATISTIC (D)</div>
                  <div className="text-2xl font-bold text-neutral-100 mt-1">
                    {activeFeature.ksStat?.toFixed(4) || '0.0000'}
                  </div>
                  <div className="text-[10px] text-neutral-400 mt-1">
                    p-value: {activeFeature.ksPValue?.toFixed(6)}
                  </div>
                </div>

                <div className="border border-neutral-800 bg-neutral-950 p-3.5">
                  <div className="text-neutral-400 text-[11px]">WASSERSTEIN DIST</div>
                  <div className="text-2xl font-bold text-neutral-100 mt-1">
                    {activeFeature.wassersteinDistance?.toFixed(4) || '0.0000'}
                  </div>
                  <div className="text-[10px] text-neutral-400 mt-1">EARTH MOVER'S DIST</div>
                </div>
              </>
            ) : (
              <>
                <div className="border border-neutral-800 bg-neutral-950 p-3.5">
                  <div className="text-neutral-400 text-[11px]">CHI-SQUARE STAT</div>
                  <div className="text-2xl font-bold text-neutral-100 mt-1">
                    {activeFeature.chiSquare?.toFixed(2) || '0.00'}
                  </div>
                  <div className="text-[10px] text-neutral-400 mt-1">
                    p-value: {activeFeature.chiPValue?.toFixed(6)}
                  </div>
                </div>

                <div className="border border-neutral-800 bg-neutral-950 p-3.5">
                  <div className="text-neutral-400 text-[11px]">JENSEN-SHANNON (JSD)</div>
                  <div className="text-2xl font-bold text-neutral-100 mt-1">
                    {activeFeature.jsd?.toFixed(4) || '0.0000'}
                  </div>
                  <div className="text-[10px] text-neutral-400 mt-1">SYMMETRIC KL DIV</div>
                </div>
              </>
            )}
          </div>

          {/* NUMERIC VISUALIZER */}
          {activeFeature.type === 'numeric' && (
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-bold text-neutral-100">
                    نمودار توزیع فراوانی داده‌ها (Distribution Comparison)
                  </h3>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-neutral-200 inline-block border border-neutral-400"></span>
                      Baseline (Training)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-neutral-700 pattern-stripes-light inline-block border border-neutral-500"></span>
                      Current (Production)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 font-mono text-xs border border-neutral-800 p-0.5 bg-neutral-900">
                  <button
                    onClick={() => setChartMode('histogram')}
                    className={`px-2.5 py-1 text-[11px] ${
                      chartMode === 'histogram' ? 'bg-neutral-800 text-neutral-100 font-bold' : 'text-neutral-400'
                    }`}
                  >
                    HISTOGRAM
                  </button>
                  <button
                    onClick={() => setChartMode('ecdf')}
                    className={`px-2.5 py-1 text-[11px] ${
                      chartMode === 'ecdf' ? 'bg-neutral-800 text-neutral-100 font-bold' : 'text-neutral-400'
                    }`}
                  >
                    ECDF CURVE
                  </button>
                  <button
                    onClick={() => setChartMode('boxplot')}
                    className={`px-2.5 py-1 text-[11px] ${
                      chartMode === 'boxplot' ? 'bg-neutral-800 text-neutral-100 font-bold' : 'text-neutral-400'
                    }`}
                  >
                    QUANTILES
                  </button>
                </div>
              </div>

              {/* Histogram Render */}
              {chartMode === 'histogram' && activeFeature.histogram && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-10 gap-2 h-56 items-end border-b border-neutral-800 pb-2">
                    {activeFeature.histogram.map((bin) => {
                      const bHeight = Math.min(100, bin.baselineShare * 300);
                      const cHeight = Math.min(100, bin.currentShare * 300);

                      return (
                        <div key={bin.binIndex} className="h-full flex flex-col justify-end items-center group relative">
                          {/* Tooltip on Hover */}
                          <div className="absolute bottom-full mb-2 hidden group-hover:block bg-neutral-900 border border-neutral-700 p-2 text-[10px] font-mono z-30 whitespace-nowrap shadow-xl">
                            <div className="font-bold text-neutral-200 mb-1">{bin.label}</div>
                            <div>Baseline: {(bin.baselineShare * 100).toFixed(1)}% ({bin.baselineCount})</div>
                            <div>Current: {(bin.currentShare * 100).toFixed(1)}% ({bin.currentCount})</div>
                            <div className="pt-1 border-t border-neutral-800 font-bold">
                              Delta: {(bin.delta * 100).toFixed(1)}%
                            </div>
                          </div>

                          <div className="w-full flex items-end justify-center gap-1 h-full">
                            {/* Baseline Bar (Solid Light) */}
                            <div 
                              className="w-1/2 bg-neutral-200 border border-neutral-400 transition-all hover:bg-white"
                              style={{ height: `${Math.max(4, bHeight)}%` }}
                            />
                            {/* Current Bar (Patterned / Dark) */}
                            <div 
                              className="w-1/2 bg-neutral-700 pattern-stripes-light border border-neutral-500 transition-all hover:bg-neutral-600"
                              style={{ height: `${Math.max(4, cHeight)}%` }}
                            />
                          </div>

                          <div className="font-mono text-[9px] text-neutral-400 truncate w-full text-center mt-2" title={bin.label}>
                            {bin.binStart}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between font-mono text-[11px] text-neutral-400">
                    <span>محور افقی: بازه‌های آماری متغیر (Bins)</span>
                    <span>محور عمودی: سهم فراوانی نسبی (Relative Frequency)</span>
                  </div>
                </div>
              )}

              {/* ECDF Curve Render */}
              {chartMode === 'ecdf' && activeFeature.ecdf && (
                <div className="space-y-4 pt-2">
                  <div className="h-56 border-b border-l border-neutral-800 relative flex items-center">
                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                      {/* Grid lines */}
                      <line x1="0" y1="25" x2="100" y2="25" stroke="#262626" strokeDasharray="2,2" />
                      <line x1="0" y1="50" x2="100" y2="50" stroke="#262626" strokeDasharray="2,2" />
                      <line x1="0" y1="75" x2="100" y2="75" stroke="#262626" strokeDasharray="2,2" />

                      {/* Baseline ECDF line (Solid Line) */}
                      <polyline
                        fill="none"
                        stroke="#e5e5e5"
                        strokeWidth="2"
                        points={activeFeature.ecdf.map((p, i) => `${(i / (activeFeature.ecdf!.length - 1)) * 100},${100 - p.baselineP * 100}`).join(' ')}
                      />

                      {/* Current ECDF line (Dashed Line) */}
                      <polyline
                        fill="none"
                        stroke="#737373"
                        strokeWidth="2"
                        strokeDasharray="4,3"
                        points={activeFeature.ecdf.map((p, i) => `${(i / (activeFeature.ecdf!.length - 1)) * 100},${100 - p.currentP * 100}`).join(' ')}
                      />
                    </svg>
                  </div>

                  <div className="flex items-center justify-between font-mono text-[11px] text-neutral-400">
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-0.5 bg-neutral-200 inline-block"></span> Baseline ECDF &nbsp;|&nbsp;
                      <span className="w-4 h-0.5 bg-neutral-500 border-b border-dashed inline-block"></span> Current ECDF
                    </span>
                    <span>حداکثر فاصله عمودی D = {activeFeature.ksStat?.toFixed(4)}</span>
                  </div>
                </div>
              )}

              {/* Quantiles & Box Plot Metrics */}
              {chartMode === 'boxplot' && activeFeature.baselineNumericStats && activeFeature.currentNumericStats && (
                <div className="space-y-4 pt-2 font-mono text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3.5 border border-neutral-800 bg-neutral-900/40 space-y-2">
                      <div className="font-bold text-neutral-200 border-b border-neutral-800 pb-1">
                        BASELINE QUANTILES
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-300">
                        <div>Min: {activeFeature.baselineNumericStats.min}</div>
                        <div>Q1 (p25): {activeFeature.baselineNumericStats.p25}</div>
                        <div>Median (p50): {activeFeature.baselineNumericStats.median}</div>
                        <div>Q3 (p75): {activeFeature.baselineNumericStats.p75}</div>
                        <div>Max: {activeFeature.baselineNumericStats.max}</div>
                        <div>IQR: {activeFeature.baselineNumericStats.iqr}</div>
                      </div>
                    </div>

                    <div className="p-3.5 border border-neutral-800 bg-neutral-900/40 space-y-2">
                      <div className="font-bold text-neutral-200 border-b border-neutral-800 pb-1">
                        CURRENT QUANTILES
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-300">
                        <div>Min: {activeFeature.currentNumericStats.min}</div>
                        <div>Q1 (p25): {activeFeature.currentNumericStats.p25}</div>
                        <div>Median (p50): {activeFeature.currentNumericStats.median}</div>
                        <div>Q3 (p75): {activeFeature.currentNumericStats.p75}</div>
                        <div>Max: {activeFeature.currentNumericStats.max}</div>
                        <div>IQR: {activeFeature.currentNumericStats.iqr}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CATEGORICAL VISUALIZER */}
          {activeFeature.type === 'categorical' && activeFeature.categoryComparison && (
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
              <div className="border-b border-neutral-800 pb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-neutral-100">
                  مقایسه سهم فراوانی دسته‌بندی‌ها (Category Share Delta)
                </h3>
                <span className="font-mono text-xs text-neutral-400">
                  {activeFeature.categoryComparison.length} دسته‌بندی
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/50 text-[11px] text-neutral-400">
                      <th className="py-2.5 px-3">CATEGORY</th>
                      <th className="py-2.5 px-3">BASELINE SHARE</th>
                      <th className="py-2.5 px-3">CURRENT SHARE</th>
                      <th className="py-2.5 px-3">DELTA (Δ)</th>
                      <th className="py-2.5 px-3">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-900 text-xs">
                    {activeFeature.categoryComparison.map((cat) => (
                      <tr key={cat.category} className="hover:bg-neutral-900/40">
                        <td className="py-2.5 px-3 font-bold text-neutral-200">{cat.category}</td>
                        <td className="py-2.5 px-3 text-neutral-300">
                          {(cat.baselineShare * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-3 text-neutral-300">
                          {(cat.currentShare * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-3 font-bold">
                          {cat.delta > 0 ? `+${(cat.delta * 100).toFixed(1)}%` : `${(cat.delta * 100).toFixed(1)}%`}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 text-[10px] font-bold border ${
                            cat.status === 'NEW'
                              ? 'border-neutral-200 bg-neutral-200 text-neutral-950 font-black'
                              : (cat.status === 'DROPPED'
                                  ? 'border-neutral-600 bg-neutral-800 text-neutral-300'
                                  : 'border-neutral-800 text-neutral-400')
                          }`}>
                            {cat.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Summary Comparison Metrics Table */}
          {activeFeature.type === 'numeric' && activeFeature.baselineNumericStats && activeFeature.currentNumericStats && (
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 font-mono text-xs">
              <div className="border-b border-neutral-800 pb-2 font-bold text-neutral-200">
                جدول مقایسه آماره‌های توصیفی (Descriptive Statistics Summary)
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div className="space-y-1">
                  <div className="text-neutral-400 text-[11px]">MEAN (میانگین)</div>
                  <div className="text-neutral-200">
                    B: {activeFeature.baselineNumericStats.mean} <br />
                    C: {activeFeature.currentNumericStats.mean}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-neutral-400 text-[11px]">STD DEV (انحراف معیار)</div>
                  <div className="text-neutral-200">
                    B: {activeFeature.baselineNumericStats.std} <br />
                    C: {activeFeature.currentNumericStats.std}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-neutral-400 text-[11px]">SKEWNESS (چولگی)</div>
                  <div className="text-neutral-200">
                    B: {activeFeature.baselineNumericStats.skewness} <br />
                    C: {activeFeature.currentNumericStats.skewness}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-neutral-400 text-[11px]">OUTLIERS (داده پرت)</div>
                  <div className="text-neutral-200">
                    B: {activeFeature.baselineNumericStats.outlierCount} <br />
                    C: {activeFeature.currentNumericStats.outlierCount}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
