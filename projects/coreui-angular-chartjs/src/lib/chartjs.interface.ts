import { ChartType } from 'chart.js/auto';
import { EventEmitter } from '@angular/core';
import { ChartConfiguration, DefaultDataPoint } from 'chart.js';

export declare type BooleanInput = string | boolean | null | undefined;

export interface IChartjs<TType extends ChartType = ChartType, TData = DefaultDataPoint<TType>, TLabel = unknown> {
  /**
   * Enables custom HTML tooltips instead of standard ones.
   * @default true
   */
  customTooltips?: boolean;

  /**
   * Data object passed to the Chart.js chart.
   */
  data?: ChartConfiguration<TType, TData, TLabel>['data'];

  /**
   * Height attribute of the rendered canvas.
   *
   * @default undefined
   */
  height?: number;

  /**
   * HTML id attribute of the rendered canvas.
   */
  id?: string;

  /**
   * Options object passed to the Chart.js chart.
   * {@link https://www.chartjs.org/docs/latest/general/options.html More Info}
   */
  options?: ChartConfiguration<TType, TData, TLabel>['options'];

  /**
   * Plugins array passed to the Chart.js chart.
   * {@link https://www.chartjs.org/docs/latest/developers/plugins.html More Info}
   */
  plugins?: ChartConfiguration<TType, TData, TLabel>['plugins'];

  /**
   * Tears down and redraws the chart on every update.
   * @default false
   */
  redraw?: boolean;

  /**
   * Chart.js chart type.
   * @returns {'line' | 'bar' | 'radar' | 'doughnut' | 'polarArea' | 'bubble' | 'pie' | 'scatter'}
   */
  type: ChartConfiguration<TType, TData, TLabel>['type'];

  /**
   * Width attribute of the rendered canvas.
   * @default 300
   */
  width?: number;

  /**
   * Puts the chart in the wrapper div.
   * @default true
   */
  wrapper?: boolean;

  /**
   * Proxy for Chart.js getDatasetAtEvent. Calls with dataset and triggering event.
   */
  getDatasetAtEvent: EventEmitter<any>;

  /**
   * Proxy for Chart.js getElementAtEvent. Calls with single element array and triggering event.
   */
  getElementAtEvent: EventEmitter<any>;

  /**
   * Proxy for Chart.js getElementsAtEvent. Calls with element array and triggering event.
   */
  getElementsAtEvent: EventEmitter<any>;

  /**
   * Emits the chart reference.
   */
  chartRef: EventEmitter<any>;
}
