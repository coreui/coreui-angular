import { booleanAttribute, Component, computed, input } from '@angular/core';

@Component({
  selector: 'c-navbar-nav',
  template: '<ng-content />',
  host: { '[class]': 'hostClasses()' }
})
export class NavbarNavComponent {
  /**
   * Vertical scrolling of the toggleable content in a collapsed navbar.
   * @returns boolean
   */
  readonly scroll = input(false, { transform: booleanAttribute });

  readonly hostClasses = computed(() => {
    return {
      'navbar-nav': true,
      'navbar-nav-scroll': this.scroll()
    } as Record<string, boolean>;
  });
}
