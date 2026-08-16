import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AnalysisStepperView } from './components/AnalysisStepperView';
import { DatasetsView } from './components/DatasetsView';
import { FeatureAnalysisView } from './components/FeatureAnalysisView';
import { DriftRankingView } from './components/DriftRankingView';
import { ReportView } from './components/ReportView';
import { AlertsView } from './components/AlertsView';
import { SettingsView } from './components/SettingsView';
import { PRESET_DATASETS } from './data/presets';
import { DriftAnalysisResult, DriftConfig, DatasetPreset } from './types/drift';
import { runDriftAnalysis, DEFAULT_DRIFT_CONFIG } from './utils/analysisEngine';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedPreset, setSelectedPreset] = useState<DatasetPreset>(PRESET_DATASETS[0]);
  const [config, setConfig] = useState<DriftConfig>(DEFAULT_DRIFT_CONFIG);
  const [analysis, setAnalysis] = useState<DriftAnalysisResult | null>(null);
  const [selectedFeatureName, setSelectedFeatureName] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Initialize with initial dataset
  useEffect(() => {
    runAnalysisForPreset(PRESET_DATASETS[0], config);
  }, []);

  const runAnalysisForPreset = (preset: DatasetPreset, cfg: DriftConfig) => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const result = runDriftAnalysis(
        preset.baselineData,
        preset.currentData,
        preset.baselineName,
        preset.currentName,
        cfg
      );
      setAnalysis(result);
      if (result.featureResults.length > 0) {
        setSelectedFeatureName(result.featureResults[0].name);
      }
      setIsAnalyzing(false);
    }, 150);
  };

  const handleSelectPreset = (preset: DatasetPreset) => {
    setSelectedPreset(preset);
    runAnalysisForPreset(preset, config);
  };

  const handleUpdateConfig = (newConfig: DriftConfig) => {
    setConfig(newConfig);
    if (selectedPreset) {
      runAnalysisForPreset(selectedPreset, newConfig);
    }
  };

  const handleAnalysisCompleted = (result: DriftAnalysisResult) => {
    setAnalysis(result);
    if (result.featureResults.length > 0) {
      setSelectedFeatureName(result.featureResults[0].name);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex font-sans antialiased text-right" dir="rtl">
      {/* Main Left Navigation Sidebar (in RTL: Right side) */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
        analysis={analysis}
        unreadAlertsCount={analysis?.alerts.length || 0}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header Bar */}
        <Header
          onSelectPreset={handleSelectPreset}
          onNewAnalysisClick={() => setCurrentTab('stepper')}
          currentPresetId={selectedPreset.id}
          isAnalyzing={isAnalyzing}
        />

        {/* View Router */}
        <main className="flex-1 pb-16">
          {currentTab === 'dashboard' && (
            <DashboardView
              analysis={analysis}
              onNavigateTab={(tab) => setCurrentTab(tab)}
              onSelectFeature={(feat) => setSelectedFeatureName(feat)}
            />
          )}

          {currentTab === 'stepper' && (
            <AnalysisStepperView
              onAnalysisCompleted={handleAnalysisCompleted}
              currentAnalysis={analysis}
              onNavigateTab={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'datasets' && (
            <DatasetsView
              analysis={analysis}
              onSelectFeature={(feat) => setSelectedFeatureName(feat)}
              onNavigateTab={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'features' && (
            <FeatureAnalysisView
              analysis={analysis}
              selectedFeatureName={selectedFeatureName}
              onSelectFeature={(feat) => setSelectedFeatureName(feat)}
            />
          )}

          {currentTab === 'ranking' && (
            <DriftRankingView
              analysis={analysis}
              onSelectFeature={(feat) => setSelectedFeatureName(feat)}
              onNavigateTab={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'reports' && (
            <ReportView analysis={analysis} />
          )}

          {currentTab === 'alerts' && (
            <AlertsView
              analysis={analysis}
              onSelectFeature={(feat) => setSelectedFeatureName(feat)}
              onNavigateTab={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              config={config}
              onUpdateConfig={handleUpdateConfig}
              onResetAnalysis={() => runAnalysisForPreset(selectedPreset, DEFAULT_DRIFT_CONFIG)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
