import { AfterContentInit, Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[cHeaderToggler]',
  exportAs: 'cHeaderToggler',
  host: {
    '[attr.type]': 'type()',
    class: 'header-toggler',
    'aria-label': 'Toggle navigation'
  }
})
export class HeaderTogglerDirective implements AfterContentInit {
  readonly #renderer = inject(Renderer2);
  readonly #hostElement = inject(ElementRef);

  /**
   * Default type for header-toggler button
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

  addDefaultIcon(): void {
    const span = this.#renderer.createElement('span');
    this.#renderer.addClass(span, 'header-toggler-icon');
    this.#renderer.appendChild(this.#hostElement.nativeElement, span);
  }

  ngAfterContentInit(): void {
    const hasContent = this.#hostElement.nativeElement.childNodes.length > 0;
    if (!hasContent) {
      this.addDefaultIcon();
    }
  }
}
