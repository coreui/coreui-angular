import { isPlatformServer } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  Renderer2,
  viewChild
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { HtmlAttributesDirective } from '../shared/html-attr.directive';
import { IconSetService } from '../icon-set';
import { IconSize, IIcon, NgCssClass } from './icon.interface';
import { escapeHtml, transformName } from './icon.utils';

@Component({
  exportAs: 'cIconComponent',
  imports: [HtmlAttributesDirective],
  selector: 'c-icon',
  styleUrls: ['./icon.component.scss'],
  templateUrl: './icon.component.svg',
  host: { ngSkipHydration: 'true', style: 'display: none' }
})
export class IconComponent implements IIcon {
  readonly #renderer = inject(Renderer2);
  readonly #elementRef = inject(ElementRef);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #iconSet = inject(IconSetService);
  protected readonly isServer = isPlatformServer(inject(PLATFORM_ID));

  readonly content = input<string | string[] | any[]>();

  /**
   * HTML attributes of the svg. They override its defaults: `aria-hidden="true"` when no `title`, `aria-label`
   * or `aria-labelledby` names the svg, `aria-label` from `title`, `pointer-events="none"`,
   * `role="img"`, the `width` and `height` inputs and, without `use`, the `viewBox`.
   * A key missing from a new map, or set to `undefined`, restores the default. `null` or `'false'` exposes the icon.
   * A class `c-icon` sets itself (`icon`, `icon-<size>`, the host's classes) that the map repeats
   * is removed when the map drops it.
   * @returns Record<string, any>
   */
  readonly attributes = input<Record<string, any>>({ role: 'img' });
  readonly customClasses = input<NgCssClass>();
  readonly size = input<IconSize>('');
  readonly title = input<string>();
  readonly use = input<string>('');
  readonly height = input<string>();
  readonly width = input<string>();
  readonly name = input('', { transform: transformName });
  readonly viewBoxInput = input<string | undefined>(undefined, { alias: 'viewBox' });

  readonly svgElementRef = viewChild<ElementRef>('svgElement');

  constructor() {
    effect(() => {
      const svgElementRef = this.svgElementRef();
      const hostElement: Element = this.#elementRef.nativeElement;
      if (svgElementRef && hostElement && !this.isServer) {
        const svgElement = svgElementRef.nativeElement;
        hostElement.classList?.forEach((item: string) => {
          this.#renderer.addClass(svgElement, item);
        });
        const parentElement = this.#renderer.parentNode(hostElement);
        this.#renderer.insertBefore(parentElement, svgElement, hostElement);
        this.#renderer.removeChild(parentElement, hostElement);
      }
    });
  }

  readonly viewBox = computed(() => {
    return this.viewBoxInput() ?? this.scale();
  });

  protected readonly svgAttributes = computed(() => {
    const attributes = Object.fromEntries(
      Object.entries(this.attributes() ?? {}).filter(([, value]) => value !== undefined)
    );
    const title = this.title();
    const named = title || attributes['aria-label'] || attributes['aria-labelledby'];
    return {
      ...(!named && { 'aria-hidden': 'true' }),
      ...(title && { 'aria-label': title }),
      'pointer-events': 'none',
      role: 'img',
      width: this.width(),
      height: this.height() || this.width(),
      viewBox: this.use() ? undefined : this.viewBox() || this.scale(),
      ...attributes
    };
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

  readonly computedClasses = computed(() => {
    const classes = {
      icon: true,
      [`icon-${this.computedSize()}`]: !!this.computedSize()
    };
    return this.customClasses() ?? classes;
  });
}
