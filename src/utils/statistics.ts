import { 
  FeatureType, 
  NumericDistributionStats, 
  CategoricalDistributionStats, 
  HistogramBin, 
  ECDFPoint,
  CategoryComparison
} from '../types/drift';

/**
 * High-Precision Statistical & Drift Analysis Engine
 */

export function isNumeric(val: any): boolean {
  if (val === null || val === undefined || val === '') return false;
  const num = Number(val);
  return !isNaN(num) && isFinite(num);
}

export function inferFeatureType(values: any[]): FeatureType {
  const nonNulls = values.filter(v => v !== null && v !== undefined && v !== '');
  if (nonNulls.length === 0) return 'categorical';

  let numericCount = 0;
  for (const v of nonNulls) {
    if (isNumeric(v)) numericCount++;
  }

  // If >90% are numbers, treat as numeric unless distinct count is very small and boolean-like
  if (numericCount / nonNulls.length >= 0.90) {
    const uniqueVals = new Set(nonNulls.map(Number));
    if (uniqueVals.size <= 2 && (uniqueVals.has(0) || uniqueVals.has(1))) {
      return 'categorical'; // Binary flags
    }
    return 'numeric';
  }

  return 'categorical';
}

export function computeQuantile(sortedArr: number[], q: number): number {
  if (sortedArr.length === 0) return 0;
  if (sortedArr.length === 1) return sortedArr[0];
  const pos = (sortedArr.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sortedArr[base + 1] !== undefined) {
    return sortedArr[base] + rest * (sortedArr[base + 1] - sortedArr[base]);
  } else {
    return sortedArr[base];
  }
}

export function computeNumericStats(values: any[]): NumericDistributionStats {
  const totalCount = values.length;
  const validNums: number[] = [];
  let nullCount = 0;

  for (const v of values) {
    if (v === null || v === undefined || v === '' || isNaN(Number(v))) {
      nullCount++;
    } else {
      validNums.push(Number(v));
    }
  }

  const nullRate = totalCount > 0 ? nullCount / totalCount : 0;
  if (validNums.length === 0) {
    return {
      count: totalCount,
      nullCount,
      nullRate,
      mean: 0,
      std: 0,
      min: 0,
      p25: 0,
      median: 0,
      p75: 0,
      max: 0,
      iqr: 0,
      skewness: 0,
      outlierCount: 0
    };
  }

  validNums.sort((a, b) => a - b);
  const n = validNums.length;
  const min = validNums[0];
  const max = validNums[n - 1];
  
  const sum = validNums.reduce((acc, curr) => acc + curr, 0);
  const mean = sum / n;

  const variance = validNums.reduce((acc, curr) => acc + Math.pow(curr - mean, 2), 0) / (n > 1 ? n - 1 : 1);
  const std = Math.sqrt(variance);

  const p25 = computeQuantile(validNums, 0.25);
  const median = computeQuantile(validNums, 0.50);
  const p75 = computeQuantile(validNums, 0.75);
  const iqr = p75 - p25;

  // Skewness approximation (Pearson's second skewness coefficient or sample moment)
  let skewness = 0;
  if (std > 0) {
    skewness = (3 * (mean - median)) / std;
  }

  // Outliers by Tukey's fences
  const lowerFence = p25 - 1.5 * iqr;
  const upperFence = p75 + 1.5 * iqr;
  let outlierCount = 0;
  for (const val of validNums) {
    if (val < lowerFence || val > upperFence) {
      outlierCount++;
    }
  }

  return {
    count: totalCount,
    nullCount,
    nullRate,
    mean: Number(mean.toFixed(4)),
    std: Number(std.toFixed(4)),
    min: Number(min.toFixed(4)),
    p25: Number(p25.toFixed(4)),
    median: Number(median.toFixed(4)),
    p75: Number(p75.toFixed(4)),
    max: Number(max.toFixed(4)),
    iqr: Number(iqr.toFixed(4)),
    skewness: Number(skewness.toFixed(4)),
    outlierCount
  };
}

export function computeCategoricalStats(values: any[]): CategoricalDistributionStats {
  const totalCount = values.length;
  let nullCount = 0;
  const freqMap = new Map<string, number>();

  for (const v of values) {
    if (v === null || v === undefined || v === '') {
      nullCount++;
    } else {
      const str = String(v).trim();
      freqMap.set(str, (freqMap.get(str) || 0) + 1);
    }
  }

  const validCount = totalCount - nullCount;
  const topCategories: { name: string; count: number; share: number }[] = [];

  for (const [name, count] of freqMap.entries()) {
    topCategories.push({
      name,
      count,
      share: validCount > 0 ? Number((count / validCount).toFixed(4)) : 0
    });
  }

  topCategories.sort((a, b) => b.count - a.count);

  return {
    count: totalCount,
    nullCount,
    nullRate: totalCount > 0 ? Number((nullCount / totalCount).toFixed(4)) : 0,
    uniqueCount: freqMap.size,
    topCategories
  };
}

