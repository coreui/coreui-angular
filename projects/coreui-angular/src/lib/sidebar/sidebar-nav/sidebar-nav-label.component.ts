import { Component, computed, inject, input } from '@angular/core';

import { HtmlAttributesDirective } from '../../shared';
import { SidebarNavHelper } from './sidebar-nav.service';
import { SidebarNavBadgePipe } from './sidebar-nav-badge.pipe';
import { INavData } from './sidebar-nav';
import { classMap } from './sidebar-nav.utils';

@Component({
  selector: 'c-sidebar-nav-label',
  templateUrl: './sidebar-nav-label.component.html',
  imports: [HtmlAttributesDirective, SidebarNavBadgePipe]
})
export class SidebarNavLabelComponent {
  readonly helper = inject(SidebarNavHelper);

  /**
   * Nav data item rendered as the label.
   * @returns INavData
   * @default {}
   */
  readonly item = input<INavData>({});

  readonly labelIconClass = computed(() => {
    const item = this.item();
    return {
      ...this.helper.getIconClass(item),
      [`text-${item.label?.variant}`]: !!item.label?.variant,
      ...classMap(item.label?.class)
    };
  });
}
