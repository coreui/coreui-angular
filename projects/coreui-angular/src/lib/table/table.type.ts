import { Breakpoints, Colors } from '../coreui.types';

export interface ITable {
  /**
   * Vertical alignment.
   * @returns string
   * @values 'bottom' | 'middle' | 'top'
   */
  align?: 'bottom' | 'middle' | 'top';
  /**
   * Themed border color of the component.
   * @returns Colors
   */
  borderColor?: Colors;
  /**
   * Adds borders on all sides of the table and cells.
   * @returns boolean
   */
  bordered?: boolean | string;
  /**
   * Removes borders on all sides of the table and cells.
   * @returns boolean
   */
  borderless?: boolean | string;
  /**
   * Puts the `<caption>` on top of the table.
   * @values 'top'
   */
  caption?: 'top';
  /**
   * Themed color of the component.
   * @returns Colors
   */
  color?: Colors;
  /**
   * Hover state on rows of the table body.
   * @returns boolean
   */
  hover?: boolean | string;
  /**
   * Responsive table: on all viewports (`true`) or up to a maximum breakpoint.
   * @returns boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
   */
  responsive?: boolean | Omit<Breakpoints, 'xs'>;
  /**
   * Compact table: cell `padding` cut in half.
   * @returns boolean
   */
  small?: boolean | string;
  /**
   * Zebra-striping on rows of the table body.
   * @returns boolean
   */
  striped?: boolean | string;
  /**
   * Zebra-striping on columns.
   * @returns boolean
   * @since 5.7.45
   */
  stripedColumns?: boolean | string;

  attributes?: Partial<HTMLTableElement>;
}

export interface ITableElementProps {
  /**
   * Vertical alignment.
   @returns 'bottom' | 'middle' | 'top'
   */
  align?: ('bottom' | 'middle' | 'top');
  /**
   * Themed color of the component.
   * @returns Colors
   */
  color?: Colors;

  /** @deprecated */
  _attributes?: Partial<HTMLTableElement>;
}

export interface ITableRowCellProps extends ITableElementProps {
  /**
   * Highlights the row or cell.
   @returns boolean
   */
  active?: boolean;

  /** @deprecated */
  _attributes?: Partial<HTMLTableCellElement> | Partial<HTMLTableRowElement>;
}
