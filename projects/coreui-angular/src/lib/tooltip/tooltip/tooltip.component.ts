import { booleanAttribute, Component, input, TemplateRef } from '@angular/core';

import { TooltipComponentBase } from './tooltip-component-base';

@Component({
  selector: 'c-tooltip',
  templateUrl: './tooltip.component.html',
  host: {
    class: 'tooltip fade bs-tooltip-auto',
    '[class]': 'hostClasses()',
    '[attr.role]': 'role()',
    '[attr.id]': 'id()'
  }
})
export class TooltipComponent extends TooltipComponentBase {
  protected readonly prefix = 'tooltip';

  /**
   * Fades the tooltip in and out.
   * @returns boolean
   * @default true
   * @since 5.7.45
   */
  readonly animation = input(true, { transform: booleanAttribute });

  /**
   * Tooltip content.
   * @returns string | TemplateRef<any>
   */
  readonly content = input<string | TemplateRef<any>>('');

  /**
   * HTML `id` attribute.
   * @returns string
   */
  readonly id = input<string>();

  /**
   * Role of the tooltip.
   * @returns string
   * @default 'tooltip'
   */
  readonly role = input('tooltip');

  /**
   * Tooltip visibility.
   * @returns boolean
   */
  readonly visible = input(false, { transform: booleanAttribute });
}
