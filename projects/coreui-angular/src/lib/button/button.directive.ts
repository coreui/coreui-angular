import {
  booleanAttribute,
  computed,
  Directive,
  input,
  numberAttribute
} from '@angular/core';

import { ButtonType, Colors, Shapes } from '../coreui.types';

@Directive({
  selector: '[cButton]',
  exportAs: 'cButton',
  host: {
    class: 'btn',
    '[class]': 'hostClasses()',
    '[aria-disabled]': 'ariaDisabled()',
    '[aria-pressed]': 'isActive()',
    '[attr.disabled]': 'attrDisabled()',
    '[attr.tabindex]': 'tabIndex()',
    '[attr.type]': 'type()'
  }
})
export class ButtonDirective {
  /**
   * Active state of the component.
   * @returns boolean
   */
  readonly active = input(false, { transform: booleanAttribute });

  /**
   * Themed color of the component.
   * @returns Colors
   */
  readonly color = input<Colors>('primary');

  /**
   * Disables the component.
   * @returns boolean
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Shape of the component.
   * @returns Shapes
   */
  readonly shape = input<Shapes>();

  /**
   * Size of the component.
   * @returns '' | 'sm' | 'lg'
   */
  readonly size = input<'' | 'sm' | 'lg'>('');

  /**
   * Tab order of the element.
   */
  readonly tabindex = input(undefined, { transform: numberAttribute });

  /**
   * Type of the button. Always set it on a `<button>` element. Browsers may use different default types.
   * @returns ButtonType
   * @default 'button'
   */
  readonly type = input<ButtonType>('button');

  /**
   * Button variant.
   * @returns 'ghost' | 'outline' | undefined
   */
  readonly variant = input<'ghost' | 'outline' | undefined>();

  readonly hostClasses = computed(() => {
    const color = this.color();
    const variant = this.variant();
    const size = this.size();
    const shape = this.shape();

    return {
      btn: true,
      [`btn-${color}`]: !!color && !variant,
      [`btn-${variant}`]: !!variant && !color,
      [`btn-${variant}-${color}`]: !!variant && !!color,
      [`btn-${size}`]: !!size,
      [`${shape}`]: !!shape,
      active: this.active(),
      disabled: this._disabled()
    } as Record<string, boolean>;
  });

  readonly _disabled = computed(() => this.disabled());

  readonly ariaDisabled = computed(() => {
    return this._disabled() ? true : null;
  });

  readonly attrDisabled = computed(() => {
    return this._disabled() ? '' : null;
  });

  readonly tabIndex = computed(() => {
    const tabindex = this.tabindex();
    return this._disabled() ? -1 : Number.isNaN(tabindex) ? null : (tabindex ?? null);
  });

  readonly isActive = computed(() => {
    return <boolean>this.active() || null;
  });
}
