import { booleanAttribute, Component, input, TemplateRef } from '@angular/core';

import { TooltipComponentBase } from '../../tooltip/tooltip/tooltip-component-base';

@Component({
  selector: 'c-popover',
  templateUrl: './popover.component.html',
  host: {
    class: 'popover fade bs-popover-auto',
    '[class]': 'hostClasses()',
    '[attr.role]': 'role()',
    '[attr.id]': 'id()'
  }
})
export class PopoverComponent extends TooltipComponentBase {
  protected readonly prefix = 'popover';

  /**
   * Fades the popover in and out.
   * @returns boolean
   * @default true
   * @since 5.7.45
   */
  readonly animation = input(true, { transform: booleanAttribute });

  /**
   * Popover content.
   * @returns string | TemplateRef<any>
   */
  readonly content = input<string | TemplateRef<any>>('');

  /**
   * HTML `id` attribute.
   * @returns string
   */
  readonly id = input<string>();

  /**
   * Role of the popover.
   * @returns string
   * @default 'tooltip'
   */
  readonly role = input('tooltip');

  /**
   * Popover visibility.
   * @returns boolean
   */
  readonly visible = input(false, { transform: booleanAttribute });

  protected override createTextNode(content: string): Node {
    const body = this.renderer.createElement('div');
    this.renderer.addClass(body, 'popover-body');
    this.renderer.appendChild(body, this.renderer.createText(content));
    return body;
  }
}
