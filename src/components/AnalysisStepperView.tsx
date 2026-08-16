import React, { useState } from 'react';
import Papa from 'papaparse';
import { 
  Upload, 
  FileText, 
  Check, 
  ArrowLeft, 
  ArrowRight, 
  AlertTriangle, 
  Play, 
  RefreshCw, 
  CheckCircle,
  Database,
  Sliders,
  BarChart,
  FileCheck2
} from 'lucide-react';
import { PRESET_DATASETS } from '../data/presets';
import { DriftAnalysisResult, DriftConfig, DatasetPreset } from '../types/drift';
import { runDriftAnalysis, DEFAULT_DRIFT_CONFIG } from '../utils/analysisEngine';

interface AnalysisStepperViewProps {
  onAnalysisCompleted: (result: DriftAnalysisResult) => void;
  currentAnalysis: DriftAnalysisResult | null;
  onNavigateTab: (tab: string) => void;
}

export const AnalysisStepperView: React.FC<AnalysisStepperViewProps> = ({
  onAnalysisCompleted,
  currentAnalysis,
  onNavigateTab
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-banking');
  
  // Custom or Preset Dataset State
  const [baselineName, setBaselineName] = useState<string>('baseline_training_q1.csv');
  const [currentName, setCurrentName] = useState<string>('production_serving_q3.csv');
  const [baselineData, setBaselineData] = useState<Record<string, any>[]>(PRESET_DATASETS[0].baselineData);
  const [currentData, setCurrentData] = useState<Record<string, any>[]>(PRESET_DATASETS[0].currentData);

  // Config State
  const [config, setConfig] = useState<DriftConfig>(DEFAULT_DRIFT_CONFIG);

  // Calculation Running State
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [generatedResult, setGeneratedResult] = useState<DriftAnalysisResult | null>(currentAnalysis);

  // Load Preset
  const handlePresetSelect = (preset: DatasetPreset) => {
    setSelectedPresetId(preset.id);
    setBaselineName(preset.baselineName);
    setCurrentName(preset.currentName);
    setBaselineData(preset.baselineData);
    setCurrentData(preset.currentData);
  };

  // CSV File Handler for Baseline
  const handleBaselineFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBaselineName(file.name);
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          setBaselineData(results.data as Record<string, any>[]);
        }
      }
    });
  };

  // CSV File Handler for Current
  const handleCurrentFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCurrentName(file.name);
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          setCurrentData(results.data as Record<string, any>[]);
        }
      }
    });
  };

  // Run Analysis Routine with Step-by-Step progress
  const executeDriftDetection = () => {
    setIsProcessing(true);
    setProgressPercent(10);
    setStatusMessage('در حال بارگذاری و نرمال‌سازی ماتریس ویژگی‌ها...');

    setTimeout(() => {
      setProgressPercent(35);
      setStatusMessage('محاسبه آزمون کولموگروف-اسمیرنوف (KS-Test) و فواصل تجمعی ECDF...');

      setTimeout(() => {
        setProgressPercent(65);
        setStatusMessage('محاسبه شاخص پایداری جمعیت (PSI) و واگرایی ینسن-شانون (JSD)...');

        setTimeout(() => {
          setProgressPercent(90);
          setStatusMessage('سنتز گزارش آماری و ارزیابی ریسک استنباط مدل...');

          setTimeout(() => {
            const result = runDriftAnalysis(baselineData, currentData, baselineName, currentName, config);
            setGeneratedResult(result);
            onAnalysisCompleted(result);
            setIsProcessing(false);
            setProgressPercent(100);
            setCurrentStep(5); // Go to Report step
          }, 300);
        }, 350);
      }, 350);
    }, 300);
  };

  // Steps Definition
  const steps = [
    { num: 1, id: '01 DATASET', label: 'مجموعه داده‌ها' },
    { num: 2, id: '02 SCHEMA', label: 'انطباق ساختار' },
    { num: 3, id: '03 ANALYSIS', label: 'تنظیمات آماری' },
    { num: 4, id: '04 DRIFT', label: 'محاسبه Drift' },
    { num: 5, id: '05 REPORT', label: 'گزارش و خروجی' },
  ];

  // Schema Comparison Preview for Step 2
  const baselineKeys = baselineData.length > 0 ? Object.keys(baselineData[0]) : [];
  const currentKeys = currentData.length > 0 ? Object.keys(currentData[0]) : [];
  const commonCols = baselineKeys.filter(k => currentKeys.includes(k));
  const missingCols = baselineKeys.filter(k => !currentKeys.includes(k));
  const newCols = currentKeys.filter(k => !baselineKeys.includes(k));

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex items-center justify-between">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            WORKFLOW PIPELINE
          </div>
          <h1 className="text-xl font-bold text-neutral-100">
            ایجاد و اجرای تحلیل جدید Data Drift
          </h1>
        </div>

        <div className="font-mono text-xs text-neutral-400">
          STEP {currentStep} OF 5
        </div>
      </div>

      {/* Stepper Navigation - STRICT BRUTALIST & MONOCHROME */}
      <div className="grid grid-cols-5 border border-neutral-800 bg-neutral-950 font-mono text-xs divide-x divide-neutral-800 divide-x-reverse select-none">
        {steps.map((step) => {
          const isActive = currentStep === step.num;
          const isCompleted = currentStep > step.num;

          return (
            <button
              key={step.num}
              onClick={() => {
                if (isCompleted || step.num <= currentStep) {
                  setCurrentStep(step.num);
                }
              }}
              disabled={isProcessing || (!generatedResult && step.num > 4)}
              className={`p-3 text-right transition-all flex flex-col justify-between ${
                isActive
                  ? 'bg-neutral-900 border-b-2 border-b-neutral-100 text-neutral-100 font-bold'
                  : (isCompleted
                      ? 'text-neutral-300 hover:bg-neutral-900/40'
                      : 'text-neutral-400 opacity-60 cursor-not-allowed')
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px]">{step.id}</span>
                {isCompleted && <Check className="w-3 h-3 text-neutral-300" />}
              </div>
              <span className="font-sans text-xs mt-1 truncate">{step.label}</span>
            </button>
          );
        })}
      </div>

      {/* STEP 1: DATASET SELECTION */}
      {currentStep === 1 && (
        <div className="space-y-6 border border-neutral-800 bg-neutral-950 p-6">
          <div className="border-b border-neutral-800 pb-3">
            <h2 className="text-sm font-bold text-neutral-100">
              گام ۱: انتخاب یا بارگذاری دیتاست‌های Baseline و Current
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              دیتاست Baseline نشان‌دهنده داده‌های Training و دیتاست Current داده‌های عملیاتی Production است.
            </p>
          </div>

          {/* Quick Presets Selection */}
          <div className="space-y-3">
            <label className="text-xs font-mono text-neutral-400 block uppercase">
              مجموعه داده‌های نمونه آماده (Built-in Scientific Presets):
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {PRESET_DATASETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handlePresetSelect(preset)}
                    className={`p-3 text-right border text-xs transition-all ${
                      isSelected
                        ? 'border-neutral-200 bg-neutral-900 text-neutral-100 font-bold'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                    }`}
                  >
                    <div className="font-mono text-[10px] text-neutral-400 mb-1">
                      {preset.category}
                    </div>
                    <div className="font-bold text-neutral-200 mb-1">{preset.title}</div>
                    <div className="text-[11px] text-neutral-400 font-sans line-clamp-2 leading-relaxed">
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upload Containers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Baseline Upload */}
            <div className="border border-neutral-800 bg-neutral-900/30 p-4 space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-neutral-200">01. BASELINE DATASET (TRAINING)</span>
                <span className="text-[11px] text-neutral-400 border border-neutral-800 px-1">CSV FORMAT</span>
              </div>

              <div className="border border-dashed border-neutral-700 p-6 text-center hover:border-neutral-500 transition-colors bg-neutral-950">
                <Upload className="w-6 h-6 text-neutral-400 mx-auto mb-2" />
                <div className="text-xs font-bold text-neutral-200 mb-1">
                  {baselineName}
                </div>
                <div className="text-[11px] font-mono text-neutral-400 mb-3">
                  {baselineData.length.toLocaleString('fa-IR')} ردیف | {baselineKeys.length} ستون
                </div>
                <label className="px-3 py-1.5 bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 text-neutral-200 text-xs font-mono cursor-pointer inline-block">
                  انتخاب فایل CSV جدید...
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleBaselineFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Current Upload */}
            <div className="border border-neutral-800 bg-neutral-900/30 p-4 space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-neutral-200">02. CURRENT DATASET (PRODUCTION)</span>
                <span className="text-[11px] text-neutral-400 border border-neutral-800 px-1">CSV FORMAT</span>
              </div>

              <div className="border border-dashed border-neutral-700 p-6 text-center hover:border-neutral-500 transition-colors bg-neutral-950">
                <Upload className="w-6 h-6 text-neutral-400 mx-auto mb-2" />
                <div className="text-xs font-bold text-neutral-200 mb-1">
                  {currentName}
                </div>
                <div className="text-[11px] font-mono text-neutral-400 mb-3">
                  {currentData.length.toLocaleString('fa-IR')} ردیف | {currentKeys.length} ستون
                </div>
                <label className="px-3 py-1.5 bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 text-neutral-200 text-xs font-mono cursor-pointer inline-block">
                  انتخاب فایل CSV جدید...
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCurrentFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
            <div className="text-xs font-mono text-neutral-400">
              آماده برای اعتبارسنجی ساختار داده‌ها (Schema Validation)
            </div>
            <button
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 font-bold text-xs flex items-center gap-1.5 border border-neutral-300"
            >
              <span>مرحله بعد: بررسی Schema</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SCHEMA VALIDATION */}
      {currentStep === 2 && (
        <div className="space-y-6 border border-neutral-800 bg-neutral-950 p-6">
          <div className="border-b border-neutral-800 pb-3">
            <h2 className="text-sm font-bold text-neutral-100">
              گام ۲: بررسی و مقایسه ساختار ستون‌ها (Schema Comparison)
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              سیستم انطباق ستون‌های مشترک، ستون‌های حذف‌شده و ستون‌های جدید را اعتبارسنجی می‌کند.
            </p>
          </div>

          {/* Comparison Matrix Header */}
          <div className="grid grid-cols-3 gap-4 font-mono text-xs">
            <div className="p-3 border border-neutral-800 bg-neutral-900/30">
              <div className="text-neutral-400 text-[11px]">ستون‌های مشترک</div>
              <div className="text-xl font-bold text-neutral-100 mt-1">{commonCols.length}</div>
            </div>

            <div className="p-3 border border-neutral-800 bg-neutral-900/30">
              <div className="text-neutral-400 text-[11px]">ستون‌های مفقود در پروداکشن</div>
              <div className="text-xl font-bold text-neutral-200 mt-1">{missingCols.length}</div>
            </div>

            <div className="p-3 border border-neutral-800 bg-neutral-900/30">
              <div className="text-neutral-400 text-[11px]">ستون‌های جدید ناشناخته</div>
              <div className="text-xl font-bold text-neutral-200 mt-1">{newCols.length}</div>
            </div>
          </div>

          {/* Schema Table */}
          <div className="border border-neutral-800 overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800 bg-neutral-900/60 font-mono text-[11px] text-neutral-400">
                  <th className="py-2.5 px-3">FEATURE</th>
                  <th className="py-2.5 px-3">BASELINE (TRAIN)</th>
                  <th className="py-2.5 px-3">CURRENT (PROD)</th>
                  <th className="py-2.5 px-3">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900 font-mono text-xs">
                {Array.from(new Set([...baselineKeys, ...currentKeys])).map((col) => {
                  const inBaseline = baselineKeys.includes(col);
                  const inCurrent = currentKeys.includes(col);

                  let status = 'OK';
                  if (!inCurrent) status = 'MISSING IN PROD';
                  else if (!inBaseline) status = 'NEW COLUMN';

                  return (
                    <tr key={col} className="hover:bg-neutral-900/40">
                      <td className="py-2.5 px-3 font-bold text-neutral-200">{col}</td>
                      <td className="py-2.5 px-3 text-neutral-400">
                        {inBaseline ? 'موجود (Present)' : '[ -- ]'}
                      </td>
                      <td className="py-2.5 px-3 text-neutral-400">
                        {inCurrent ? 'موجود (Present)' : '[ -- ]'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 text-[10px] font-bold border ${
                          status === 'OK'
                            ? 'border-neutral-700 text-neutral-300'
                            : 'border-neutral-200 bg-neutral-200 text-neutral-950'
                        }`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-3.5 py-2 border border-neutral-700 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 text-xs font-mono flex items-center gap-1.5"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>بازگشت به Dataset</span>
            </button>

            <button
              onClick={() => setCurrentStep(3)}
              className="px-4 py-2 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 font-bold text-xs flex items-center gap-1.5 border border-neutral-300"
            >
              <span>مرحله بعد: تنظیمات آماری</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: STATISTICAL CONFIGURATION */}
      {currentStep === 3 && (
        <div className="space-y-6 border border-neutral-800 bg-neutral-950 p-6">
          <div className="border-b border-neutral-800 pb-3">
            <h2 className="text-sm font-bold text-neutral-100">
              گام ۳: تنظیم آستانه‌های آماری و آزمون‌های فرضیه (Statistical Thresholds)
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              آستانه‌های تشخیص رانش برای متغیرهای پیوسته و گسسته را کالیبره نمایید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
            {/* PSI High Threshold */}
            <div className="border border-neutral-800 bg-neutral-900/30 p-4 space-y-2">
              <label className="text-neutral-300 font-bold block">
                آستانه بحرانی PSI (Population Stability Index - High)
              </label>
              <p className="text-[11px] text-neutral-400 font-sans">
                مقدار استاندارد صنعتی: 0.25 (تغییر توزیع بسیار معنادار)
              </p>
              <input
                type="number"
                step="0.01"
                min="0.05"
                max="1.0"
                value={config.psiHighThreshold}
                onChange={(e) => setConfig({ ...config, psiHighThreshold: parseFloat(e.target.value) || 0.25 })}
                className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-neutral-400"
              />
            </div>

            {/* PSI Medium Threshold */}
            <div className="border border-neutral-800 bg-neutral-900/30 p-4 space-y-2">
              <label className="text-neutral-300 font-bold block">
                آستانه هشدار متوسط PSI (PSI - Medium Warning)
              </label>
              <p className="text-[11px] text-neutral-400 font-sans">
                مقدار استاندارد صنعتی: 0.10 (تغییر توزیع با شدت متوسط)
              </p>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="0.5"
                value={config.psiMediumThreshold}
                onChange={(e) => setConfig({ ...config, psiMediumThreshold: parseFloat(e.target.value) || 0.10 })}
                className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-neutral-400"
              />
            </div>

            {/* KS Test p-value */}
            <div className="border border-neutral-800 bg-neutral-900/30 p-4 space-y-2">
              <label className="text-neutral-300 font-bold block">
                سطح معناداری آزمون KS (Kolmogorov-Smirnov Alpha / p-value)
              </label>
              <p className="text-[11px] text-neutral-400 font-sans">
                سطح خطای نوع اول (Type I Error Rate): پیش‌فرض 0.05
              </p>
              <input
                type="number"
                step="0.005"
                min="0.001"
                max="0.1"
                value={config.ksPValueThreshold}
                onChange={(e) => setConfig({ ...config, ksPValueThreshold: parseFloat(e.target.value) || 0.05 })}
                className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-neutral-400"
              />
            </div>

            {/* Jensen-Shannon Divergence */}
            <div className="border border-neutral-800 bg-neutral-900/30 p-4 space-y-2">
              <label className="text-neutral-300 font-bold block">
                آستانه واگرایی ینسن-شانون (Jensen-Shannon Threshold - JSD)
              </label>
              <p className="text-[11px] text-neutral-400 font-sans">
                فاصله متقارن توزیع متغیرهای دسته‌ای: پیش‌فرض 0.10
              </p>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="0.5"
                value={config.jsdThreshold}
                onChange={(e) => setConfig({ ...config, jsdThreshold: parseFloat(e.target.value) || 0.10 })}
                className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-neutral-400"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-3.5 py-2 border border-neutral-700 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 text-xs font-mono flex items-center gap-1.5"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>بازگشت به Schema</span>
            </button>

            <button
              onClick={() => {
                setCurrentStep(4);
                executeDriftDetection();
              }}
              className="px-4 py-2 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 font-bold text-xs flex items-center gap-1.5 border border-neutral-300"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>اجرای محاسبات Data Drift</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: DRIFT COMPUTATION RUNNING */}
      {currentStep === 4 && (
        <div className="space-y-6 border border-neutral-800 bg-neutral-950 p-8 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <RefreshCw className="w-10 h-10 text-neutral-300 mx-auto animate-spin" />
            <h2 className="text-base font-bold text-neutral-100">
              در حال اجرای محاسبات آماری Data Drift...
            </h2>
            <p className="text-xs text-neutral-400 font-mono">
              {statusMessage || 'محاسبه آزمون‌های ناپارامتریک و برآورد ماتریس کوواریانس...'}
            </p>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-neutral-900 border border-neutral-800 overflow-hidden">
              <div 
                className="h-full bg-neutral-100 transition-all duration-300 ease-out" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] text-neutral-400">
              <span>ALGORITHM: KS + PSI + WASSERSTEIN</span>
              <span>{progressPercent}% COMPLETE</span>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: REPORT & SUMMARY */}
      {currentStep === 5 && generatedResult && (
        <div className="space-y-6 border border-neutral-800 bg-neutral-950 p-6">
          <div className="border-b border-neutral-800 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-neutral-200" />
                <span>گام ۵: تحلیل آماری با موفقیت به پایان رسید</span>
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                شناسه تحلیل: <span className="font-mono text-neutral-300">{generatedResult.id}</span> | زمان اجرا: <span className="font-mono text-neutral-300">{generatedResult.createdAt}</span>
              </p>
            </div>

            <span className={`px-3 py-1 font-mono text-xs font-bold border ${
              generatedResult.overallDriftLevel === 'HIGH'
                ? 'border-neutral-200 bg-neutral-200 text-neutral-950 font-black'
                : 'border-neutral-600 bg-neutral-900 text-neutral-200'
            }`}>
              DRIFT LEVEL: [ {generatedResult.overallDriftLevel} ]
            </span>
          </div>

          {/* 4 Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
            <div className="p-3.5 border border-neutral-800 bg-neutral-900/30">
              <div className="text-neutral-400 text-[11px]">ویژگی‌های دچار رانش</div>
              <div className="text-2xl font-bold text-neutral-100 mt-1">
                {generatedResult.driftedFeaturesCount} / {generatedResult.totalFeaturesCount}
              </div>
            </div>

            <div className="p-3.5 border border-neutral-800 bg-neutral-900/30">
              <div className="text-neutral-400 text-[11px]">میانگین Drift Score</div>
              <div className="text-2xl font-bold text-neutral-100 mt-1">
                {generatedResult.meanDriftScore.toFixed(2)}
              </div>
            </div>

            <div className="p-3.5 border border-neutral-800 bg-neutral-900/30">
              <div className="text-neutral-400 text-[11px]">امتیاز سلامت داده‌ها</div>
              <div className="text-2xl font-bold text-neutral-100 mt-1">
                {generatedResult.dataHealth.healthScore}%
              </div>
            </div>

            <div className="p-3.5 border border-neutral-800 bg-neutral-900/30">
              <div className="text-neutral-400 text-[11px]">هشدارهای ثبتی</div>
              <div className="text-2xl font-bold text-neutral-100 mt-1">
                {generatedResult.alerts.length} هشدار
              </div>
            </div>
          </div>

          {/* Top Drifted Snippet */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-neutral-200">
              شدیدترین رانش‌های مشاهده‌شده (Top Drifted Features):
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {generatedResult.featureResults.slice(0, 3).map((feat, idx) => (
                <div key={feat.name} className="p-3 border border-neutral-800 bg-neutral-900/40 text-xs font-mono">
                  <div className="flex items-center justify-between text-neutral-400 text-[11px] mb-1">
                    <span>RANK 0{idx + 1}</span>
                    <span className="font-bold text-neutral-200">{feat.severity}</span>
                  </div>
                  <div className="font-bold text-sm text-neutral-100 truncate">{feat.name}</div>
                  <div className="mt-2 text-[11px] text-neutral-400 flex items-center justify-between">
                    <span>Score: <strong className="text-neutral-200">{feat.driftScore.toFixed(2)}</strong></span>
                    <span>PSI: <strong className="text-neutral-200">{feat.psi.toFixed(4)}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-3.5 py-2 border border-neutral-700 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 text-xs font-mono"
            >
              شروع تحلیل مجدد
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigateTab('features')}
                className="px-4 py-2 border border-neutral-600 bg-neutral-900 hover:bg-neutral-800 text-neutral-100 font-bold text-xs"
              >
                بررسی توزیع ویژگی‌ها (Feature Analysis)
              </button>

              <button
                onClick={() => onNavigateTab('reports')}
                className="px-4 py-2 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 font-bold text-xs border border-neutral-300"
              >
                مشاهده گزارش جامع و Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
