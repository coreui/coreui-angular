import { computed, Directive, input } from '@angular/core';

@Directive({
  selector: '[cLabel]',
  host: { class: 'form-label', '[class]': 'hostClasses()' }
})
export class FormLabelDirective {
  /**
   * 'col' for horizontal forms: centers the label vertically with its form control.
   * @default ''
   */
  readonly col = input<'col' | ''>('', { alias: 'cLabel' });
  /**
   * Size of the label.
   * @returns '' | 'sm' | 'lg'
   * @default undefined
   */
  readonly sizing = input<'' | 'sm' | 'lg'>();

  readonly hostClasses = computed(() => {
    const col = this.col();
    const sizing = this.sizing();
    return {
      'form-label': true,
      'col-form-label': col === 'col',
      [`col-form-label-${sizing}`]: !!sizing && col === 'col'
    } as Record<string, boolean>;
  });
}
