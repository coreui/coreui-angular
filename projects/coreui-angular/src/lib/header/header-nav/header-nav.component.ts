import { Component, input } from '@angular/core';

@Component({
  selector: 'c-header-nav',
  template: '<ng-content />',
  styleUrls: ['./header-nav.component.scss'],
  exportAs: 'cHeaderNav',
  host: {
    '[attr.role]': 'role()',
    class: 'header-nav'
  }
})
export class HeaderNavComponent {
  /**
   * Role of the nav.
   * @returns string
   * @default 'navigation'
   */
  readonly role = input('navigation');
}
