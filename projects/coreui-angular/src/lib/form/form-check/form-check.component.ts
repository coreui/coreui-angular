import { booleanAttribute, Component, computed, contentChild, input } from '@angular/core';
import { FormCheckLabelDirective } from './form-check-label.directive';

@Component({
  selector: 'c-form-check',
  template: '<ng-content />',
  exportAs: 'cFormCheck',
  host: { '[class]': 'hostClasses()' }
})
export class FormCheckComponent {
  /**
   * Checkboxes or radios on one horizontal row.
   * @default false
   */
  readonly inline = input(false, { transform: booleanAttribute });

  /**
   * Checkboxes or radios on the opposite side.
   * @default false
   * @since 4.4.7
   */
  readonly reverse = input(false, { transform: booleanAttribute });

  /**
   * Size of the component. Only with `[switch]="true"`.
   * @default undefined
   */
  readonly sizing = input<'' | 'lg' | 'xl'>();

  /**
   * Checkbox as a toggle switch.
   * @returns boolean
   * @default false
   */
  readonly switch = input(false, { transform: booleanAttribute });

  readonly formCheckLabel = contentChild(FormCheckLabelDirective);

  readonly hostClasses = computed(() => {
    const sizing = this.sizing();
    const isSwitch = this.switch();

    return {
      'form-check': !!this.formCheckLabel(),
      'form-switch': isSwitch,
      [`form-switch-${sizing}`]: isSwitch && !!sizing,
      'form-check-inline': this.inline(),
      'form-check-reverse': this.reverse()
    } as Record<string, boolean>;
  });
}
