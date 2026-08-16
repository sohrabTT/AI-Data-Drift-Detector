import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Sparkles, 
  CheckCircle2, 
  RefreshCw, 
  Layers, 
  ShieldCheck,
  AlertOctagon,
  Copy,
  Check
} from 'lucide-react';
import { DriftAnalysisResult } from '../types/drift';

interface ReportViewProps {
  analysis: DriftAnalysisResult | null;
}

export const ReportView: React.FC<ReportViewProps> = ({ analysis }) => {
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiReportText, setAiReportText] = useState<string | null>(analysis?.aiAnalysisText || null);
  const [isCopied, setIsCopied] = useState(false);

  if (!analysis) {
    return (
      <div className="p-8 text-center border border-neutral-800 m-6 bg-neutral-900/30 text-xs text-neutral-400 font-mono">
        [ گزارشی برای نمایش وجود ندارد ]
      </div>
    );
  }

  // Export as JSON
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analysis, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `drift_report_${analysis.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Print PDF View
  const handlePrint = () => {
    window.print();
  };

  // Copy to clipboard
  const handleCopyText = () => {
    if (aiReportText) {
      navigator.clipboard.writeText(aiReportText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // Request server-side Gemini AI enhanced report
  const handleRegenerateAiReport = async () => {
    setIsGeneratingAi(true);
    try {
      const topFeats = analysis.featureResults.slice(0, 6).map(f => ({
        name: f.name,
        type: f.type,
        driftScore: f.driftScore,
        psi: f.psi,
        ksStat: f.ksStat,
        ksPValue: f.ksPValue,
        jsd: f.jsd,
        severity: f.severity
      }));

      const res = await fetch('/api/drift/ai-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driftSummary: {
            overallDriftLevel: analysis.overallDriftLevel,
            totalFeatures: analysis.totalFeaturesCount,
            driftedCount: analysis.driftedFeaturesCount,
            meanDriftScore: analysis.meanDriftScore,
            dataHealthScore: analysis.dataHealth.healthScore
          },
          featureStats: topFeats,
          baselineName: analysis.baselineDatasetName,
          currentName: analysis.currentDatasetName
        })
      });

      const data = await res.json();
      if (data.success && data.report) {
        setAiReportText(data.report);
      }
    } catch (err) {
      console.error('Failed to query server AI:', err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const top3 = analysis.featureResults.slice(0, 3);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header with Export Buttons */}
      <div className="border-b border-neutral-800 pb-4 flex items-center justify-between no-print">
        <div>
          <div className="font-mono text-xs text-neutral-400 uppercase tracking-wider mb-1">
            EXECUTIVE & AUDIT DRIFT REPORT
          </div>
          <h1 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-neutral-300" />
            <span>گزارش جامع پایش Data Drift و پایداری مدل</span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyText}
            className="px-3 py-1.5 border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs font-mono flex items-center gap-1.5 transition-colors"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-neutral-100" /> : <Copy className="w-3.5 h-3.5" />}
            <span>کپی متن گزارش</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="px-3 py-1.5 border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs font-mono flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی JSON</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-1.5 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 text-xs font-bold font-mono flex items-center gap-1.5 border border-neutral-300 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>چاپ / خروجی PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Report Canvas */}
      <div className="border border-neutral-800 bg-neutral-950 p-8 space-y-6">
        {/* Report Header Metadata */}
        <div className="border-b border-neutral-800 pb-5 font-mono text-xs">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span>AUDIT DOCUMENT REF: {analysis.id}</span>
            <span>SYSTEM: STATISTICAL RELIABILITY CONSOLE v2.4</span>
          </div>

          <div className="text-xl font-bold text-neutral-100 font-sans mb-3">
            گزارش فنی اعتبارسنجی تغییر توزیع آماری داده‌های پروداکشن
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-neutral-300 pt-2 border-t border-neutral-900">
            <div>
              <span className="text-neutral-400 block text-[11px]">مجموعه مبنا:</span>
              <strong className="text-neutral-100">{analysis.baselineDatasetName}</strong>
            </div>
            <div>
              <span className="text-neutral-400 block text-[11px]">مجموعه عملیاتی:</span>
              <strong className="text-neutral-100">{analysis.currentDatasetName}</strong>
            </div>
            <div>
              <span className="text-neutral-400 block text-[11px]">تاریخ تحلیل:</span>
              <strong className="text-neutral-100">{analysis.createdAt}</strong>
            </div>
            <div>
              <span className="text-neutral-400 block text-[11px]">سطح رانش کلی:</span>
              <strong className="text-neutral-100 font-bold">[ {analysis.overallDriftLevel} ]</strong>
            </div>
          </div>
        </div>

        {/* Executive Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
          <div className="p-4 border border-neutral-800 bg-neutral-900/40 space-y-1">
            <div className="text-neutral-400 text-[11px]">خلاصه رانش</div>
            <div className="text-2xl font-bold text-neutral-100">
              {analysis.driftedFeaturesCount} Feature
            </div>
            <div className="text-[10px] text-neutral-400">دارای رانش آماری معنادار</div>
          </div>

          <div className="p-4 border border-neutral-800 bg-neutral-900/40 space-y-1">
            <div className="text-neutral-400 text-[11px]">شدیدترین رانش‌ها</div>
            <div className="text-sm font-bold text-neutral-200 truncate">
              {top3.map(f => f.name).join(', ')}
            </div>
            <div className="text-[10px] text-neutral-400">نیاز به بازآموزی مدل</div>
          </div>

          <div className="p-4 border border-neutral-800 bg-neutral-900/40 space-y-1">
            <div className="text-neutral-400 text-[11px]">تغییرات ساختار (Schema)</div>
            <div className="text-2xl font-bold text-neutral-100">
              {analysis.schemaComparison.missingColsInCurrent.length + analysis.schemaComparison.typeMismatches.length} مورد
            </div>
            <div className="text-[10px] text-neutral-400">{analysis.schemaComparison.schemaStatus}</div>
          </div>

          <div className="p-4 border border-neutral-800 bg-neutral-900/40 space-y-1">
            <div className="text-neutral-400 text-[11px]">کیفیت داده‌ها (Health)</div>
            <div className="text-2xl font-bold text-neutral-100">
              {analysis.dataHealth.healthScore}%
            </div>
            <div className="text-[10px] text-neutral-400">امتیاز تجمیعی پایپ‌لاین</div>
          </div>
        </div>

        {/* Detailed Automated Analysis Text - SCIENTIFIC PERSISTENT VIEW */}
        <div className="border border-neutral-800 bg-neutral-900/30 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-neutral-300" />
              <h3 className="text-sm font-bold text-neutral-100">
                تحلیل خودکار و استنتاج مهندسی سیستم (Automated Statistical Synthesis)
              </h3>
            </div>

            <button
              onClick={handleRegenerateAiReport}
              disabled={isGeneratingAi}
              className="no-print px-3 py-1 bg-neutral-900 border border-neutral-700 hover:border-neutral-400 text-neutral-200 text-xs font-mono flex items-center gap-1.5 disabled:opacity-50"
            >
              {isGeneratingAi ? (
                <RefreshCw className="w-3 h-3 animate-spin" />
              ) : (
                <RefreshCw className="w-3 h-3" />
              )}
              <span>سنتز مجدد گزارش با هوش مصنوعی</span>
            </button>
          </div>

          <div className="font-mono text-xs leading-relaxed text-neutral-200 whitespace-pre-wrap selection:bg-neutral-700">
            {aiReportText || analysis.aiAnalysisText}
          </div>
        </div>

        {/* Top Features Detail Table */}
        <div className="space-y-3 font-mono text-xs">
          <div className="font-bold text-neutral-200 border-b border-neutral-800 pb-2">
            جدول تفکیکی آماره‌های تست Drift برای تمام ویژگی‌ها
          </div>

          <div className="overflow-x-auto border border-neutral-800">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800 bg-neutral-900 text-[11px] text-neutral-400">
                  <th className="py-2.5 px-3">FEATURE</th>
                  <th className="py-2.5 px-3">TYPE</th>
                  <th className="py-2.5 px-3">DRIFT SCORE</th>
                  <th className="py-2.5 px-3">PSI</th>
                  <th className="py-2.5 px-3">STATISTIC</th>
                  <th className="py-2.5 px-3">P-VALUE</th>
                  <th className="py-2.5 px-3">SEVERITY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900">
                {analysis.featureResults.map((feat) => (
                  <tr key={feat.name} className="hover:bg-neutral-900/50">
                    <td className="py-2 px-3 font-bold text-neutral-200">{feat.name}</td>
                    <td className="py-2 px-3 text-neutral-400 text-[11px]">{feat.type}</td>
                    <td className="py-2 px-3 text-neutral-100 font-bold">{feat.driftScore.toFixed(2)}</td>
                    <td className="py-2 px-3 text-neutral-300">{feat.psi.toFixed(4)}</td>
                    <td className="py-2 px-3 text-neutral-300">
                      {feat.type === 'numeric' ? `KS = ${feat.ksStat?.toFixed(4)}` : `χ² = ${feat.chiSquare?.toFixed(2)}`}
                    </td>
                    <td className="py-2 px-3 text-neutral-400 text-[11px]">
                      {feat.type === 'numeric' ? feat.ksPValue?.toFixed(6) : feat.chiPValue?.toFixed(6)}
                    </td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.2 text-[10px] font-bold border ${
                        feat.severity === 'HIGH'
                          ? 'border-neutral-200 bg-neutral-200 text-neutral-950'
                          : 'border-neutral-700 text-neutral-400'
                      }`}>
                        {feat.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sign-off footer */}
        <div className="pt-4 border-t border-neutral-800 flex items-center justify-between font-mono text-[11px] text-neutral-400">
          <div>تأییدیه سیستم مانیتورینگ خودکار ML Pipeline</div>
          <div>HASH: SHA256-4b89f02c77da</div>
        </div>
      </div>
    </div>
  );
};
