import { booleanAttribute, Directive, inject, input, model, TemplateRef } from '@angular/core';
import { Options } from '@popperjs/core';

import { Triggers } from '../coreui.types';
import { ListenersService, UIDService } from '../services';
import { ElementRefDirective } from '../shared';
import { TooltipComponent } from './tooltip/tooltip.component';
import { delayAttribute, TooltipDelay, TooltipDirectiveBase } from './tooltip-directive-base';

@Directive({
  selector: '[cTooltip]',
  exportAs: 'cTooltip',
  providers: [ListenersService]
})
export class TooltipDirective extends TooltipDirectiveBase {
  protected readonly component = TooltipComponent;
  protected readonly offset = 5;
  protected readonly tooltipId = inject(UIDService).getUID('tooltip');

  /**
   * Fades the tooltip in and out.
   * @returns boolean
   * @default true
   * @since 5.7.45
   */
  readonly animation = input(true, { alias: 'cTooltipAnimation', transform: booleanAttribute });

  /**
   * Tooltip content.
   * @returns string | TemplateRef<any> | undefined
   */
  readonly content = input<string | TemplateRef<any> | undefined>(undefined, { alias: 'cTooltip' });

  /**
   * Delay in ms: `show` before the tooltip appears, `hide` after its trigger ends. A number sets both.
   * @returns number | { show?: number; hide?: number }
   * @default { show: 150, hide: 0 }
   * @since 5.7.45
   */
  readonly delay = input<number | { show?: number; hide?: number }, TooltipDelay | string | null | undefined>(
    {},
    { alias: 'cTooltipDelay', transform: delayAttribute }
  );

  /**
   * Placement of the tooltip. Popper.js modifiers may flip or alter it. `left` and `right` are mirrored right to left.
   * @returns 'top' | 'bottom' | 'left' | 'right'
   * @default 'top'
   */
  readonly placement = input<'top' | 'bottom' | 'left' | 'right'>('top', { alias: 'cTooltipPlacement' });

  /**
   * Popper options, taking precedence over `cTooltipPlacement`. A `placement` set here is not mirrored in RTL.
   * @returns Partial<Options>
   */
  readonly popperOptions = input<Partial<Options>>({}, { alias: 'cTooltipOptions' });

  /**
   * Reference element to position the tooltip on.
   * @returns ElementRefDirective | undefined
   * @default undefined
   * @since 5.1.0
   */
  readonly reference = input<ElementRefDirective | undefined>(undefined, { alias: 'cTooltipRef' });

  /**
   * Events that toggle the tooltip.
   * @returns Triggers | Triggers[]
   */
  readonly trigger = input<Triggers | Triggers[]>('hover', { alias: 'cTooltipTrigger' });

  /**
   * Tooltip visibility.
   * @returns boolean
   */
  readonly visible = model(false, { alias: 'cTooltipVisible' });
}
