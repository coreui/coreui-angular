import { isPlatformServer } from '@angular/common';
import { ElementRef, inject, Injectable, OnDestroy, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

export interface IIntersectionObserverInit {
  root?: Element | null;
  rootMargin?: string;
  threshold?: number | number[];
}

@Injectable({
  providedIn: 'root'
})
export class IntersectionService implements OnDestroy {

  platformId = inject(PLATFORM_ID);

  readonly #intersecting: BehaviorSubject<any> = new BehaviorSubject({ isIntersecting: false });
  /**
   * Reports of `createIntersectionObserver` for every element. A new subscriber gets the last one.
   * @deprecated 5.7.47. Use `observe(hostElement)` instead.
   */
  readonly intersecting$ = this.#intersecting.asObservable();

  private defaultObserverOptions: IIntersectionObserverInit = {
    root: null,
    rootMargin: '0px',
    threshold: 0.2
  };

  /**
   * Observers created by `createIntersectionObserver`, by element.
   * @deprecated 5.7.47. No replacement. `observe(hostElement)` keeps no registry.
   */
  hostElementRefs: Map<ElementRef, IntersectionObserver | null> = new Map();

  /**
   * Observes the element and reports to `intersecting$`.
   * @deprecated 5.7.47. Use `observe(hostElement)` instead.
   */
  createIntersectionObserver(hostElement: ElementRef, observerOptions = this.defaultObserverOptions) {

    if (isPlatformServer(this.platformId)) {
      this.#intersecting.next({ isIntersecting: true, hostElement });
      return;
    }

    const options: IIntersectionObserverInit = { ...this.defaultObserverOptions, ...observerOptions };

    const handleIntersect = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      entries.forEach((entry: any) => {
        this.#intersecting.next({ isIntersecting: entry.isIntersecting, hostElement });
      });
    };

    this.hostElementRefs.set(hostElement, new IntersectionObserver(handleIntersect, options));
    this.hostElementRefs.get(hostElement)?.observe(hostElement.nativeElement);
  }

  /**
   * Reports whether the element intersects the root: the observer's first report after subscribing, then each
   * threshold crossing or change of `isIntersecting`, so the same value can repeat. Every subscription has its own observer, disconnected only
   * on unsubscribe (`unobserve` does not reach it); on the server it reports `true` once.
   * @param hostElement element to observe
   * @param observerOptions `root`, `rootMargin` and `threshold`, merged over the defaults
   * @returns `isIntersecting` of each entry, in the order the observer delivers them
   */
  observe(hostElement: ElementRef, observerOptions = this.defaultObserverOptions): Observable<boolean> {
    if (isPlatformServer(this.platformId)) {
      return of(true);
    }

    const options: IIntersectionObserverInit = { ...this.defaultObserverOptions, ...observerOptions };

    return new Observable<boolean>((subscriber) => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => subscriber.next(entry.isIntersecting));
      }, options);
      observer.observe(hostElement.nativeElement);
      return () => observer.disconnect();
    });
  }

  /**
   * Stops the observer that `createIntersectionObserver` created for the element.
   * @deprecated 5.7.47. Unsubscribe from `observe(hostElement)` instead.
   */
  unobserve(elementRef: ElementRef) {
    this.hostElementRefs.get(elementRef)?.unobserve(elementRef.nativeElement);
    this.hostElementRefs.set(elementRef, null);
    this.hostElementRefs.delete(elementRef);
  }

  ngOnDestroy(): void {
    this.hostElementRefs.forEach((observer, elementRef) => {
      observer?.unobserve(elementRef.nativeElement);
    });
  }
}
