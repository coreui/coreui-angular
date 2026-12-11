import { Component, computed, input, InputSignal } from '@angular/core';

import { Positions } from '../../coreui.types';

type Container = boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'fluid';

@Component({
  selector: 'c-header, [c-header]',
  templateUrl: './header.component.html',
  exportAs: 'cHeader',
  host: { '[attr.role]': 'role()', '[class]': 'hostClasses()' }
})
export class HeaderComponent {
  /**
   * Optional container wrapping the children.
   * @returns Container
   */
  readonly container = input<Container>();
  /**
   * Non-static position of the header.
   * @returns Positions
   */
  readonly position = input<Positions>();
  /**
   * Role of the header.
   * @returns string
   * @default 'banner'
   */
  readonly role = input('banner');

  readonly hostClasses = computed(() => {
    return !!this.container() ? this.containerClasses() : this.headerClasses();
  });

  readonly headerClasses = computed(() => {
    const position = this.position();
    return {
      header: true,
      [`header-${position}`]: !!position
    } as Record<string, boolean>;
  });

  readonly containerClasses = computed(() => {
    const container = this.container();
    return {
      container: container === true,
      [`container-${container}`]: typeof container === 'string'
    } as Record<string, boolean>;
  });
}
