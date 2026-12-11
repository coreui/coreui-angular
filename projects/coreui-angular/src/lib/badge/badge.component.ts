import { Component, computed, input, InputSignal } from '@angular/core';
import { BadgePositions, Colors, Shapes, TextColors } from '../coreui.types';
import { TextBgColorDirective, TextColorDirective } from '../utilities';

@Component({
  selector: 'c-badge',
  template: '<ng-content />',
  hostDirectives: [
    { directive: TextColorDirective, inputs: ['cTextColor: textColor'] },
    { directive: TextBgColorDirective, inputs: ['cTextBgColor: textBgColor'] }
  ],
  host: {
    class: 'badge',
    '[class]': 'hostClasses()'
  }
})
export class BadgeComponent {
  /**
   * Themed color of the component.
   * @returns Colors
   */
  readonly color: InputSignal<Colors | undefined> = input();
  /**
   * Position in a corner of a link or button.
   * @returns BadgePositions
   */
  readonly position: InputSignal<BadgePositions | undefined> = input();

  /**
   * Shape of the component.
   * @returns Shapes
   */
  readonly shape: InputSignal<Shapes | undefined> = input();

  /**
   * Size of the component.
   */
  readonly size = input<'sm'>();

  /**
   * Themed text color of the component, via `TextColorDirective`.
   * @returns TextColors
   */
  readonly textColor: InputSignal<TextColors | undefined> = input();

  /**
   * Themed color scheme of the component, via `TextBgColorDirective`. Text color contrast meets WCAG 4.5:1.
   * @returns Colors
   * @since 5.0.0
   */
  readonly textBgColor: InputSignal<Colors | undefined> = input();

  readonly hostClasses = computed(() => {
    const position = this.position();
    const positionClasses = {
      'position-absolute': !!position,
      'translate-middle': !!position,
      'top-0': position?.includes('top'),
      'top-100': position?.includes('bottom'),
      'start-100': position?.includes('end'),
      'start-0': position?.includes('start')
    };

    const color = this.color();
    const size = this.size();
    const shape = this.shape();

    return Object.assign(
      {
        badge: true,
        [`bg-${color}`]: !!color,
        [`badge-${size}`]: !!size,
        [`${shape}`]: !!shape
      },
      !!position ? positionClasses : {}
    ) as Record<string, boolean>;
  });
}
