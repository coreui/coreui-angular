import {
  booleanAttribute,
  Directive,
  effect,
  EffectRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  Renderer2
} from '@angular/core';
import { Colors } from '../coreui.types';
import { ProgressService } from './progress.service';

@Directive({
  selector: '[cProgressBar]',
  exportAs: 'cProgressBar'
})
export class ProgressBarDirective {
  readonly #renderer = inject(Renderer2);
  readonly #hostElement = inject(ElementRef);
  readonly #progressService = inject(ProgressService);

  readonly #valuesEffect: EffectRef = effect(() => {
    const host: HTMLElement = this.#hostElement.nativeElement;
    const value = this.#progressService.value();
    const percent = this.#progressService.percent();
    const stacked = this.#progressService.stacked();
    if (value === undefined) {
      for (const name of ['aria-valuenow', 'aria-valuemax', 'aria-valuemin', 'role']) {
        this.#renderer.removeAttribute(host, name);
      }
    } else {
      const { min, max } = this.#progressService;
      this.#renderer.setAttribute(host, 'aria-valuenow', String(value));
      this.#renderer.setAttribute(host, 'aria-valuemin', String(min()));
      this.#renderer.setAttribute(host, 'aria-valuemax', String(max()));
      this.#renderer.setAttribute(host, 'role', this.role());
    }
    const tagName = host.tagName;
    if (percent >= 0 && ((stacked && tagName === 'C-PROGRESS') || (!stacked && tagName !== 'C-PROGRESS'))) {
      this.#renderer.setStyle(host, 'width', `${percent}%`);
    } else {
      this.#renderer.removeStyle(host, 'width');
    }
  });

  /**
   * Animates the stripes right to left via CSS3 animations.
   * @returns boolean
   */
  readonly animated = input<boolean, unknown>(undefined, { transform: booleanAttribute });

  /**
   * Themed color of the component.
   * @returns Colors
   */
  readonly color = input<Colors>();

  /**
   * Decimal places to round the computed percent to.
   * @returns number
   * @default 0
   */
  readonly precision = input(0, { transform: numberAttribute });

  /**
   * Value of the progress bar, from 0 to `max`.
   * @returns number
   * @default 0
   */
  readonly value = input(0, { transform: numberAttribute });

  /**
   * Progress bar variant.
   * @values 'striped'
   * @default undefined
   */
  readonly variant = input<'striped'>();

  /**
   * Max value of the progress bar.
   * @returns number
   * @default 100
   */
  readonly max = input(100, { transform: numberAttribute });

  /**
   * Default HTML role attribute.
   * @returns string
   */
  readonly role = input<string>('progressbar');

  readonly #serviceEffect = effect(() => {
    this.#progressService.precision.set(this.precision());
    const max = this.max();
    this.#progressService.max.set(isNaN(max) || max <= 0 ? 100 : max);
    const value = this.value();
    this.#progressService.value.set(value && !isNaN(value) ? value : undefined);
  });
}
