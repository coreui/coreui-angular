import { Component, input, InputSignal } from '@angular/core';

@Component({
  selector: 'c-button-toolbar',
  template: '<ng-content />',
  host: { class: 'btn-toolbar', '[attr.role]': 'role()' }
})
export class ButtonToolbarComponent {
  /**
   * Role of the toolbar.
   * @returns string
   * @default 'toolbar'
   */
  readonly role = input('toolbar');
}
