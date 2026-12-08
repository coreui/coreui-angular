import {
  AfterContentInit,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  OnDestroy,
  OnInit,
  output
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, fromEvent, merge } from 'rxjs';
import { filter, finalize, map, switchMap, take, takeUntil } from 'rxjs/operators';

import { IListenersConfig, IntersectionService, ListenersService } from '../../services';

import { Triggers } from '../../coreui.types';
import { ThemeDirective } from '../../shared/theme.directive';
import { CarouselService } from '../carousel.service';
import { CarouselConfig } from '../carousel.config';

@Component({
  selector: 'c-carousel',
  template: '<ng-content />',
  styleUrls: ['./carousel.component.scss'],
  providers: [CarouselService, ListenersService],
  hostDirectives: [{ directive: ThemeDirective, inputs: ['dark'] }],
  exportAs: 'cCarousel',
  host: {
    class: 'carousel slide',
    '[class.carousel-fade]': 'transition() === "crossfade" && animate()'
  }
})
export class CarouselComponent implements OnInit, OnDestroy, AfterContentInit {
  private config = inject<CarouselConfig>(CarouselConfig);

  readonly #hostElement = inject(ElementRef);
  readonly #carouselService = inject(CarouselService);
  readonly #intersectionService = inject(IntersectionService);
  readonly #listenersService = inject(ListenersService);

  constructor() {
    this.loadConfig();
  }

  loadConfig() {
    this.activeIndex.update((activeIndex) => this.config?.activeIndex ?? activeIndex);
    this.animate.update((animate) => (animate === false ? animate : (this.config?.animate ?? animate)));
    this.direction.update((direction) => this.config?.direction ?? direction);
    this.interval.update((interval) => this.config?.interval ?? interval);
  }

  /**
   * Index of the active item.
   * @returns number
   */
  readonly activeIndexInput = input(0, { alias: 'activeIndex', transform: numberAttribute });

  readonly activeIndex = linkedSignal({
    source: this.activeIndexInput,
    computation: (value: number) => value
  });

  /**
   * Carousel automatically starts cycle items.
   * @returns boolean
   */
  readonly animateInput = input<boolean>(true, { alias: 'animate' });

  readonly animate = linkedSignal(this.animateInput);

  /**
   * Carousel direction
   * @returns 'next' | 'prev'
   */
  readonly directionInput = input<'next' | 'prev'>('next', { alias: 'direction' });

  readonly direction = linkedSignal({
    source: this.directionInput,
    computation: (value: 'next' | 'prev') => value
  });

  /**
   * The amount of time to delay between automatically cycling an item. If -1, carousel will not automatically cycle.
   * @returns number
   * @default -1
   */
  readonly intervalInput = input(-1, { alias: 'interval', transform: numberAttribute });

  readonly interval = linkedSignal(this.intervalInput);

