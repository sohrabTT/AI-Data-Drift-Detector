import React, { useState } from 'react';
import { Sliders, Check, RotateCcw, ShieldCheck, Database } from 'lucide-react';
import { DriftConfig } from '../types/drift';
import { DEFAULT_DRIFT_CONFIG } from '../utils/analysisEngine';

interface SettingsViewProps {
  config: DriftConfig;
  onUpdateConfig: (cfg: DriftConfig) => void;
  onResetAnalysis: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  config,
  onUpdateConfig,
  onResetAnalysis
}) => {
  const [localConfig, setLocalConfig] = useState<DriftConfig>(config);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    onUpdateConfig(localConfig);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleResetDefaults = () => {
    setLocalConfig(DEFAULT_DRIFT_CONFIG);
    onUpdateConfig(DEFAULT_DRIFT_CONFIG);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex items-center justify-between">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            SYSTEM CALIBRATION & THRESHOLDS
          </div>
          <h1 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-neutral-200" />
            <span>تنظیمات پارامترهای آماری و آستانه‌های هشدار</span>
          </h1>
        </div>

        <button
          onClick={handleResetDefaults}
          className="px-3 py-1.5 border border-neutral-800 hover:border-neutral-600 text-neutral-300 text-xs font-mono flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازنشانی به مقادیر استاندارد</span>
        </button>
      </div>

      {/* Main Settings Form */}
      <div className="border border-neutral-800 bg-neutral-950 p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          {/* PSI High */}
          <div className="border border-neutral-800 bg-neutral-900/40 p-4 space-y-2">
            <label className="text-neutral-200 font-bold block">
              آستانه بحرانی PSI (High Drift Threshold)
            </label>
            <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
              اگر مقدار PSI متغیر از این عدد فراتر رود، وضعیت بحرانی (HIGH) ثبت می‌گردد.
            </p>
            <input
              type="number"
              step="0.01"
              min="0.05"
              max="1.0"
              value={localConfig.psiHighThreshold}
              onChange={(e) => setLocalConfig({ ...localConfig, psiHighThreshold: parseFloat(e.target.value) || 0.25 })}
              className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-2 text-xs focus:outline-none focus:border-neutral-400"
            />
          </div>

          {/* PSI Medium */}
          <div className="border border-neutral-800 bg-neutral-900/40 p-4 space-y-2">
            <label className="text-neutral-200 font-bold block">
              آستانه هشدار PSI (Medium Warning Threshold)
            </label>
            <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
              مقادیر بین هشدار و بحرانی به عنوان رانش با شدت متوسط طبقه‌بندی می‌شوند.
            </p>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="0.5"
              value={localConfig.psiMediumThreshold}
              onChange={(e) => setLocalConfig({ ...localConfig, psiMediumThreshold: parseFloat(e.target.value) || 0.10 })}
              className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-2 text-xs focus:outline-none focus:border-neutral-400"
            />
          </div>

          {/* KS alpha */}
          <div className="border border-neutral-800 bg-neutral-900/40 p-4 space-y-2">
            <label className="text-neutral-200 font-bold block">
              سطح معناداری آزمون KS (Kolmogorov-Smirnov Alpha)
            </label>
            <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
              سطح آلفا برای رد فرضیه صفر یکسانی توزیع‌های تجربی.
            </p>
            <input
              type="number"
              step="0.005"
              min="0.001"
              max="0.2"
              value={localConfig.ksPValueThreshold}
              onChange={(e) => setLocalConfig({ ...localConfig, ksPValueThreshold: parseFloat(e.target.value) || 0.05 })}
              className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-2 text-xs focus:outline-none focus:border-neutral-400"
            />
          </div>

          {/* JSD Threshold */}
          <div className="border border-neutral-800 bg-neutral-900/40 p-4 space-y-2">
            <label className="text-neutral-200 font-bold block">
              آستانه واگرایی Jensen-Shannon (JSD Threshold)
            </label>
            <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
              فاصله متقارن اطلاعاتی برای متغیرهای غیرعددی (Categorical Features).
            </p>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="0.5"
              value={localConfig.jsdThreshold}
              onChange={(e) => setLocalConfig({ ...localConfig, jsdThreshold: parseFloat(e.target.value) || 0.10 })}
              className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-2 text-xs focus:outline-none focus:border-neutral-400"
            />
          </div>

          {/* Numeric Histogram Bins */}
          <div className="border border-neutral-800 bg-neutral-900/40 p-4 space-y-2">
            <label className="text-neutral-200 font-bold block">
              تعداد بازه‌های هیستوگرام (Histogram Bins)
            </label>
            <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
              تعداد دسته‌بندی‌های محاسبه PSI و توزیع فراوانی (پیش‌فرض ۱۰ بازه).
            </p>
            <input
              type="number"
              step="1"
              min="5"
              max="50"
              value={localConfig.numericBins}
              onChange={(e) => setLocalConfig({ ...localConfig, numericBins: parseInt(e.target.value, 10) || 10 })}
              className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-2 text-xs focus:outline-none focus:border-neutral-400"
            />
          </div>

          {/* Null Delta Threshold */}
          <div className="border border-neutral-800 bg-neutral-900/40 p-4 space-y-2">
            <label className="text-neutral-200 font-bold block">
              آستانه تغییر درصد مقادیر تهی (Null Rate Shift)
            </label>
            <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
              حداکثر افزایش مجاز مقادیر Null بدون ایجاد هشدار بحرانی.
            </p>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="0.5"
              value={localConfig.nullRateThreshold}
              onChange={(e) => setLocalConfig({ ...localConfig, nullRateThreshold: parseFloat(e.target.value) || 0.05 })}
              className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-2 text-xs focus:outline-none focus:border-neutral-400"
            />
          </div>
        </div>

        {/* Save Action */}
        <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
          <div className="text-xs text-neutral-400 font-mono">
            {savedSuccess && (
              <span className="text-neutral-200 font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4 text-neutral-100" />
                تنظیمات با موفقیت ذخیره و روی موتور آماری اعمال شدند.
              </span>
            )}
          </div>

          <button
            onClick={handleSave}
            className="px-6 py-2.5 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 font-bold text-xs font-mono border border-neutral-300 transition-colors"
          >
            ذخیره و اعمال تنظیمات
          </button>
        </div>
      </div>
    </div>
  );
};
