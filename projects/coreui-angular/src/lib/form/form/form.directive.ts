import { booleanAttribute, Directive, input } from '@angular/core';

@Directive({
  selector: 'form[cForm]',
  host: { '[class.was-validated]': 'validated()' }
})
export class FormDirective {
  /**
   * Marks the form as validated. `true` applies all validation styles.
   * @returns boolean
   * @default false
   */
  readonly validated = input(false, { transform: booleanAttribute });
}