  readonly #intervalEffect = effect(() => {
    const interval = this.interval();
    this.#carouselService.state = { interval: interval };
    interval ? this.setTimer() : this.resetTimer();
  });

  /**
   * Sets which event handlers you’d like provided to your pause prop. You can specify one trigger or an array of them.
   * @returns Triggers | Triggers[] | false
   */
  readonly pause = input<Triggers | Triggers[] | false>('hover');

  /**
   * Support left/right swipe interactions on touchscreen devices.
   * @returns boolean
   * @default true
   */
  readonly touch = input<boolean>(true);

  /**
   * Set the type of the transition.
   * @returns 'slide' | 'crossfade'
   * @default 'slide'
   */
  readonly transition = input<'slide' | 'crossfade'>('slide');

  /**
   * Set whether the carousel should cycle continuously or have hard stops.
   * @returns boolean
   * @default true
   */
  readonly wrap = input<boolean>(true);

  /**
   * Event emitted on carousel item change
   * @returns number
   */
  readonly itemChange = output<number>();

  private timerId: ReturnType<typeof setTimeout> | undefined;
  private activeItemInterval = 0;
  readonly #destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.carouselServiceSubscribe();
  }

  ngOnDestroy(): void {
    this.resetTimer();
    this.clearListeners();
    // Ensure IntersectionObserver is cleaned up
    this.#intersectionService?.unobserve(this.#hostElement);
  }

  ngAfterContentInit(): void {
    this.intersectionServiceSubscribe();
    this.#carouselService.state = {
      activeItemIndex: this.activeIndex(),
      animate: this.animate(),
      interval: this.interval(),
      transition: this.transition()
    };
    this.setListeners();
    this.swipeSubscribe();
  }

  private setListeners(): void {
    const config: IListenersConfig = {
      hostElement: this.#hostElement,
      trigger: this.pause() || [],
      callbackOff: () => {
        this.setTimer();
      },
      callbackOn: () => {
        this.resetTimer();
      }
    };
    this.#listenersService.setListeners(config);
  }

  private clearListeners(): void {
    this.#listenersService.clearListeners();
  }

  set visible(value) {
    this.#visible = value;
  }

  get visible() {
    return this.#visible;
  }

  #visible: boolean = true;

  setTimer(): void {
    const interval = this.activeItemInterval || this.interval();
    const direction = this.direction();
    this.resetTimer();
    if (interval > 0) {
      this.timerId = setTimeout(() => {
        const nextIndex = this.#carouselService.direction(direction);
        this.#carouselService.state = { activeItemIndex: nextIndex };
      }, interval);
    }
  }

  resetTimer(): void {
    clearTimeout(this.timerId);
    this.timerId = undefined;
  }

  private carouselServiceSubscribe(): void {
    this.#carouselService.carouselIndex$.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe((nextItem) => {
      if ('active' in nextItem && typeof nextItem.active === 'number') {
        this.itemChange?.emit(nextItem.active);
      }
      this.activeItemInterval =
        typeof nextItem.interval === 'number' && nextItem.interval > -1 ? nextItem.interval : this.interval();
      const direction = this.direction();
      const isLastItem =
        (nextItem.active === nextItem.lastItemIndex && direction === 'next') ||
        (nextItem.active === 0 && direction === 'prev');
      !this.wrap() && isLastItem ? this.resetTimer() : this.setTimer();
    });
  }

  private intersectionServiceSubscribe(): void {
    this.#intersectionService.createIntersectionObserver(this.#hostElement);
    this.#intersectionService.intersecting$
      .pipe(
        filter((next) => next.hostElement === this.#hostElement),
        finalize(() => {
          this.#intersectionService?.unobserve(this.#hostElement);
        }),
        takeUntilDestroyed(this.#destroyRef)
      )
      .subscribe((next) => {
        this.visible = next.isIntersecting;
        next.isIntersecting ? this.setTimer() : this.resetTimer();
      });
  }

  private swipeSubscribe(): void {
    const carouselElement = this.#hostElement.nativeElement;
    const options = { passive: true };
    const touchStart$ = fromEvent<TouchEvent>(carouselElement, 'touchstart', options);
    const touchEnd$ = fromEvent<TouchEvent>(carouselElement, 'touchend', options);
    const gestureCancel$ = merge(
      fromEvent<TouchEvent>(carouselElement, 'touchcancel', options),
      fromEvent<TouchEvent>(carouselElement, 'touchmove', options).pipe(
        filter((touchmove) => touchmove.touches?.length > 1)
      )
    );
    touchStart$
      .pipe(
        switchMap((touchstart) =>
          touchstart.touches?.length > 1
            ? EMPTY
            : touchEnd$.pipe(
                take(1),
                map((touchend) => [touchstart, touchend] as const),
                takeUntil(gestureCancel$)
              )
        ),
        takeUntilDestroyed(this.#destroyRef)
      )
      .subscribe(([touchstart, touchend]) => {
        if (!this.touch() || this.#carouselService.animating()) {
          return;
        }
        const distanceX = touchstart.touches?.[0]?.clientX - touchend.changedTouches?.[0]?.clientX || 0;
        if (Math.abs(distanceX) > 0.3 * carouselElement.clientWidth) {
          const nextIndex = this.#carouselService.direction(distanceX > 0 ? 'next' : 'prev');
          this.#carouselService.state = { activeItemIndex: nextIndex };
        }
      });
  }
}