/**
 * Kolmogorov-Smirnov 2-Sample Test
 * Calculates statistic D and asymptotic p-value
 */
export function computeKolmogorovSmirnov(
  sampleA: number[],
  sampleB: number[]
): { stat: number; pValue: number } {
  if (sampleA.length === 0 || sampleB.length === 0) {
    return { stat: 0, pValue: 1 };
  }

  const sortedA = [...sampleA].sort((a, b) => a - b);
  const sortedB = [...sampleB].sort((a, b) => a - b);
  const nA = sortedA.length;
  const nB = sortedB.length;

  let i = 0;
  let j = 0;
  let maxD = 0;

  while (i < nA && j < nB) {
    const valA = sortedA[i];
    const valB = sortedB[j];

    let currentVal: number;
    if (valA <= valB) {
      currentVal = valA;
      while (i < nA && sortedA[i] <= currentVal) i++;
    } else {
      currentVal = valB;
      while (j < nB && sortedB[j] <= currentVal) j++;
    }

    const cdfA = i / nA;
    const cdfB = j / nB;
    const diff = Math.abs(cdfA - cdfB);
    if (diff > maxD) maxD = diff;
  }

  // Calculate asymptotic p-value
  const ne = Math.sqrt((nA * nB) / (nA + nB));
  const lambda = (ne + 0.12 + 0.11 / ne) * maxD;

  let pValue = 0;
  if (lambda > 0) {
    let sum = 0;
    for (let k = 1; k <= 100; k++) {
      const term = 2 * Math.pow(-1, k - 1) * Math.exp(-2 * k * k * lambda * lambda);
      sum += term;
      if (Math.abs(term) < 1e-7) break;
    }
    pValue = Math.min(1, Math.max(0, sum));
  } else {
    pValue = 1;
  }

  return {
    stat: Number(maxD.toFixed(4)),
    pValue: Number(pValue.toFixed(6))
  };
}

/**
 * 1-Wasserstein Distance (Earth Mover's Distance)
 */
export function computeWassersteinDistance(
  sampleA: number[],
  sampleB: number[]
): number {
  if (sampleA.length === 0 || sampleB.length === 0) return 0;
  
  const sortedA = [...sampleA].sort((a, b) => a - b);
  const sortedB = [...sampleB].sort((a, b) => a - b);
  
  const allPoints = Array.from(new Set([...sortedA, ...sortedB])).sort((a, b) => a - b);
  if (allPoints.length <= 1) return 0;

  let distance = 0;
  let idxA = 0;
  let idxB = 0;
  const nA = sortedA.length;
  const nB = sortedB.length;

  for (let k = 0; k < allPoints.length - 1; k++) {
    const xCurr = allPoints[k];
    const xNext = allPoints[k + 1];
    const width = xNext - xCurr;

    while (idxA < nA && sortedA[idxA] <= xCurr) idxA++;
    while (idxB < nB && sortedB[idxB] <= xCurr) idxB++;

    const cdfA = idxA / nA;
    const cdfB = idxB / nB;

    distance += Math.abs(cdfA - cdfB) * width;
  }

  // Normalize by the scale of the data range
  const globalMin = allPoints[0];
  const globalMax = allPoints[allPoints.length - 1];
  const range = globalMax - globalMin;

  if (range > 0) {
    const normalizedDistance = distance / range;
    return Number(normalizedDistance.toFixed(4));
  }

  return Number(distance.toFixed(4));
}

/**
 * Population Stability Index (PSI) for Numeric Features
 */
