import {
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  numberAttribute
} from '@angular/core';
import { Colors } from '../coreui.types';

@Directive({
  selector: '[cListGroupItem], c-list-group-item',
  exportAs: 'cListGroupItem',
  host: {
    '[class]': 'hostClasses()',
    '[aria-disabled]': 'ariaDisabled()',
    '[aria-current]': 'ariaCurrent()',
    '[attr.disabled]': 'attrDisabled()',
    '[attr.tabindex]': 'tabIndex()'
  }
})
export class ListGroupItemDirective {
  readonly hostElement = inject(ElementRef);

  /**
   * Active state of the component.
   * @returns boolean
   */
  readonly active = input(false, { transform: booleanAttribute });

  /**
   * Themed color of the component.
   * @returns Colors | undefined
   */
  readonly color = input<Colors | undefined>();

  /**
   * Disabled attribute of the host.
   * @returns boolean
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Tab order of the element.
   * @returns number | undefined
   */
  readonly tabindex = input(undefined, { transform: numberAttribute });

  readonly hostClasses = computed(() => {
    const host: HTMLElement = this.hostElement.nativeElement;
    const color = this.color();

    return {
      'list-group-item': true,
      'list-group-item-action': host.nodeName === 'A' || host.nodeName === 'BUTTON',
      active: this.active(),
      disabled: this._disabled(),
      [`list-group-item-${color}`]: !!color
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
    return this._disabled() ? '-1' : Number.isNaN(tabindex) ? null : (tabindex ?? null);
  });

  readonly ariaCurrent = computed(() => {
    return this.active() || null;
  });
}
