import { effect, EffectRef, ElementRef, HostAttributeToken, inject, Renderer2, Signal } from '@angular/core';

const TYPES_WITHOUT_ARIA_INVALID = ['button', 'color', 'hidden', 'image', 'reset', 'submit'];

/**
 * Sets `aria-invalid="true"` on the host control while `valid()` is `false`. Call in the directive's injection context.
 * Keeps a host value unless empty or `"false"` (any case). Skips input types that take no `aria-invalid`
 * (button-like, `color`, `hidden`): the page owns it there.
 * When no longer invalid, restores the template's static `aria-invalid`, or removes the attribute if the template
 * has none.
 * A value found while invalid, server-rendered or page-bound, is removed too.
 * @param valid validation state: `false` invalid, `true` or `undefined` not invalid
 * @param type input type of the host, read on every change
 * @returns the effect that keeps the attribute in sync
 */
export const bindAriaInvalid = (valid: Signal<boolean | undefined>, type?: Signal<unknown>): EffectRef => {
  const host: HTMLElement = inject(ElementRef).nativeElement;
  const renderer = inject(Renderer2);
  const templateValue = inject(new HostAttributeToken('aria-invalid'), { optional: true });
  let invalidated = false;
  return effect(() => {
    const invalid = valid() === false && !TYPES_WITHOUT_ARIA_INVALID.includes(String(type?.() ?? '').toLowerCase());
    if (invalid) {
      const current = host.getAttribute('aria-invalid');
      if (!current || current.toLowerCase() === 'false') {
        renderer.setAttribute(host, 'aria-invalid', 'true');
      }
      invalidated = true;
    } else if (invalidated) {
      if (templateValue === null) {
        renderer.removeAttribute(host, 'aria-invalid');
      } else {
        renderer.setAttribute(host, 'aria-invalid', templateValue);
      }
      invalidated = false;
    }
  });
};
