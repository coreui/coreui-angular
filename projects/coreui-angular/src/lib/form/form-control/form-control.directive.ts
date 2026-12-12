import { booleanAttribute, computed, Directive, ElementRef, inject, input, OnInit } from '@angular/core';

import { InputType } from '../../coreui.types';
import { bindAriaInvalid } from '../../shared/aria-invalid.utils';

@Directive({
  selector: 'input[cFormControl], textarea[cFormControl]',
  host: {
    '[class]': 'hostClasses()',
    '[attr.type]': 'type()'
  }
})
export class FormControlDirective implements OnInit {
  readonly #hostElement = inject(ElementRef);

  /**
   * Size of the component.
   * @default undefined
   */
  readonly sizing = input<'' | 'sm' | 'lg'>();

  /**
   * Validation state: `true` valid, `false` invalid (also sets `aria-invalid="true"`), `undefined` none.
   * On button-like, `color` and `hidden` inputs `aria-invalid` is left to the page.
   * Do not bind `aria-invalid` on the same element as well.
   * @default undefined
   */
  readonly valid = input<boolean>();

  /**
   * Input type.
   */
  readonly type = input<Omit<InputType, 'checkbox' | 'radio'>>('text');

  /**
   * Styled as plain text: no form field styling, margin and padding kept. Recommended with `readonly`.
   * @default false
   */
  readonly plaintext = input(false, { transform: booleanAttribute });

  readonly #ariaInvalidEffect = bindAriaInvalid(this.valid, this.type);

  readonly hostClasses = computed(() => {
    const type = this.type();
    const isRange = type === 'range';
    const plaintext = this.plaintext();
    const sizing = this.sizing();
    const valid = this.valid();

    return {
      'form-control': !isRange && !plaintext,
      'form-control-plaintext': !isRange && plaintext,
      'form-control-color': type === 'color',
      'form-range': isRange,
      [`form-control-${sizing}`]: !!sizing && !isRange,
      'is-valid': valid === true,
      'is-invalid': valid === false
    } as Record<string, boolean>;
  });

  get hostTag(): string {
    return this.#hostElement.nativeElement.tagName;
  }

  ngOnInit(): void {
    const hostTag = this.hostTag.toLowerCase();
    if (hostTag !== 'input' && hostTag !== 'textarea') {
      console.warn(`CoreUI [cFormControl] works with '<input>' and '<textarea>' - not with '<${hostTag}>'`);
    }
  }
}
