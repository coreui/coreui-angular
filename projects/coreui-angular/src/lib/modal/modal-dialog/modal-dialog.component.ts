import { booleanAttribute, Component, computed, input } from '@angular/core';

@Component({
  selector: 'c-modal-dialog',
  template: '<ng-content />',
  styleUrls: ['./modal-dialog.component.scss'],
  host: { class: 'modal-dialog', '[class]': 'hostClasses()' }
})
export class ModalDialogComponent {
  /**
   * Alignment of the modal on the screen.
   * @default undefined
   */
  readonly alignment = input<'top' | 'center'>();

  /**
   * Covers the entire viewport.
   * @returns {boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'}
   */
  readonly fullscreen = input<boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'>();

  /**
   * Whether the dialog scrolls itself, or the whole dialog within the window.
   * @default false
   * @returns {boolean}
   */
  readonly scrollable = input(false, { transform: booleanAttribute });

  /**
   * Size of the component.
   * @default undefined
   * @returns {'sm' | 'lg' | 'xl' | 'xxl'}
   */
  readonly size = input<'sm' | 'lg' | 'xl' | 'xxl'>();

  readonly hostClasses = computed(() => {
    const fullscreen = this.fullscreen();
    const size = this.size();
    return {
      'modal-dialog': true,
      'modal-dialog-centered': this.alignment() === 'center',
      'modal-fullscreen': fullscreen === true,
      [`modal-fullscreen-${fullscreen}-down`]: typeof fullscreen === 'string',
      'modal-dialog-scrollable': this.scrollable(),
      [`modal-${size}`]: !!size
    } as Record<string, boolean>;
  });
}
