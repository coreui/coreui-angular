import { afterNextRender, Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';
import { CollapseDirective } from '../../collapse';

@Directive({
  selector: '[cNavbarToggler]',
  host: {
    '[attr.type]': 'type()',
    class: 'navbar-toggler',
    'aria-label': 'Toggle navigation',
    '(click)': 'handleClick($event)'
  }
})
export class NavbarTogglerDirective {
  readonly #renderer = inject(Renderer2);
  readonly #hostElement = inject(ElementRef);

  constructor() {
    afterNextRender({
      read: () => {
        const hasContent = this.#hostElement.nativeElement.childNodes.length as boolean;
        if (!hasContent) {
          this.addDefaultIcon();
        }
      }
    });
  }

  /**
   * Reference to navbar collapse element (via # template variable)
   * @returns CollapseDirective | undefined
   */
  readonly collapseRef = input<CollapseDirective | undefined>(undefined, { alias: 'cNavbarToggler' });

  /**
   * Default type for navbar-toggler
   * @returns string
   * @default 'button'
   */
  readonly type = input('button');

  /**
   * Accessible name of the toggler, written when set. Unsetting it keeps the last name.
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

  protected handleClick($event: MouseEvent): void {
    const collapseRef = this.collapseRef();
    if (collapseRef) {
      collapseRef?.toggle(!collapseRef?.visible());
    }
  }

  addDefaultIcon(): void {
    const span = this.#renderer.createElement('span');
    this.#renderer.addClass(span, 'navbar-toggler-icon');
    this.#renderer.appendChild(this.#hostElement.nativeElement, span);
  }
}
