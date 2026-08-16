import React from 'react';
import { 
  ArrowUpRight, 
  AlertOctagon, 
  Activity, 
  Layers, 
  FileCheck, 
  TrendingUp,
  Clock,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { DriftAnalysisResult, DriftSeverity } from '../types/drift';

interface DashboardViewProps {
  analysis: DriftAnalysisResult | null;
  onNavigateTab: (tab: string) => void;
  onSelectFeature: (featureName: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  analysis,
  onNavigateTab,
  onSelectFeature
}) => {
  if (!analysis) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[500px]">
        <div className="border border-neutral-800 p-8 max-w-md text-center bg-neutral-900/30">
          <Activity className="w-8 h-8 text-neutral-400 mx-auto mb-3 animate-pulse" />
          <h3 className="font-bold text-sm text-neutral-200 mb-1">داده‌ای برای پایش بارگذاری نشده است</h3>
          <p className="text-xs text-neutral-400 mb-4 leading-relaxed">
            لطفاً یک مجموعه داده نمونه را انتخاب کنید یا فایل‌های داده Training و Production خود را بارگذاری نمایید.
          </p>
          <button
            onClick={() => onNavigateTab('stepper')}
            className="px-4 py-2 bg-neutral-100 text-neutral-950 text-xs font-bold border border-neutral-300 hover:bg-neutral-300"
          >
            شروع تحلیل جدید
          </button>
        </div>
      </div>
    );
  }

  const topFeatures = analysis.featureResults.slice(0, 5);
  const recentAlerts = analysis.alerts.slice(0, 4);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Section: System Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            DATA OPERATIONS CONSOLE // OVERVIEW
          </div>
          <h1 className="text-xl font-bold text-neutral-100 tracking-tight flex items-center gap-3">
            <span>وضعیت داده‌ها و پایش پیوسته Data Drift</span>
            <span className={`font-mono text-xs px-2.5 py-0.5 border ${
              analysis.overallDriftLevel === 'HIGH'
                ? 'border-neutral-100 bg-neutral-100 text-neutral-950 font-black'
                : (analysis.overallDriftLevel === 'MEDIUM'
                    ? 'border-neutral-400 bg-neutral-800 text-neutral-100 font-bold'
                    : 'border-neutral-700 bg-neutral-900 text-neutral-300')
            }`}>
              [ OVERALL DRIFT: {analysis.overallDriftLevel} ]
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('stepper')}
            className="px-3.5 py-2 border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>اجرای مجدد تحلیل</span>
          </button>
          <button
            onClick={() => onNavigateTab('reports')}
            className="px-3.5 py-2 border border-neutral-300 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>مشاهده گزارش نهایی</span>
          </button>
        </div>
      </div>

      {/* 4 Main Big Monochrome Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: DATASETS */}
        <div className="border border-neutral-800 bg-neutral-900/40 p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-xs tracking-wider mb-2">
            <span>DATASETS</span>
            <span className="text-[10px] text-neutral-400 border border-neutral-800 px-1">BASELINE & CURRENT</span>
          </div>
          <div className="font-mono text-3xl font-black text-neutral-100 tracking-tight">
            2
          </div>
          <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <span className="truncate max-w-[130px]" title={analysis.baselineDatasetName}>
              B: {analysis.baselineRowCount.toLocaleString('fa-IR')} rows
            </span>
            <span className="truncate max-w-[130px]" title={analysis.currentDatasetName}>
              C: {analysis.currentRowCount.toLocaleString('fa-IR')} rows
            </span>
          </div>
        </div>

        {/* Metric 2: FEATURES */}
        <div className="border border-neutral-800 bg-neutral-900/40 p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-xs tracking-wider mb-2">
            <span>FEATURES</span>
            <span className="text-[10px] text-neutral-400 border border-neutral-800 px-1">TOTAL ANALYZED</span>
          </div>
          <div className="font-mono text-3xl font-black text-neutral-100 tracking-tight">
            {analysis.totalFeaturesCount}
          </div>
          <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <span>عددی: {analysis.featureResults.filter(f => f.type === 'numeric').length}</span>
            <span>دسته‌ای: {analysis.featureResults.filter(f => f.type === 'categorical').length}</span>
            <span>شناسه: {analysis.featureResults.filter(f => f.type === 'id').length}</span>
          </div>
        </div>

        {/* Metric 3: DRIFT DETECTED */}
        <div className="border border-neutral-800 bg-neutral-900/40 p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-xs tracking-wider mb-2">
            <span>DRIFT DETECTED</span>
            <span className="text-[10px] text-neutral-300 font-mono font-bold border border-neutral-600 px-1">
              {((analysis.driftedFeaturesCount / Math.max(1, analysis.totalFeaturesCount)) * 100).toFixed(0)}% AFFECTED
            </span>
          </div>
          <div className="font-mono text-3xl font-black text-neutral-100 tracking-tight flex items-baseline gap-2">
            <span>{analysis.driftedFeaturesCount}</span>
            <span className="text-xs font-normal text-neutral-400 font-sans">ویژگی نامنطبق</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <span>HIGH: {analysis.featureResults.filter(f => f.severity === 'HIGH').length}</span>
            <span>MEDIUM: {analysis.featureResults.filter(f => f.severity === 'MEDIUM').length}</span>
            <span>LOW: {analysis.featureResults.filter(f => f.severity === 'LOW').length}</span>
          </div>
        </div>

        {/* Metric 4: LAST ANALYSIS */}
        <div className="border border-neutral-800 bg-neutral-900/40 p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-neutral-400 font-mono text-xs tracking-wider mb-2">
            <span>LAST ANALYSIS</span>
            <span className="text-[10px] text-neutral-400 border border-neutral-800 px-1">TIMESTAMP</span>
          </div>
          <div className="font-mono text-3xl font-black text-neutral-100 tracking-tight">
            {analysis.createdAt.split(' ')[1] || '04:32'}
          </div>
          <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <span>تاریخ: {analysis.createdAt.split(' ')[0]}</span>
            <span className="text-neutral-300">STATUS: OK</span>
          </div>
        </div>
      </div>

      {/* Second Row: System Overview & Data Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Top Drifted Features Ranked */}
        <div className="lg:col-span-2 border border-neutral-800 bg-neutral-950 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-neutral-100">
                ویژگی‌های دارای بیشترین رانش (Top Drifted Features)
              </h2>
              <p className="text-xs text-neutral-400 font-mono">
                رتبه‌بندی بر اساس ترکیب PSI و آزمون‌های ناپارامتریک
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('ranking')}
              className="text-xs text-neutral-300 hover:text-neutral-100 font-mono flex items-center gap-1 border-b border-neutral-700 hover:border-neutral-300 pb-0.5"
            >
              <span>مشاهده تمام {analysis.totalFeaturesCount} ویژگی</span>
              <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 font-mono text-[11px]">
                  <th className="py-2.5 px-2 font-normal">RANK</th>
                  <th className="py-2.5 px-2 font-normal">FEATURE</th>
                  <th className="py-2.5 px-2 font-normal">TYPE</th>
                  <th className="py-2.5 px-2 font-normal">DRIFT SCORE</th>
                  <th className="py-2.5 px-2 font-normal">PSI</th>
                  <th className="py-2.5 px-2 font-normal">SEVERITY</th>
                  <th className="py-2.5 px-2 font-normal text-left">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900 font-mono">
                {topFeatures.map((feat, idx) => (
                  <tr 
                    key={feat.name}
                    className="hover:bg-neutral-900/60 transition-colors group cursor-pointer"
                    onClick={() => {
                      onSelectFeature(feat.name);
                      onNavigateTab('features');
                    }}
                  >
                    <td className="py-3 px-2 text-neutral-400">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-2 font-bold text-neutral-200">
                      {feat.name}
                    </td>
                    <td className="py-3 px-2 text-neutral-400 text-[11px]">
                      {feat.type}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-neutral-100">{feat.driftScore.toFixed(2)}</span>
                        <div className="w-16 h-1.5 bg-neutral-800 overflow-hidden border border-neutral-700">
                          <div 
                            className="h-full bg-neutral-200" 
                            style={{ width: `${Math.min(100, feat.driftScore * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-neutral-300">
                      {feat.psi.toFixed(4)}
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 text-[10px] font-bold border ${
                        feat.severity === 'HIGH'
                          ? 'border-neutral-200 bg-neutral-200 text-neutral-950'
                          : (feat.severity === 'MEDIUM'
                              ? 'border-neutral-500 bg-neutral-800 text-neutral-200'
                              : (feat.severity === 'LOW'
                                  ? 'border-neutral-700 bg-neutral-900 text-neutral-400'
                                  : 'border-transparent text-neutral-400'))
                      }`}>
                        {feat.severity}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-left">
                      <span className="text-[11px] text-neutral-400 group-hover:text-neutral-100 flex items-center justify-end gap-1 underline underline-offset-4">
                        تحلیل توزیع
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Data Health & Schema Health Status */}
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h2 className="text-sm font-bold text-neutral-100">
                شاخص سلامت داده‌ها (Data Health)
              </h2>
              <span className="font-mono text-xs px-2 py-0.5 border border-neutral-700 text-neutral-300">
                SCORE: {analysis.dataHealth.healthScore}%
              </span>
            </div>

            <div className="mt-4 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-900">
                <span className="text-neutral-400">SCHEMA STATUS</span>
                <span className="font-bold text-neutral-200">
                  [ {analysis.schemaComparison.schemaStatus} ]
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-900">
                <span className="text-neutral-400">MISSING COLUMNS</span>
                <span className="text-neutral-200">
                  {analysis.schemaComparison.missingColsInCurrent.length} مورد
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-900">
                <span className="text-neutral-400">TYPE MISMATCHES</span>
                <span className="text-neutral-200">
                  {analysis.schemaComparison.typeMismatches.length} مورد
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-900">
                <span className="text-neutral-400">NULL RATE DELTA</span>
                <span className="text-neutral-200">
                  {(analysis.dataHealth.nullRateDelta * 100).toFixed(2)}%
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-900">
                <span className="text-neutral-400">NEW CATEGORIES</span>
                <span className="text-neutral-200">
                  {analysis.dataHealth.newCategoriesCount} دسته‌بندی جدید
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-neutral-400">OUTLIERS (CURRENT)</span>
                <span className="text-neutral-200">
                  {analysis.dataHealth.outliersCurrent} رکورد
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-400 font-sans leading-relaxed">
            <span className="font-bold text-neutral-200 block mb-1">خلاصه فنی سیستم:</span>
            {analysis.overallDriftLevel === 'HIGH' ? (
              <span>
                تغییر توزیع در ویژگی‌های کلیدی به سطح بحرانی رسیده است. بازآموزی مدل یا بازبینی پایپ‌لاین پیش‌پردازش فوراً توصیه می‌شود.
              </span>
            ) : (
              <span>
                پایداری داده‌ها در محدوده قابل قبول قرار دارد. رصد تغییرات تدریجی ویژگی‌ها در بازه ۳۰ روزه ادامه یابد.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Third Row: Alert Ledger & Drift Timeline Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Active Alerts Ledger */}
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-neutral-300" />
              <h2 className="text-sm font-bold text-neutral-100">
                دفترچه هشدارها (Alert Ledger)
              </h2>
            </div>
            <span className="font-mono text-xs text-neutral-400">
              {analysis.alerts.length} هشدار فعال
            </span>
          </div>

          {recentAlerts.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-400 border border-dashed border-neutral-800 font-mono">
              [ هیچ هشداری برای این مجموعه داده ثبت نشده است ]
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentAlerts.map(alert => (
                <div 
                  key={alert.id}
                  className="p-3 border border-neutral-800 bg-neutral-900/30 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-neutral-200">{alert.id}</span>
                    <span className={`px-1.5 py-0.2 text-[10px] font-bold border ${
                      alert.severity === 'HIGH'
                        ? 'border-neutral-200 bg-neutral-200 text-neutral-950'
                        : 'border-neutral-600 text-neutral-300'
                    }`}>
                      {alert.severity}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-neutral-400">
                    <div>ویژگی: <span className="text-neutral-200 font-bold">{alert.feature}</span></div>
                    <div>آستانه: <span className="text-neutral-200">{alert.threshold}</span></div>
                    <div>مشاهده‌شده: <span className="text-neutral-200 font-bold">{alert.observed}</span></div>
                  </div>

                  <div className="text-[11px] text-neutral-400 pt-1 border-t border-neutral-850">
                    دستور اقدام: <span className="text-neutral-300">{alert.action}</span>
                  </div>
                </div>
              ))}

              <button
                onClick={() => onNavigateTab('alerts')}
                className="w-full py-2 border border-neutral-800 hover:bg-neutral-900 text-xs font-mono text-neutral-300 transition-colors text-center block"
              >
                مشاهده تمام هشدارهای ثبتی ({analysis.alerts.length}) &larr;
              </button>
            </div>
          )}
        </div>

        {/* Right: Drift Timeline (Day 01 to Day 30) */}
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-neutral-300" />
              <h2 className="text-sm font-bold text-neutral-100">
                پایش روند در طول زمان (Drift Timeline)
              </h2>
            </div>
            <span className="font-mono text-xs text-neutral-400">
              30-DAY WINDOW
            </span>
          </div>

          <div className="space-y-4 pt-2">
            {analysis.timeline.map((point) => (
              <div key={point.snapshotId} className="space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-neutral-200">{point.snapshotLabel}</span>
                    <span className="text-[11px] text-neutral-400">({point.timestamp})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-400 text-[11px]">
                      ویژگی‌های Drift: <strong className="text-neutral-200">{point.driftedFeaturesCount}</strong>
                    </span>
                    <span className="font-bold text-neutral-100">
                      Index: {point.overallDriftScore.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Progress bar monochrome */}
                <div className="w-full h-2 bg-neutral-900 border border-neutral-800 overflow-hidden">
                  <div 
                    className={`h-full ${
                      point.overallDriftScore >= 0.5 
                        ? 'bg-neutral-100' 
                        : (point.overallDriftScore >= 0.25 ? 'bg-neutral-400' : 'bg-neutral-600')
                    }`}
                    style={{ width: `${Math.min(100, point.overallDriftScore * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-800 text-[11px] font-mono text-neutral-400 flex items-center justify-between">
            <span>الگوی زمانی: رانش تجمعی صعودی (Cumulative Drift)</span>
            <span className="text-neutral-200">SNAP: 5/5</span>
          </div>
        </div>
      </div>
    </div>
  );
};
