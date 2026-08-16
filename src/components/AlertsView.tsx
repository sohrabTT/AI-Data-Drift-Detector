import React, { useState } from 'react';
import { AlertOctagon, Bell, Filter, Search, CheckCircle2, ShieldAlert } from 'lucide-react';
import { DriftAnalysisResult, DriftAlert } from '../types/drift';

interface AlertsViewProps {
  analysis: DriftAnalysisResult | null;
  onSelectFeature: (name: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  analysis,
  onSelectFeature,
  onNavigateTab
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  if (!analysis) {
    return (
      <div className="p-8 text-center border border-neutral-800 m-6 bg-neutral-900/30 text-xs text-neutral-400 font-mono">
        [ تحلیل فعالی برای نمایش هشدارها بارگذاری نشده است ]
      </div>
    );
  }

  const filteredAlerts = analysis.alerts.filter((a) => {
    const matchSearch = a.feature.toLowerCase().includes(searchQuery.toLowerCase()) || a.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSev = severityFilter === 'ALL' || a.severity === severityFilter;
    return matchSearch && matchSev;
  });

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex items-center justify-between">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            STATISTICAL ANOMALY & THRESHOLD BREACH LEDGER
          </div>
          <h1 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-neutral-200" />
            <span>دفترچه هشدارهای سیستمی و نقض آستانه‌ها (Alerts)</span>
          </h1>
        </div>

        <div className="font-mono text-xs text-neutral-400">
          TOTAL ALERTS: {analysis.alerts.length}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی شناسه هشدار یا نام ویژگی..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 pr-9 pl-3 py-1.5 text-xs font-mono focus:outline-none focus:border-neutral-500"
          />
        </div>

        <div className="flex items-center gap-1 font-mono text-xs">
          <span className="text-neutral-400 text-[11px]">FILTER SEVERITY:</span>
          {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((s) => (
            <button
              key={s}
              onClick={() => setSeverityFilter(s)}
              className={`px-3 py-1 text-xs border ${
                severityFilter === s
                  ? 'border-neutral-200 bg-neutral-900 text-neutral-100 font-bold'
                  : 'border-neutral-800 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Grid */}
      {filteredAlerts.length === 0 ? (
        <div className="border border-neutral-800 p-12 text-center bg-neutral-950 text-xs font-mono text-neutral-400">
          [ هیچ هشدار منطبق با فیلتر یافت نشد ]
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
          {filteredAlerts.map((alert) => (
            <div 
              key={alert.id}
              className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 relative hover:border-neutral-600 transition-colors"
            >
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-neutral-100">{alert.id}</span>
                  <span className="text-[11px] text-neutral-400">({alert.metric})</span>
                </div>

                <span className={`px-2 py-0.5 text-[10px] font-bold border ${
                  alert.severity === 'HIGH'
                    ? 'border-neutral-200 bg-neutral-200 text-neutral-950 font-black'
                    : (alert.severity === 'MEDIUM'
                        ? 'border-neutral-500 bg-neutral-800 text-neutral-200'
                        : 'border-neutral-800 text-neutral-400')
                }`}>
                  {alert.severity}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-neutral-300">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 text-[11px]">ویژگی (Feature):</span>
                  <span className="font-bold text-neutral-100">{alert.feature}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 text-[11px]">آستانه مجاز (Threshold):</span>
                  <span>{alert.threshold}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 text-[11px]">مقدار مشاهده‌شده (Observed):</span>
                  <span className="font-bold text-neutral-100">{alert.observed}</span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-neutral-850 font-sans text-xs text-neutral-400 leading-relaxed">
                <span className="font-bold text-neutral-300 block mb-0.5">دستور اقدام مهندسی:</span>
                {alert.action}
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
                <span>{alert.timestamp}</span>
                {alert.feature && !alert.feature.includes(',') && (
                  <button
                    onClick={() => {
                      onSelectFeature(alert.feature);
                      onNavigateTab('features');
                    }}
                    className="text-neutral-300 hover:text-white underline underline-offset-4"
                  >
                    بررسی ویژگی &larr;
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
