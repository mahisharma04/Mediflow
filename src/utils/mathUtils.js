/**
 * Simple Linear Congruential Generator (LCG) for deterministic random numbers
 */
export const seededRandom = (seed) => {
  // Simple hash of string seed to number
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  }
  
  // LCG parameters
  let m = 2**31 - 1;
  let a = 48271;
  let c = 0;
  let state = h;

  return () => {
    state = (a * state + c) % m;
    return state / m;
  };
};

export const mean = (arr) => {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
};

export const stdDev = (arr) => {
  if (!arr.length) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length);
};

export const zScore = (value, arr) => {
  const m = mean(arr);
  const s = stdDev(arr);
  if (s === 0) return 0;
  return (value - m) / s;
};

export const linearRegression = (points) => {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    const { x, y } = points[i];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
};

export const movingAverage = (arr, window) => {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const start = Math.max(0, i - window + 1);
    const subset = arr.slice(start, i + 1);
    result.push(mean(subset));
  }
  return result;
};
