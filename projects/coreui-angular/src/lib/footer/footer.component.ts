import { Component, computed, input, InputSignal } from '@angular/core';

import { Positions } from '../coreui.types';

@Component({
  selector: 'c-footer, [cFooter]',
  template: '<ng-content />',
  host: {
    class: 'footer',
    '[class]': 'hostClasses()',
    '[attr.role]': 'role()'
  }
})
export class FooterComponent {
  /**
   * Non-static position of the footer.
   * @returns Positions | undefined
   */
  readonly position = input<Positions | undefined>();

  /**
   * Role of the footer.
   * @returns string
   * @default 'contentinfo'
   */
  readonly role = input<string>('contentinfo');

  readonly hostClasses = computed(() => {
    const position = this.position();
    return {
      footer: true,
      [`footer-${position}`]: !!position
    } as Record<string, boolean>;
  });
}
