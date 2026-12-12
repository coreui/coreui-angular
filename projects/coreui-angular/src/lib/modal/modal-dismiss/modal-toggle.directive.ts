import { Directive, ElementRef, inject, input } from '@angular/core';

import { isReplayedEvent } from '../../shared/event.utils';
import { ModalService } from '../modal.service';

@Directive({
  selector: '[cModalToggle]',
  host: {
    '(click)': 'dismiss($event)'
  }
})
export class ModalToggleDirective {
  readonly #elementRef = inject(ElementRef<HTMLElement>);
  readonly #modalService = inject(ModalService);

  /**
   * HTML id of the modal to toggle. Without it, closes the open modals.
   * @default undefined
   */
  readonly toggle = input<string>(undefined, { alias: 'cModalToggle' });

  dismiss($event: Event): void {
    if (isReplayedEvent($event)) {
      return;
    }
    $event.preventDefault();
    this.#modalService.toggle({ show: 'toggle', id: this.toggle(), trigger: this.#elementRef.nativeElement });
  }
}
