export type SummaryControl = { min: number; max: number; step: number; initial: number };
export type SummaryState = { value: number; operation: 'replace' | 'append'; ddof: 0 | 1 };
export type SummaryAction =
  | { type: 'value'; value: number }
  | { type: 'operation'; operation: SummaryState['operation'] }
  | { type: 'ddof'; ddof: SummaryState['ddof'] }
  | { type: 'reset' };

export function initialSummary(control: SummaryControl): SummaryState {
  return { value: control.initial, operation: 'replace', ddof: 1 };
}

export function reduceSummary(state: SummaryState, action: SummaryAction, control: SummaryControl): SummaryState {
  switch (action.type) {
    case 'value': {
      const { value } = action;
      const steps = (value - control.min) / control.step;
      if (!Number.isFinite(value) || value < control.min || value > control.max ||
          Math.abs(steps - Math.round(steps)) > 1e-8) return state;
      return { ...state, value };
    }
    case 'operation': return { ...state, operation: action.operation };
    case 'ddof': return { ...state, ddof: action.ddof };
    case 'reset': return initialSummary(control);
  }
}

export function applySummary(values: readonly number[], state: SummaryState): number[] {
  return [...(state.operation === 'replace' ? values.slice(0, -1) : values), state.value];
}

function quantile(sorted: readonly number[], p: number): number {
  const position = (sorted.length - 1) * p;
  const lower = Math.floor(position);
  return sorted[lower] + (sorted[Math.ceil(position)] - sorted[lower]) * (position - lower);
}

export function frequencies<T extends string | number>(values: readonly T[]) {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].map(([value, count]) => ({ value, count }));
}

export function ordinalMiddle(values: readonly string[], levels: readonly string[]): string[] {
  const sorted = [...values].sort((a, b) => levels.indexOf(a) - levels.indexOf(b));
  return sorted.length ? [...new Set([sorted[Math.floor((sorted.length - 1) / 2)], sorted[Math.floor(sorted.length / 2)]])] : [];
}

export function summaryStatistics(values: readonly number[], ddof: 0 | 1) {
  const n = values.length;
  if (!n || values.some(value => !Number.isFinite(value))) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mean = sorted.reduce((sum, value) => sum + value, 0) / n;
  const offsets = sorted.map(value => value - mean);
  const m2 = offsets.reduce((sum, value) => sum + value ** 2, 0) / n;
  const variance = n > ddof ? m2 * n / (n - ddof) : null;
  const m3 = offsets.reduce((sum, value) => sum + value ** 3, 0) / n;
  const m4 = offsets.reduce((sum, value) => sum + value ** 4, 0) / n;
  const skew = n >= 3 && m2 > 0 ? Math.sqrt(n * (n - 1)) / (n - 2) * (m3 / m2 ** 1.5) : null;
  const kurtosis = n >= 4 && m2 > 0
    ? (n - 1) / ((n - 2) * (n - 3)) * ((n + 1) * (m4 / m2 ** 2 - 3) + 6)
    : null;
  const counts = frequencies(sorted);
  const highest = Math.max(...counts.map(item => item.count));
  const modes = highest > 1 ? counts.filter(item => item.count === highest).map(item => item.value) : [];
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);

  return {
    n, mean, median: quantile(sorted, 0.5), modes, min: sorted[0], max: sorted[n - 1],
    range: sorted[n - 1] - sorted[0], q1, q3, iqr: q3 - q1, variance,
    sd: variance === null ? null : Math.sqrt(variance), skew, kurtosis,
  };
}
