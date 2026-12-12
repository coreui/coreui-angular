import { Component, computed, input, InputSignal } from '@angular/core';
import { Colors, TextColors } from '../coreui.types';
import { TextBgColorDirective, TextColorDirective } from '../utilities';

@Component({
  selector: 'c-card, [c-card]',
  template: '<ng-content />',
  hostDirectives: [
    { directive: TextColorDirective, inputs: ['cTextColor: textColor'] },
    { directive: TextBgColorDirective, inputs: ['cTextBgColor: textBgColor'] }
  ],
  host: { class: 'card', '[class]': 'hostClasses()' }
})
export class CardComponent {
  /**
   * Themed color of the component.
   * @returns Colors
   */
  readonly color: InputSignal<Colors | undefined> = input();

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
    const color = this.color();

    return {
      card: true,
      [`bg-${color}`]: !!color
    } as Record<string, boolean>;
  });
}
