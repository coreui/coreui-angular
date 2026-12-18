import { isPlatformServer } from '@angular/common';
import {
  computed,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  HostAttributeToken,
  inject,
  input,
  PLATFORM_ID,
  Renderer2
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { IconSetService } from '../icon-set';
import { patchSvgInnerHtml } from '../shared/svg-inner-html';
import { IconSize, IIcon, IPointerEvents, NgCssClass } from './icon.interface';
import { escapeHtml, transformName } from './icon.utils';

@Directive({
  exportAs: 'cIcon',
  selector: 'svg[cIcon]',
  host: {
    '[innerHtml]': 'innerHtml()',
    '[class]': 'hostClasses()',
    '[attr.viewBox]': 'viewBox()',
    '[attr.xmlns]': 'xmlns()',
    '[attr.pointer-events]': 'pointerEvents()',
    '[attr.role]': 'role()'
  }
})
export class IconDirective implements IIcon {
  readonly #sanitizer = inject(DomSanitizer);
  readonly #iconSet = inject(IconSetService);
  readonly #renderer = inject(Renderer2);
  readonly #element: Element = inject(ElementRef).nativeElement;
  readonly #static: Record<string, string | null> = {
    'aria-hidden': inject(new HostAttributeToken('aria-hidden'), { optional: true }),
    'aria-label': inject(new HostAttributeToken('aria-label'), { optional: true })
  };
  readonly #written: Record<string, string | null> = {};

  /**
   * SVG content of the icon, or a `[viewBox, content]` pair.
   * Use this or `name`: it decides how the icon is imported.
   */
  readonly content = input<string | string[] | any[] | undefined>(undefined, { alias: 'cIcon' });

  /**
   * Overwrites the default `.icon` classes.
   */
  readonly customClasses = input<NgCssClass>();

  /**
   * Size of the icon.
   */
  readonly size = input<IconSize>('');

  /**
   * SVG `title` tag, also set as the svg's `aria-label` unless the svg has its own.
   * An svg named by no `title`, `aria-label` or `aria-labelledby` gets `aria-hidden="true"`, checked when the icon renders
   * and when `title` changes; an `aria-hidden` or `aria-label` the page sets on the svg, static or bound, is left as it is.
   */
  readonly title = input<string>();

  /**
   * SVG `height` attribute.
   */
  readonly height = input<string>();

  /**
   * SVG `width` attribute.
   */
  readonly width = input<string>();

  /**
   * Name of an SVG icon stored in `IconSetService`.
   */
  readonly name = input('', { transform: transformName });

  /**
   * SVG `viewBox` attribute.
   */
  readonly viewBoxInput = input<string | undefined>(undefined, { alias: 'viewBox' });

  /**
   * SVG `xmlns` attribute.
   */
  readonly xmlns = input('http://www.w3.org/2000/svg');

  /**
   * CSS `pointer-events` property of the icon.
   */
  readonly pointerEvents = input<IPointerEvents>('none', { alias: 'pointer-events' });

  /**
   * ARIA role of the icon.
   */
  readonly role = input('img');

  constructor() {
    if (isPlatformServer(inject(PLATFORM_ID))) {
      patchSvgInnerHtml(inject(DOCUMENT));
    }
    effect(() => {
      const title = this.title();
      const named = title || this.#pageValue('aria-label') || this.#element.hasAttribute('aria-labelledby');
      this.#write('aria-hidden', named ? null : 'true');
      this.#write('aria-label', title || null);
    });
  }

  #pageValue(name: string) {
    const current = this.#element.getAttribute(name);
    return current !== null && current !== this.#written[name] ? current : null;
  }

  #write(name: string, value: string | null) {
    if (this.#static[name] !== null) {
      return;
    }
    if (!(name in this.#written) && this.#element.getAttribute(name) === value) {
      this.#written[name] = value;
      return;
    }
    if (this.#pageValue(name) !== null) {
      return;
    }
    if (value === null) {
      this.#renderer.removeAttribute(this.#element, name);
    } else {
      this.#renderer.setAttribute(this.#element, name, value);
    }
    this.#written[name] = value;
  }

  readonly hostClasses = computed<NgCssClass>(() => {
    const computedSize = this.computedSize();
    const classes = {
      icon: true,
      [`icon-${computedSize}`]: !!computedSize
    };
    return this.customClasses() ?? classes;
  });

  readonly viewBox = computed(() => {
    return this.viewBoxInput() ?? this.scale();
  });

  readonly innerHtml = computed(() => {
    const codeVal = this.code();
    const code = Array.isArray(codeVal) ? (codeVal?.[1] ?? codeVal?.[0] ?? '') : codeVal || '';
    // todo proper sanitize
    // const sanitized = this.sanitizer.sanitize(SecurityContext.HTML, code);
    return this.#sanitizer.bypassSecurityTrustHtml(this.#titleCode() + code || '');
  });

  readonly #titleCode = computed(() => {
    const title = this.title();
    return title ? `<title>${escapeHtml(title)}</title>` : '';
  });

  readonly code = computed(() => {
    const content = this.content();
    if (content) {
      return content;
    }
    const name = this.name();
    return name ? this.#iconSet.getIcon(name) : '';
  });

  readonly scale = computed(() => {
    return Array.isArray(this.code()) && (this.code()?.length ?? 0) > 1 ? `0 0 ${this.code()?.[0]}` : '0 0 64 64';
  });

  readonly computedSize = computed(() => {
    const addCustom = !this.size() && (this.width() || this.height());
    return this.size() === 'custom' || addCustom ? 'custom-size' : this.size();
  });
}
