import React from 'react';
import { 
  LayoutDashboard, 
  Database, 
  Activity, 
  FileText, 
  BarChart3, 
  Bell, 
  Sliders, 
  CheckCircle2, 
  AlertTriangle,
  ArrowUpDown
} from 'lucide-react';
import { DriftAnalysisResult } from '../types/drift';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  analysis: DriftAnalysisResult | null;
  unreadAlertsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  analysis,
  unreadAlertsCount
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'داشبورد', sublabel: 'Data Ops Console', icon: LayoutDashboard, step: '00' },
    { id: 'stepper', label: 'تحلیل جدید', sublabel: 'Run Drift Analysis', icon: Activity, step: '01' },
    { id: 'datasets', label: 'Datasetها', sublabel: 'Schema & Profile', icon: Database, step: '02' },
    { id: 'features', label: 'Feature Analysis', sublabel: 'Statistical Inspector', icon: BarChart3, step: '03' },
    { id: 'ranking', label: 'رتبه‌بندی Drift', sublabel: 'Drift Ranking', icon: ArrowUpDown, step: '04' },
    { id: 'reports', label: 'Drift Reports', sublabel: 'Audit & AI Report', icon: FileText, step: '05' },
    { id: 'alerts', label: 'Alerts', sublabel: 'Threshold Violations', icon: Bell, step: '06', badge: unreadAlertsCount },
    { id: 'settings', label: 'تنظیمات', sublabel: 'Statistical Thresholds', icon: Sliders, step: '07' },
  ];

  return (
    <aside className="w-64 border-l border-neutral-800 bg-neutral-950 flex flex-col justify-between h-screen sticky top-0 select-none z-20">
      {/* Brand Header */}
      <div>
        <div className="p-4 border-b border-neutral-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-neutral-100 border border-neutral-400"></div>
              <span className="font-mono text-xs tracking-wider uppercase font-bold text-neutral-100">
                AI DATA DRIFT
              </span>
            </div>
            <span className="font-mono text-[10px] px-1.5 py-0.5 border border-neutral-700 text-neutral-400">
              v2.4
            </span>
          </div>
          <div className="mt-1 font-mono text-[10px] text-neutral-500 uppercase tracking-widest">
            Statistical Reliability Engine
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full text-right flex items-center justify-between px-3 py-2.5 rounded-none border transition-all text-xs ${
                  isActive
                    ? 'bg-neutral-900 border-neutral-400 text-neutral-100 font-semibold'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50 hover:border-neutral-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-neutral-300 stroke-[1.5]" />
                  <div>
                    <div className="leading-tight">{item.label}</div>
                    <div className="font-mono text-[10px] text-neutral-400 leading-none mt-0.5">
                      {item.sublabel}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="font-mono text-[10px] px-1.5 py-0.2 bg-neutral-800 border border-neutral-600 text-neutral-200 font-bold">
                      {item.badge}
                    </span>
                  )}
                  <span className={`font-mono text-[10px] ${isActive ? 'text-neutral-200' : 'text-neutral-400'}`}>
                    [{item.step}]
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Telemetry Status Footer */}
      <div className="p-3 border-t border-neutral-800 bg-neutral-900/40 text-[11px] font-mono">
        <div className="space-y-1.5 text-neutral-400">
          <div className="flex items-center justify-between">
            <span>STATUS</span>
            <span className="text-neutral-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-neutral-300 inline-block animate-pulse"></span>
              ONLINE
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span>DATASET</span>
            <span className="text-neutral-300 truncate max-w-[110px]" title={analysis?.baselineDatasetName || 'None'}>
              {analysis ? analysis.baselineDatasetName.split('.')[0] : 'STANDBY'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span>DRIFT LEVEL</span>
            <span className="font-bold text-neutral-100">
              {analysis ? `[ ${analysis.overallDriftLevel} ]` : '[ -- ]'}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-neutral-800 text-[10px] text-neutral-400">
            <span>PRECISION</span>
            <span>DOUBLE (FLOAT64)</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
