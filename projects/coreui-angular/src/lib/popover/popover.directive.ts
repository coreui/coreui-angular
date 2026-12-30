import { booleanAttribute, Directive, inject, input, model, TemplateRef } from '@angular/core';
import { Options } from '@popperjs/core';

import { Triggers } from '../coreui.types';
import { ListenersService, UIDService } from '../services';
import { ElementRefDirective } from '../shared';
import { delayAttribute, TooltipDelay, TooltipDirectiveBase } from '../tooltip/tooltip-directive-base';
import { PopoverComponent } from './popover/popover.component';

@Directive({
  selector: '[cPopover]',
  exportAs: 'cPopover',
  providers: [ListenersService]
})
export class PopoverDirective extends TooltipDirectiveBase {
  protected readonly component = PopoverComponent;
  protected readonly offset = 9;
  protected readonly tooltipId = inject(UIDService).getUID('popover');

  /**
   * Fades the popover in and out.
   * @returns boolean
   * @default true
   * @since 5.7.45
   */
  readonly animation = input(true, { alias: 'cPopoverAnimation', transform: booleanAttribute });

  /**
   * Popover content.
   * @returns string | TemplateRef<any> | undefined
   */
  readonly content = input<string | TemplateRef<any> | undefined>(undefined, { alias: 'cPopover' });

  /**
   * Delay in ms: `show` before the popover appears, `hide` after its trigger ends. A number sets both.
   * @returns number | { show?: number; hide?: number }
   * @default { show: 150, hide: 0 }
   * @since 5.7.45
   */
  readonly delay = input<number | { show?: number; hide?: number }, TooltipDelay | string | null | undefined>(
    {},
    { alias: 'cPopoverDelay', transform: delayAttribute }
  );

  /**
   * Placement of the popover. Popper.js modifiers may flip or alter it. `left` and `right` are mirrored right to left.
   * @returns 'top' | 'bottom' | 'left' | 'right'
   * @default 'top'
   */
  readonly placement = input<'top' | 'bottom' | 'left' | 'right'>('top', { alias: 'cPopoverPlacement' });

  /**
   * Popper options, taking precedence over `cPopoverPlacement`. A `placement` set here is not mirrored in RTL.
   * @returns Partial<Options>
   */
  readonly popperOptions = input<Partial<Options>>({}, { alias: 'cPopoverOptions' });

  /**
   * Reference element to position the popover on.
   * @returns ElementRefDirective | undefined
   * @default undefined
   * @since 5.7.27
   */
  readonly reference = input<ElementRefDirective | undefined>(undefined, { alias: 'cPopoverRef' });

  /**
   * Events that toggle the popover.
   * @returns Triggers | Triggers[]
   */
  readonly trigger = input<Triggers | Triggers[]>('hover', { alias: 'cPopoverTrigger' });

  /**
   * Popover visibility.
   * @returns boolean
   */
  readonly visible = model(false, { alias: 'cPopoverVisible' });
}
