import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, PLATFORM_ID, Service } from '@angular/core';

interface PageInertOverlay {
  host: HTMLElement;
  rank: number;
}

const SKIPPED_TAGS = new Set(['LINK', 'META', 'NOSCRIPT', 'SCRIPT', 'STYLE', 'TEMPLATE']);
const BACKDROPS = '.modal-backdrop, .offcanvas-backdrop, .sidebar-backdrop';
const LIVE_REGIONS = '[aria-live], [data-coreui-live-announcer]';
const OVERLAY_CONTAINER = '.cdk-overlay-container';
const LAYERS = '[popover], c-toaster:not(.position-static), c-tooltip, c-popover';

/**
 * Makes the page outside the top open modal overlay inert and gives it back when the overlay closes.
 * Modal, Offcanvas and the mobile Sidebar drawer report themselves. The highest rank is the top; a tie goes to the later one in the document.
 * Backdrops, live regions, toasters, tooltips, popovers and top layer elements stay live.
 * The CDK overlay container is never inert itself, so an overlay opened in it later is live.
 */
@Service()
export class PageInertService {
  readonly #document = inject(DOCUMENT);
  readonly #browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly #overlays = new Map<object, PageInertOverlay>();
  readonly #layers = new Map<object, PageInertOverlay>();
  readonly #bound = new WeakSet<Element>();
  #inert = new Set<Element>();
  #hidden = new Set<Element>();

  /**
   * Registers elements that bind their own `inert`. The service never writes `inert` on them and covers their children instead.
   * @param elements elements with an own `[inert]` binding
   */
  bindsInert(...elements: (Element | null | undefined)[]): void {
    for (const element of elements) {
      if (element) {
        this.#bound.add(element);
      }
    }
  }

  /**
   * Adds an open modal overlay and makes the page outside the top overlay inert.
   * @param owner overlay component
   * @param host overlay element that stays live
   * @param rank stacking rank, a higher one paints on top
   */
  open(owner: object, host: HTMLElement, rank: number): void {
    if (!this.#browser) {
      return;
    }
    const overlay = this.#overlays.get(owner);
    if (overlay?.host === host && overlay.rank === rank) {
      return;
    }
    this.#overlays.set(owner, { host, rank });
    this.#sync();
  }

  /**
   * Removes an overlay and gives back the page it kept inert.
   * @param owner overlay component
   */
  close(owner: object): void {
    if (this.#overlays.delete(owner)) {
      this.#sync();
    }
  }

  /**
   * Keeps a shown non-modal overlay live while the top modal overlay has the same or a lower rank.
   * @param owner overlay component
   * @param host overlay element
   * @param rank stacking rank, a higher one paints on top
   */
  layer(owner: object, host: HTMLElement, rank: number): void {
    if (!this.#browser) {
      return;
    }
    this.#layers.set(owner, { host, rank });
    if (this.#overlays.size) {
      this.#sync();
    }
  }

  /**
   * Removes a non-modal overlay added with `layer`.
   * @param owner overlay component
   */
  unlayer(owner: object): void {
    if (this.#layers.delete(owner) && this.#overlays.size) {
      this.#sync();
    }
  }

  #top(): PageInertOverlay | undefined {
    let top: PageInertOverlay | undefined;
    for (const overlay of this.#overlays.values()) {
      if (!overlay.host.isConnected || this.#hiddenByAncestor(overlay.host)) {
        continue;
      }
      const later = !!top && !!(top.host.compareDocumentPosition(overlay.host) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (!top || overlay.rank > top.rank || (overlay.rank === top.rank && later)) {
        top = overlay;
      }
    }
    return top;
  }

  #hiddenByAncestor(element: Element): boolean {
    const view = this.#document.defaultView;
    for (let node = element.parentElement; node && view; node = node.parentElement) {
      if (view.getComputedStyle(node).display === 'none') {
        return true;
      }
    }
    return false;
  }

  #isOpen(element: Element): boolean {
    return [...this.#overlays.values(), ...this.#layers.values()].some((overlay) => overlay.host === element);
  }

  #kept(top: PageInertOverlay): Element[] {
    const kept: Element[] = [top.host];
    for (const layer of this.#layers.values()) {
      if (layer.rank >= top.rank && layer.host.isConnected) {
        kept.push(layer.host);
      }
    }
    const previous = top.host.previousElementSibling;
    const next = top.host.nextElementSibling;
    if (previous?.classList.contains('cdk-focus-trap-anchor') && next?.classList.contains('cdk-focus-trap-anchor')) {
      kept.push(previous, next);
    }
    const body = this.#document.body;
    for (const child of Array.from(body.children)) {
      if (child.matches(BACKDROPS) || child.matches(LIVE_REGIONS)) {
        kept.push(child);
      }
    }
    kept.push(...Array.from(body.querySelectorAll(LAYERS)));
    return kept;
  }

  #collect(parent: Element, kept: Element[], inert: Set<Element>, hidden: Set<Element>): void {
    for (const child of Array.from(parent.children)) {
      if (SKIPPED_TAGS.has(child.tagName) || kept.includes(child)) {
        continue;
      }
      const bound = this.#bound.has(child);
      const onPath = kept.some((element) => child.contains(element));
      if (bound || onPath || child.matches(OVERLAY_CONTAINER)) {
        if (bound && !onPath && (this.#isOpen(child) || !(child as HTMLElement).inert)) {
          hidden.add(child);
        }
        this.#collect(child, kept, inert, hidden);
        continue;
      }
      if (!this.#inert.has(child) && ((child as HTMLElement).inert || child.hasAttribute('inert'))) {
        continue;
      }
      inert.add(child);
    }
  }

  #sync(): void {
    const inert = new Set<Element>();
    const hidden = new Set<Element>();
    const top = this.#top();
    if (top) {
      this.#collect(this.#document.body, this.#kept(top), inert, hidden);
    }
    for (const element of this.#hidden) {
      if (!hidden.has(element)) {
        element.removeAttribute('aria-hidden');
      }
    }
    for (const element of hidden) {
      if (!this.#hidden.has(element) && element.hasAttribute('aria-hidden')) {
        hidden.delete(element);
      } else {
        element.setAttribute('aria-hidden', 'true');
      }
    }
    this.#hidden = hidden;
    for (const element of this.#inert) {
      if (!inert.has(element)) {
        (element as HTMLElement).inert = false;
      }
    }
    for (const element of inert) {
      if (!this.#inert.has(element)) {
        (element as HTMLElement).inert = true;
      }
    }
    this.#inert = inert;
  }
}