export function computeNumericPSI(
  baselineVals: number[],
  currentVals: number[],
  numBins: number = 10
): { psi: number; bins: HistogramBin[] } {
  if (baselineVals.length === 0 || currentVals.length === 0) {
    return { psi: 0, bins: [] };
  }

  const sortedBaseline = [...baselineVals].sort((a, b) => a - b);
  const minVal = sortedBaseline[0];
  const maxVal = sortedBaseline[sortedBaseline.length - 1];

  // Define bin edges using baseline quantiles or uniform spacing
  const binEdges: number[] = [minVal];
  for (let b = 1; b < numBins; b++) {
    const qVal = computeQuantile(sortedBaseline, b / numBins);
    if (!binEdges.includes(qVal)) {
      binEdges.push(qVal);
    }
  }
  binEdges.push(maxVal + 1e-9);

  // Frequency counts
  const nBins = binEdges.length - 1;
  const bCounts = new Array(nBins).fill(0);
  const cCounts = new Array(nBins).fill(0);

  for (const v of baselineVals) {
    let placed = false;
    for (let i = 0; i < nBins; i++) {
      if (v >= binEdges[i] && (i === nBins - 1 ? v <= binEdges[i + 1] : v < binEdges[i + 1])) {
        bCounts[i]++;
        placed = true;
        break;
      }
    }
    if (!placed && v < binEdges[0]) bCounts[0]++;
    if (!placed && v >= binEdges[nBins]) bCounts[nBins - 1]++;
  }

  for (const v of currentVals) {
    let placed = false;
    for (let i = 0; i < nBins; i++) {
      if (v >= binEdges[i] && (i === nBins - 1 ? v <= binEdges[i + 1] : v < binEdges[i + 1])) {
        cCounts[i]++;
        placed = true;
        break;
      }
    }
    if (!placed && v < binEdges[0]) cCounts[0]++;
    if (!placed && v >= binEdges[nBins]) cCounts[nBins - 1]++;
  }

  const totalB = baselineVals.length;
  const totalC = currentVals.length;
  const epsilon = 0.0001; // Floor for zero frequency

  let psi = 0;
  const bins: HistogramBin[] = [];

  for (let i = 0; i < nBins; i++) {
    const bShare = totalB > 0 ? bCounts[i] / totalB : 0;
    const cShare = totalC > 0 ? cCounts[i] / totalC : 0;

    const bShareAdj = Math.max(bShare, epsilon);
    const cShareAdj = Math.max(cShare, epsilon);

    const binPsi = (cShareAdj - bShareAdj) * Math.log(cShareAdj / bShareAdj);
    psi += binPsi;

    const start = binEdges[i];
    const end = binEdges[i + 1];
    const label = `${start.toFixed(1)} - ${end.toFixed(1)}`;

    bins.push({
      binIndex: i,
      binStart: Number(start.toFixed(2)),
      binEnd: Number(end.toFixed(2)),
      label,
      baselineCount: bCounts[i],
      baselineShare: Number(bShare.toFixed(4)),
      currentCount: cCounts[i],
      currentShare: Number(cShare.toFixed(4)),
      delta: Number((cShare - bShare).toFixed(4))
    });
  }

  return {
    psi: Number(Math.max(0, psi).toFixed(4)),
    bins
  };
}

/**
 * Categorical PSI and Jensen-Shannon Divergence & Chi-Square
 */
export function computeCategoricalDrift(
  baselineVals: any[],
  currentVals: any[]
): {
  psi: number;
  jsd: number;
  chiSquare: number;
  chiPValue: number;
  comparison: CategoryComparison[];
} {
  const bStats = computeCategoricalStats(baselineVals);
  const cStats = computeCategoricalStats(currentVals);

  const bMap = new Map<string, number>();
  for (const cat of bStats.topCategories) {
    bMap.set(cat.name, cat.share);
  }

  const cMap = new Map<string, number>();
  for (const cat of cStats.topCategories) {
    cMap.set(cat.name, cat.share);
  }

  const allCategories = Array.from(new Set([...bMap.keys(), ...cMap.keys()]));
  const epsilon = 0.0001;

  let psi = 0;
  let kl_PM = 0;
  let kl_QM = 0;
  let chiSquare = 0;

  const comparison: CategoryComparison[] = [];
  const totalB = baselineVals.filter(v => v !== null && v !== undefined && v !== '').length;
  const totalC = currentVals.filter(v => v !== null && v !== undefined && v !== '').length;

  for (const cat of allCategories) {
    const bShare = bMap.get(cat) || 0;
    const cShare = cMap.get(cat) || 0;
    const delta = cShare - bShare;

    let status: CategoryComparison['status'] = 'STABLE';
    if (bShare === 0 && cShare > 0) status = 'NEW';
    else if (bShare > 0 && cShare === 0) status = 'DROPPED';
    else if (delta > 0.05) status = 'INCREASED';
    else if (delta < -0.05) status = 'DECREASED';

    comparison.push({
      category: cat,
      baselineShare: Number(bShare.toFixed(4)),
      currentShare: Number(cShare.toFixed(4)),
      delta: Number(delta.toFixed(4)),
      status
    });

    // PSI calculation
    const bAdj = Math.max(bShare, epsilon);
    const cAdj = Math.max(cShare, epsilon);
    psi += (cAdj - bAdj) * Math.log(cAdj / bAdj);

    // Jensen-Shannon Divergence
    const m = 0.5 * (bAdj + cAdj);
    if (bShare > 0) kl_PM += bShare * Math.log2(bShare / m);
    if (cShare > 0) kl_QM += cShare * Math.log2(cShare / m);

    // Chi-Square Observed vs Expected (using baseline proportion as expected)
    const observedCount = (cMap.get(cat) || 0) * totalC;
    const expectedCount = Math.max(bShare * totalC, 1e-4);
    chiSquare += Math.pow(observedCount - expectedCount, 2) / expectedCount;
  }

  comparison.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  const jsd = Math.sqrt(Math.max(0, 0.5 * (kl_PM + kl_QM)));

  // Degrees of freedom for Chi-Square: k - 1
  const df = Math.max(1, allCategories.length - 1);
  const chiPValue = computeChiSquarePValue(chiSquare, df);

  return {
    psi: Number(Math.max(0, psi).toFixed(4)),
    jsd: Number(jsd.toFixed(4)),
    chiSquare: Number(chiSquare.toFixed(4)),
    chiPValue: Number(chiPValue.toFixed(6)),
    comparison
  };
}

