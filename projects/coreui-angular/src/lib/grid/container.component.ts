import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Breakpoints } from '../coreui.types';

@Component({
  selector: 'c-container, [cContainer]',
  template: '<ng-content />',
  styleUrls: ['./container.component.scss'],
  host: { '[class]': 'hostClasses()' }
})
export class ContainerComponent {
  /**
   * 100% wide until the breakpoint.
   * @returns Exclude<Breakpoints, 'xs'>
   * @values 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
   * @default ''
   */
  readonly breakpoint = input<Exclude<Breakpoints, 'xs'>>('');

  /**
   * 100% wide, spanning the entire viewport.
   * @returns boolean
   * @default false
   */
  readonly fluid = input(false, { transform: booleanAttribute });

  readonly hostClasses = computed(() => {
    const breakpoint = this.breakpoint();
    const fluid = this.fluid();
    return {
      container: !fluid && !breakpoint,
      'container-fluid': !!fluid,
      [`container-${breakpoint}`]: !!breakpoint
    } as Record<string, boolean>;
  });
}
