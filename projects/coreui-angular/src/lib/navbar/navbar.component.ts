import { BreakpointObserver } from '@angular/cdk/layout';
import {
  afterEveryRender,
  Component,
  computed,
  contentChild,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  signal
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { CollapseDirective } from '../collapse';
import { Colors } from '../coreui.types';
import { ThemeDirective } from '../shared';

// todo: fix container prop issue not rendering children
// todo: workaround -  use <c-container> component directly in template

@Component({
  selector: 'c-navbar',
  templateUrl: './navbar.component.html',
  imports: [NgTemplateOutlet],
  hostDirectives: [{ directive: ThemeDirective, inputs: ['colorScheme'] }],
  host: { '[class]': 'hostClasses()', '[attr.role]': 'role()' }
})
export class NavbarComponent {
  readonly #breakpointObserver = inject(BreakpointObserver);
  readonly #document = inject(DOCUMENT);
  readonly #hostElement = inject(ElementRef);

  /**
   * Themed color of the component.
   * @returns Colors
   */
  readonly color = input<Colors>();

  /**
   * Optional container wrapping the children.
   */
  readonly container = input<boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'fluid'>();

  /**
   * Responsive breakpoint that decides when the content collapses.
   */
  readonly expand = input<boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'>();

  /**
   * Non-static position of the component.
   */
  readonly placement = input<'fixed-top' | 'fixed-bottom' | 'sticky-top'>();

  /**
   * HTML element role.
   * @returns string
   */
  readonly role = input('navigation');

  readonly collapse = contentChild(CollapseDirective);

  readonly hostClasses = computed(() => {
    const color = this.color();
    const expand = this.expand();
    const expandClassSuffix: string = expand === true ? '' : `-${expand}`;
    const placement = this.placement();
    return {
      navbar: true,
      [`navbar-expand${expandClassSuffix}`]: !!expand,
      [`bg-${color}`]: !!color,
      [`${placement}`]: !!placement
    } as Record<string, boolean>;
  });

  readonly containerClass = computed(() => {
    const container = this.container();
    return `container${container !== true ? '-' + container : ''}`;
  });

  readonly computedStyle = signal<string>('');

  readonly #afterEveryRenderFn = afterEveryRender({
    read: () => {
      const expand = this.expand();
      if (typeof expand === 'string') {
        const computedStyle =
          this.#document.defaultView
            ?.getComputedStyle(this.#hostElement.nativeElement)
            ?.getPropertyValue(`--cui-breakpoint-${expand}`) ?? false;
        computedStyle && this.computedStyle.set(computedStyle);
      }
    }
  });

  readonly breakpoint = computed(() => {
    const expand = this.expand();
    if (typeof expand === 'string') {
      return this.computedStyle();
    }
    return false;
  });

  readonly #breakpointEffect = effect((onCleanup) => {
    const breakpoint = this.breakpoint();
    if (!breakpoint) {
      return;
    }

    const subscription = this.#breakpointObserver.observe([`(min-width: ${breakpoint})`]).subscribe((result) => {
      const collapse = this.collapse();
      if (!collapse) {
        return;
      }
      collapse.animate.set(false);
      collapse.toggle(false);
      setTimeout(() => {
        collapse.toggle(result.matches);
        setTimeout(() => collapse.animate.set(collapse.animateInput()));
      });
    });

    onCleanup(() => subscription.unsubscribe());
  });
}
