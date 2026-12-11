import { booleanAttribute, Directive, input } from '@angular/core';

@Directive({
  selector: '[cFormFloating]',
  host: { '[class.form-floating]': 'floating()' }
})
export class FormFloatingDirective {
  /**
   * Floating labels.
   * @returns boolean
   * @default true
   */
  readonly floating = input(true, { transform: booleanAttribute, alias: 'cFormFloating' });
}
