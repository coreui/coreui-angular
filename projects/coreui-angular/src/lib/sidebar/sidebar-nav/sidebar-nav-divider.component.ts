import { Component, input } from '@angular/core';
import { INavData } from './sidebar-nav';

@Component({
  selector: 'c-sidebar-nav-divider',
  template: ``
})
export class SidebarNavDividerComponent {
  /**
   * Nav data item rendered as the divider.
   * @returns INavData
   */
  readonly item = input<INavData>();
}
