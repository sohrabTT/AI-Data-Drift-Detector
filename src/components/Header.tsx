import React, { useState, useEffect } from 'react';
import { RefreshCw, Play, Upload, SlidersHorizontal, Layers } from 'lucide-react';
import { PRESET_DATASETS } from '../data/presets';
import { DatasetPreset } from '../types/drift';

interface HeaderProps {
  onSelectPreset: (preset: DatasetPreset) => void;
  onNewAnalysisClick: () => void;
  currentPresetId: string;
  isAnalyzing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onSelectPreset,
  onNewAnalysisClick,
  currentPresetId,
  isAnalyzing
}) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const da = String(d.getDate()).padStart(2, '0');
      const hr = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      const se = String(d.getSeconds()).padStart(2, '0');
      setTimeStr(`${yr}-${mo}-${da} ${hr}:${mi}:${se} IRST`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-neutral-800 bg-neutral-950 px-6 py-3.5 flex items-center justify-between sticky top-0 z-10 select-none">
      {/* Left side (in RTL: Right side): Console Title and Time */}
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-neutral-100 tracking-tight">
              سامانه پایشگر تغییر توزیع داده‌ها (Data Drift Detector)
            </span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 border border-neutral-700 bg-neutral-900 text-neutral-300">
              PROD-MONITOR
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-neutral-400 mt-0.5">
            <span>زمان سیستم: {timeStr || '2026-08-15 20:10:00 IRST'}</span>
            <span>|</span>
            <span>موتور آماری: KS + PSI + Wasserstein</span>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons & Preset Quick Switch */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center border border-neutral-700 bg-neutral-900 p-0.5">
          <span className="text-[11px] text-neutral-400 px-2 flex items-center gap-1 font-mono">
            <Layers className="w-3 h-3" />
            PRESET:
          </span>
          <select
            value={currentPresetId}
            onChange={(e) => {
              const p = PRESET_DATASETS.find(item => item.id === e.target.value);
              if (p) onSelectPreset(p);
            }}
            className="bg-neutral-950 border border-neutral-800 text-xs text-neutral-200 px-2 py-1 focus:outline-none focus:border-neutral-500 font-sans"
          >
            {PRESET_DATASETS.map(p => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onNewAnalysisClick}
          disabled={isAnalyzing}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 transition-colors text-xs font-semibold border border-neutral-300 disabled:opacity-50"
        >
          {isAnalyzing ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          <span>تحلیل Dataset جدید</span>
        </button>
      </div>
    </header>
  );
};