/**
 * Incomplete Gamma function for Chi-Square p-value
 */
function gammp(a: number, x: number): number {
  if (x <= 0) return 0;
  if (x < a + 1) {
    // Series representation
    let ap = a;
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n <= 100; n++) {
      ap++;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-7) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - logGamma(a));
  } else {
    // Continued fraction representation
    let b = x + 1 - a;
    let c = 1 / 1e-30;
    let d = 1 / b;
    let h = d;
    for (let i = 1; i <= 100; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b;
      if (Math.abs(d) < 1e-30) d = 1e-30;
      c = b + an / c;
      if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-7) break;
    }
    return 1 - Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
  }
}

function logGamma(z: number): number {
  const c = [
    57.1562356658629235,
    -59.5979603554754912,
    14.1360979747417471,
    -0.491913816097620199,
    0.339946499848118887e-4,
    0.465236289270485756e-4,
    -0.983744753048795646e-4,
    0.158088703224379414e-3,
    -0.210264441724104883e-3,
    0.217439618115212643e-3,
    -0.16431810653676389e-3,
    0.844182239838527433e-4,
    -0.261908384015814087e-4,
    0.368991826595316234e-5
  ];
  let sum = 0.99999999999999709182;
  for (let i = 0; i < c.length; i++) {
    sum += c[i] / (z + i + 1);
  }
  const t = z + 5.2421875;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(sum);
}

function computeChiSquarePValue(chiSq: number, df: number): number {
  if (chiSq <= 0 || df <= 0) return 1;
  const k = df / 2;
  const x = chiSq / 2;
  const p = 1 - gammp(k, x);
  return Math.min(1, Math.max(0, p));
}

/**
 * Generate ECDF Curves for UI Overlay
 */
export function computeECDF(sampleA: number[], sampleB: number[], pointsCount: number = 30): ECDFPoint[] {
  if (sampleA.length === 0 || sampleB.length === 0) return [];

  const sortedA = [...sampleA].sort((a, b) => a - b);
  const sortedB = [...sampleB].sort((a, b) => a - b);
  const minVal = Math.min(sortedA[0], sortedB[0]);
  const maxVal = Math.max(sortedA[sortedA.length - 1], sortedB[sortedB.length - 1]);

  if (minVal === maxVal) {
    return [{ x: minVal, baselineP: 1, currentP: 1, distance: 0 }];
  }

  const step = (maxVal - minVal) / (pointsCount - 1);
  const ecdf: ECDFPoint[] = [];

  for (let i = 0; i < pointsCount; i++) {
    const x = minVal + i * step;
    
    // Find index of first element > x
    let countA = 0;
    while (countA < sortedA.length && sortedA[countA] <= x) countA++;
    const baselineP = countA / sortedA.length;

    let countB = 0;
    while (countB < sortedB.length && sortedB[countB] <= x) countB++;
    const currentP = countB / sortedB.length;

    ecdf.push({
      x: Number(x.toFixed(2)),
      baselineP: Number(baselineP.toFixed(4)),
      currentP: Number(currentP.toFixed(4)),
      distance: Number(Math.abs(currentP - baselineP).toFixed(4))
    });
  }

  return ecdf;
}
