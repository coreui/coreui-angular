import { booleanAttribute, computed, Directive, input, InputSignalWithTransform } from '@angular/core';
import { Sizes } from '../coreui.types';

@Directive({
  selector: '[cListGroup]',
  host: {
    class: 'list-group',
    '[class]': 'hostClasses()'
  }
})
export class ListGroupDirective {
  /**
   * Items edge-to-edge in a parent (e.g., `<CCard>`): removes some borders and rounded corners.
   * @returns boolean
   */
  readonly flush: InputSignalWithTransform<boolean, unknown> = input(false, { transform: booleanAttribute });

  /**
   * Horizontal layout.
   */
  readonly horizontal = input<boolean | Sizes>();

  readonly hostClasses = computed(() => {
    const horizontal = this.horizontal();
    return {
      'list-group': true,
      'list-group-horizontal': horizontal === true || horizontal === '',
      [`list-group-horizontal-${horizontal}`]: !!horizontal && typeof horizontal !== 'boolean',
      'list-group-flush': this.flush()
    } as Record<string, boolean>;
  });
}
