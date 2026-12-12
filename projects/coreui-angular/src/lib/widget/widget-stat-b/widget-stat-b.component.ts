import { booleanAttribute, Component, computed, input, InputSignal, InputSignalWithTransform } from '@angular/core';

import { CardBodyComponent, CardComponent } from '../../card';

@Component({
  selector: 'c-widget-stat-b',
  templateUrl: './widget-stat-b.component.html',
  exportAs: 'cWidgetStatB',
  imports: [CardBodyComponent],
  host: { class: 'card', '[class]': 'hostClasses()' }
})
export class WidgetStatBComponent extends CardComponent {
  constructor() {
    super();
  }

  /**
   * Themed color of the component.
   * @returns Colors
   */
  // override readonly color: InputSignal<Colors | undefined> = input();

  /**
   * Themed text color of the component, via `TextColorDirective`.
   * @returns TextColors
   */
  // override readonly textColor: InputSignal<TextColors | undefined> = input();

  /**
   * Widget title.
   * @returns string
   */
  readonly title: InputSignal<string | undefined> = input<string>();

  /**
   * Widget helper text.
   * @returns string
   */
  readonly text: InputSignal<string | undefined> = input<string>();

  /**
   * Widget value.
   * @returns string
   */
  readonly value: InputSignal<string | undefined> = input<string>();

  /**
   * Inverts colors from their default dark shade.
   * @returns boolean
   */
  readonly inverse: InputSignalWithTransform<boolean, unknown> = input(false, { transform: booleanAttribute });

  override readonly hostClasses = computed(() => {
    const color = this.color();
    const textColor = this.textColor();
    return {
      card: true,
      [`bg-${color}`]: !!color,
      [`text-${textColor}`]: !!textColor,
      'text-white': this.inverse()
    } as Record<string, boolean>;
  });
}
