import { Directive, ElementRef, inject, input } from '@angular/core';

import { isReplayedEvent } from '../../shared/event.utils';
import { SidebarService } from '../sidebar.service';

/**
 * Toggles or folds the sidebar on a click on the host.
 */
@Directive({
  selector: '[cSidebarToggle]',
  exportAs: 'cSidebarToggle',
  host: {
    '(click)': 'toggleOpen($event)'
  }
})
export class SidebarToggleDirective {
  readonly #elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #sidebarService = inject(SidebarService);

  /**
   * Id of the sidebar to toggle.
   * @returns string
   */
  readonly id = input<string>(undefined, { alias: 'cSidebarToggle' });
  /**
   * Sidebar property to toggle.
   *
   * @returns 'visible' | 'unfoldable'
   * @default 'visible'
   */
  readonly toggle = input<'visible' | 'unfoldable'>('visible');

  toggleOpen($event: any): void {
    if (isReplayedEvent($event)) {
      return;
    }
    $event.preventDefault();
    this.#sidebarService.toggle({ toggle: this.toggle(), id: this.id(), trigger: this.#elementRef.nativeElement });
  }
}
