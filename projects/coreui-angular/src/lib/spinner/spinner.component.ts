import { Component, computed, input } from '@angular/core';

import { Colors } from '../coreui.types';

@Component({
  selector: 'c-spinner',
  templateUrl: './spinner.component.html',
  host: {
    '[attr.role]': 'role()',
    '[class]': 'hostClasses()'
  }
})
export class SpinnerComponent {
  /**
   * Themed color of the component.
   * @returns Colors
   */
  readonly color = input<Colors>();

  /**
   * Label for accessibility.
   * @returns string
   * @default 'Loading...'
   */
  readonly label = input('Loading...');

  /**
   * Size of the component.
   * @returns 'sm'
   */
  readonly size = input<'sm'>();

  /**
   * Button variant: outlined or ghost.
   * @returns 'border' | 'grow'
   * @default 'border'
   */
  readonly variant = input<'border' | 'grow'>('border');
  /**
   * Role of the spinner.
   * @returns string
   * @default 'status'
   */
  readonly role = input('status');

  readonly hostClasses = computed(() => {
    const color = this.color();
    const size = this.size();
    const variant = this.variant();

    return {
      [`spinner-${variant}`]: true,
      [`text-${color}`]: !!color,
      [`spinner-${variant}-${size}`]: !!size
    } as Record<string, boolean>;
  });
}
