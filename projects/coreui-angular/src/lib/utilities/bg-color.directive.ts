import { computed, Directive, input } from '@angular/core';
import { BackgroundColors } from '../coreui.types';

@Directive({
  selector: '[cBgColor]',
  exportAs: 'cBgColor',
  host: { '[class]': 'hostClasses()' }
})
export class BgColorDirective {
  /**
   * Background color: any contextual class.
   */
  readonly cBgColor = input<BackgroundColors>('');

  /**
   * Linear gradient as background image.
   * @returns boolean
   */
  readonly gradient = input<boolean>();

  readonly hostClasses = computed(() => {
    const color = this.cBgColor();
    return {
      [`bg-${color}`]: !!color,
      'bg-gradient': this.gradient()
    } as Record<string, boolean>;
  });
}
