import {
  AfterContentInit,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  OnDestroy,
  OnInit,
  output,
  signal,
  untracked
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, fromEvent, merge } from 'rxjs';
import { filter, map, switchMap, take, takeUntil } from 'rxjs/operators';

import { IntersectionService } from '../../services';

import { Triggers } from '../../coreui.types';
import { ThemeDirective } from '../../shared/theme.directive';
import { CarouselService } from '../carousel.service';
import { CarouselConfig } from '../carousel.config';

@Component({
  selector: 'c-carousel',
  template: '<ng-content />',
  styleUrls: ['./carousel.component.scss'],
  providers: [CarouselService],
  hostDirectives: [{ directive: ThemeDirective, inputs: ['dark'] }],
  exportAs: 'cCarousel',
  host: {
    class: 'carousel slide',
    '[class.carousel-fade]': 'transition() === "crossfade" && animate()',
    '(mouseenter)': 'hovered.set(true)',
    '(mouseleave)': 'hovered.set(false)',
    '(focusin)': 'focusWithin.set(true)',
    '(focusout)': 'focusWithin.set(false)',
    '(focus)': 'focused.set(true)',
    '(blur)': 'focused.set(false)'
  }
})
export class CarouselComponent implements OnInit, OnDestroy, AfterContentInit {
  private config = inject<CarouselConfig>(CarouselConfig);

  readonly #hostElement = inject(ElementRef);
  readonly #carouselService = inject(CarouselService);
  readonly #intersectionService = inject(IntersectionService);

  constructor() {
    this.loadConfig();
    this.#carouselService.animate = this.animate.asReadonly();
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
   * Animates the change of the active item, slide or crossfade. When false, items change without animation.
   * @returns boolean
   * @default true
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

  protected readonly hovered = signal(false);
  protected readonly focusWithin = signal(false);
  protected readonly focused = signal(false);

  readonly #paused = computed(() => {
    const pause = this.pause();
    const triggers: string[] = !pause ? [] : Array.isArray(pause) ? pause : pause.split(' ');
    return (
      (triggers.includes('hover') && this.hovered()) ||
      (triggers.includes('focusin') && this.focusWithin()) ||
      (triggers.includes('focus') && this.focused())
    );
  });

  readonly #pauseEffect = effect(() => {
    const paused = this.#paused();
    untracked(() => (paused ? this.resetTimer() : this.setTimer()));
  });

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
  }

  ngAfterContentInit(): void {
    this.intersectionServiceSubscribe();
    this.#carouselService.state = {
      activeItemIndex: this.activeIndex(),
      interval: this.interval(),
      transition: this.transition()
    };
    this.swipeSubscribe();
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
    this.#intersectionService
      .observe(this.#hostElement)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe((isIntersecting) => {
        this.visible = isIntersecting;
        isIntersecting ? this.setTimer() : this.resetTimer();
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
