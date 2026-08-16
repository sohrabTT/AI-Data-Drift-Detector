export type FeatureType = 'numeric' | 'categorical' | 'datetime' | 'id';

export type DriftSeverity = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';

export interface CategoryStat {
  name: string;
  count: number;
  share: number; // 0 to 1
}

export interface NumericDistributionStats {
  count: number;
  nullCount: number;
  nullRate: number; // 0 to 1
  mean: number;
  std: number;
  min: number;
  p25: number;
  median: number;
  p75: number;
  max: number;
  iqr: number;
  skewness: number;
  outlierCount: number;
}

export interface CategoricalDistributionStats {
  count: number;
  nullCount: number;
  nullRate: number; // 0 to 1
  uniqueCount: number;
  topCategories: CategoryStat[];
}

export interface HistogramBin {
  binIndex: number;
  binStart: number;
  binEnd: number;
  label: string;
  baselineCount: number;
  baselineShare: number;
  currentCount: number;
  currentShare: number;
  delta: number;
}

export interface ECDFPoint {
  x: number;
  baselineP: number;
  currentP: number;
  distance: number;
}

export interface CategoryComparison {
  category: string;
  baselineShare: number;
  currentShare: number;
  delta: number;
  status: 'STABLE' | 'INCREASED' | 'DECREASED' | 'NEW' | 'DROPPED';
}

export interface FeatureDriftResult {
  name: string;
  type: FeatureType;
  driftScore: number; // 0.00 to 1.00 normalized
  driftDetected: boolean;
  severity: DriftSeverity;
  primaryTest: 'KS_TEST' | 'CHI_SQUARE';
  
  // Statistical test metrics
  psi: number; // Population Stability Index
  ksStat?: number; // Kolmogorov-Smirnov D statistic
  ksPValue?: number; // KS test p-value
  wassersteinDistance?: number; // Earth Mover's Distance
  chiSquare?: number; // Chi-Square statistic
  chiPValue?: number; // Chi-Square p-value
  jsd?: number; // Jensen-Shannon Divergence
  
  // Distributions
  baselineNumericStats?: NumericDistributionStats;
  currentNumericStats?: NumericDistributionStats;
  baselineCategoricalStats?: CategoricalDistributionStats;
  currentCategoricalStats?: CategoricalDistributionStats;
  
  // Visual dataset arrays
  histogram?: HistogramBin[];
  ecdf?: ECDFPoint[];
  categoryComparison?: CategoryComparison[];
}

export interface SchemaComparison {
  totalBaselineCols: number;
  totalCurrentCols: number;
  commonCols: string[];
  missingColsInCurrent: string[];
  newColsInCurrent: string[];
  typeMismatches: {
    feature: string;
    baselineType: string;
    currentType: string;
  }[];
  schemaStatus: 'MATCH' | 'MUTATED' | 'CRITICAL';
}

export interface DataHealthReport {
  healthScore: number; // 0 - 100
  baselineNullRate: number;
  currentNullRate: number;
  nullRateDelta: number;
  duplicateRowsBaseline: number;
  duplicateRowsCurrent: number;
  outliersBaseline: number;
  outliersCurrent: number;
  newCategoriesCount: number;
  droppedCategoriesCount: number;
  qualityIssuesCount: number;
}

export interface DriftAlert {
  id: string; // e.g. "ALERT #001"
  feature: string;
  metric: 'PSI' | 'KS' | 'CHI_SQUARE' | 'JSD' | 'NULL_SPIKE' | 'SCHEMA_CHANGE';
  threshold: number;
  observed: number;
  severity: DriftSeverity;
  action: string;
  timestamp: string;
}

export interface TimelinePoint {
  snapshotId: string;
  snapshotLabel: string; // e.g. "Day 01", "Day 07"
  timestamp: string;
  overallDriftScore: number;
  driftedFeaturesCount: number;
  highSeverityCount: number;
  topDriftedFeature: string;
}

export interface DriftConfig {
  psiMediumThreshold: number; // default 0.10
  psiHighThreshold: number;   // default 0.25
  ksPValueThreshold: number;  // default 0.05
  wassersteinThreshold: number; // default 0.15
  jsdThreshold: number;        // default 0.10
  nullRateDeltaThreshold: number; // default 0.05
}

export interface DriftAnalysisResult {
  id: string;
  createdAt: string;
  baselineDatasetName: string;
  currentDatasetName: string;
  baselineRowCount: number;
  currentRowCount: number;
  totalFeaturesCount: number;
  driftedFeaturesCount: number;
  overallDriftLevel: DriftSeverity;
  meanDriftScore: number;
  config: DriftConfig;
  featureResults: FeatureDriftResult[];
  schemaComparison: SchemaComparison;
  dataHealth: DataHealthReport;
  alerts: DriftAlert[];
  timeline: TimelinePoint[];
  aiAnalysisText: string;
  isAiGenerated?: boolean;
}

export interface DatasetPreset {
  id: string;
  title: string;
  category: string;
  description: string;
  baselineName: string;
  currentName: string;
  baselineData: Record<string, any>[];
  currentData: Record<string, any>[];
}
