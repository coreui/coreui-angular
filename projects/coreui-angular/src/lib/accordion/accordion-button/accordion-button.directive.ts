import { computed, Directive, input } from '@angular/core';

@Directive({
  selector: '[cAccordionButton]',
  host: { '[class]': 'hostClasses()', '[attr.type]': 'type()', '[aria-expanded]': 'ariaExpanded()' }
})
export class AccordionButtonDirective {
  /**
   * Collapsed state of the button. Use in `accordionHeaderTemplate`.
   * @returns boolean | undefined
   */
  readonly collapsed = input<boolean | undefined>(undefined);

  /**
   * Type of the button.
   * @returns string
   * @default 'button'
   */
  readonly type = input('button');

  readonly hostClasses = computed(() => {
    return {
      'accordion-button': true,
      collapsed: this.collapsed()
    } as Record<string, boolean>;
  });

  readonly ariaExpanded = computed(() => !this.collapsed());
}
