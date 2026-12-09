import { Component, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';

@Component({
  selector: 'c-breadcrumb',
  template: '<ng-content />',
  host: {
    class: 'breadcrumb',
    'aria-label': 'breadcrumb',
    '[attr.role]': 'role()'
  }
})
export class BreadcrumbComponent {
  readonly #renderer = inject(Renderer2);
  readonly #hostElement = inject(ElementRef);

  /**
   * Accessible name of the breadcrumb, written when set. Unsetting it keeps the last name.
   * @returns string
   * @deprecated 5.7.47. Use `aria-label` instead.
   */
  readonly ariaLabel = input<string>();

  readonly #ariaLabelEffect = effect(() => {
    const ariaLabel = this.ariaLabel();
    if (ariaLabel != null) {
      this.#renderer.setAttribute(this.#hostElement.nativeElement, 'aria-label', ariaLabel);
    }
  });

  /**
   * Default role for breadcrumb
   * @returns string
   * @default 'navigation'
   */
  readonly role = input('navigation');
}
