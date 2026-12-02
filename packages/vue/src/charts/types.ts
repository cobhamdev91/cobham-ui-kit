/**
 * Single category datum accepted by {@link PixelBarChart} and {@link PixelDonutChart}.
 */
export interface ChartDatum {
  /** Category display label. */
  label: string;
  /** Numeric magnitude (`>= 0`). */
  value: number;
  /** Optional explicit CSS color or variable override (`var(--cb-chart-1)` default rotation). */
  color?: string;
}

/**
 * Ordered coordinate point rendered by {@link PixelTrendChart}.
 */
export interface ChartSeriesPoint {
  /** X-axis bucket label. */
  label: string;
  /** Numeric reading along the Y axis. */
  value: number;
}

