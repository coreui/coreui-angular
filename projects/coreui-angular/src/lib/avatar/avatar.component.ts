import { Component, computed, input } from '@angular/core';

import { Colors, Shapes, Sizes, TextColors } from '../coreui.types';
import { TextColorDirective } from '../utilities';

@Component({
  selector: 'c-avatar',
  templateUrl: './avatar.component.html',
  styleUrls: ['./avatar.component.scss'],
  hostDirectives: [
    {
      directive: TextColorDirective,
      inputs: ['cTextColor: textColor']
    }
  ],
  host: { class: 'avatar', '[class]': 'hostClasses()' }
})
export class AvatarComponent {
  /**
   * Themed background color of the component.
   * @returns Colors
   */
  readonly color = input<Colors>();

  /**
   * Shape of the component.
   * @returns Shapes
   */
  readonly shape = input<Shapes>();

  /**
   * Size of the component.
   * @returns Omit<Sizes, 'xxl'>
   * @default ''
   */
  readonly size = input<Omit<Sizes, 'xxl'>>('');

  /**
   * Alternate text of the image.
   * @returns string
   */
  readonly alt = input<string>('');

  /**
   * Source of the image.
   * @returns string
   */
  readonly src = input<string>();

  /**
   * Themed color of the status indicator.
   * @returns Colors
   */
  readonly status = input<Colors>();

  /**
   * Themed text color of the component, via `TextColorDirective`.
   * @returns TextColors
   */
  readonly textColor = input<TextColors>();

  readonly statusClass = computed(() => {
    const status = this.status();
    return {
      'avatar-status': true,
      [`bg-${status}`]: !!status
    } as Record<string, boolean>;
  });

  readonly hostClasses = computed(() => {
    const size = this.size();
    const color = this.color();
    const shape = this.shape();

    return {
      avatar: true,
      [`avatar-${size}`]: !!size,
      [`bg-${color}`]: !!color,
      [`${shape}`]: !!shape
    } as Record<string, boolean>;
  });
}
