import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'c-input-group',
  template: '<ng-content />',
  host: { class: 'input-group', '[class]': 'hostClasses()' }
})
export class InputGroupComponent {
  /**
   * Size of the component.
   */
  readonly sizing = input<'' | 'sm' | 'lg'>();

  readonly hostClasses = computed(() => {
    const sizing = this.sizing();
    return {
      'input-group': true,
      [`input-group-${sizing}`]: !!sizing
    } as Record<string, boolean>;
  });
}
