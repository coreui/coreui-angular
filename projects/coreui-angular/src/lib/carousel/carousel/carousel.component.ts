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
import { isReplayedEvent } from '../../shared/event.utils';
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
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'onFocusOut($event)',
    '(keydown)': 'onKeyDown($event)'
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
    this.#carouselService.interval = this.interval.asReadonly();
    this.#carouselService.pausedByFocus = this.#pausedByFocus;
  }

  loadConfig() {
    this.activeIndex.update((activeIndex) => this.config?.activeIndex ?? activeIndex);
    this.animate.update((animate) => (animate === false ? animate : (this.config?.animate ?? animate)));
    this.direction.update((direction) => this.config?.direction ?? direction);
    this.interval.update((interval) => this.config?.interval ?? interval);
  }

  /**
   * Index of the active item. A later change goes to that item after a running transition.
   * Items that register on an empty carousel start on the last value set while it was empty, else on the first item.
   * An index out of range or not an integer gives the first item at the start and is ignored later.
   * @returns number
   * @default 0
   */
  readonly activeIndexInput = input(0, { alias: 'activeIndex', transform: numberAttribute });

  readonly activeIndex = linkedSignal({
    source: this.activeIndexInput,
    computation: (value: number) => value
  });

  readonly #requestedIndex = linkedSignal<number, number | null>({
    source: this.activeIndexInput,
    computation: (index, previous) => (previous ? index : null)
  });

  readonly #requestEffect = effect(() => {
    const index = this.#requestedIndex();
    if (index === null || this.#carouselService.animating()) {
      return;
    }
    untracked(() => {
      this.#requestedIndex.set(null);
      this.#carouselService.to(index);
    });
  });

  /**
   * Animates the item change (slide or crossfade). `false`: no animation.
   * @returns boolean
   * @default true
   */
  readonly animateInput = input<boolean>(true, { alias: 'animate' });

  readonly animate = linkedSignal(this.animateInput);

  /**
   * Direction of the carousel.
   * @returns 'next' | 'prev'
   */
  readonly directionInput = input<'next' | 'prev'>('next', { alias: 'direction' });

  readonly direction = linkedSignal({
    source: this.directionInput,
    computation: (value: 'next' | 'prev') => value
  });

  /**
   * Delay between automatic item changes. `-1`: only items with their own `interval` cycle.
   * @returns number
   * @default -1
   */
  readonly intervalInput = input(-1, { alias: 'interval', transform: numberAttribute });

  readonly interval = linkedSignal(this.intervalInput);

  /**
   * Pauses autoplay. `'hover'`: pointer over the carousel. `'focusin'` or `'focus'`: keyboard focus on or inside it
   * (`:focus-visible` or a key press). `'click'` does not pause, `false` never pauses.
   * A slide change restarts autoplay. A change of the item list does not start it while paused.
   * @returns Triggers | Triggers[] | false
   * @default ['hover', 'focusin']
   */
  readonly pause = input<Triggers | Triggers[] | false>(['hover', 'focusin']);

  protected readonly hovered = signal(false);
  protected readonly keyboardFocusWithin = signal(false);
  readonly #visible = signal(true);

  readonly #pauseTriggers = computed(() => {
    const pause = this.pause();
    return !pause ? [] : Array.isArray(pause) ? pause : pause.split(' ');
  });

  readonly #pausedByFocus = computed(
    () =>
      this.keyboardFocusWithin() &&
      this.#pauseTriggers().some((trigger) => trigger === 'focus' || trigger === 'focusin')
  );

  readonly #cycleEffect = effect(() => {
    const paused = this.#isPaused();
    this.interval();
    this.#visible();
    this.direction();
    untracked(() => (paused ? this.resetTimer() : this.setTimer()));
  });

  /**
   * Supports left/right swipe on touchscreens.
   * @returns boolean
   * @default true
   */
  readonly touch = input<boolean>(true);

  /**
   * Transition type.
   * @returns 'slide' | 'crossfade'
   * @default 'slide'
   */
  readonly transition = input<'slide' | 'crossfade'>('slide');

  /**
   * Cycles continuously instead of stopping at the ends.
   * @returns boolean
   * @default true
   */
  readonly wrap = input<boolean>(true);

  /**
   * Emits on item change.
   * @returns number
   */
  readonly itemChange = output<number>();

  private timerId: ReturnType<typeof setTimeout> | undefined;
  readonly #destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.carouselServiceSubscribe();
  }

  ngOnDestroy(): void {
    this.resetTimer();
  }

  ngAfterContentInit(): void {
    this.intersectionServiceSubscribe();
    this.#carouselService.state = { transition: this.transition() };
    this.#carouselService.start(this.activeIndex());
    this.swipeSubscribe();
  }

  protected onFocusIn(event: FocusEvent): void {
    const target = isReplayedEvent(event) ? event.target : event.composedPath()[0];
    this.keyboardFocusWithin.set(target instanceof Element && target.matches(':focus-visible'));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (!event.altKey && !event.ctrlKey && !event.metaKey && this.#hostElement.nativeElement.matches(':focus-within')) {
      this.keyboardFocusWithin.set(true);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (!(next instanceof Node && this.#hostElement.nativeElement.contains(next))) {
      this.keyboardFocusWithin.set(false);
    }
  }

  set visible(value) {
    this.#visible.set(value);
  }

  get visible() {
    return this.#visible();
  }

  setTimer(): void {
    this.resetTimer();
    const { activeItemIndex = -1, items = [] } = this.#carouselService.state;
    const itemInterval = items[activeItemIndex]?.interval() ?? 0;
    const interval = itemInterval > 0 ? itemInterval : this.interval();
    const direction = this.direction();
    if (interval > 0 && items.length && this.#visible() && !this.#stopsAtEnd(direction)) {
      this.timerId = setTimeout(() => {
        if (!this.#stopsAtEnd(direction)) {
          this.#carouselService.state = { activeItemIndex: this.#carouselService.direction(direction) };
        }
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
        if (!nextItem.listChange || !this.#isPaused()) {
          this.setTimer();
        }
      }
    });
  }

  #stopsAtEnd(direction: 'next' | 'prev'): boolean {
    const { activeItemIndex = -1, items = [] } = this.#carouselService.state;
    return !this.wrap() && activeItemIndex === (direction === 'next' ? items.length - 1 : 0);
  }

  #isPaused(): boolean {
    const hovered = this.#pauseTriggers().includes('hover') && this.hovered();
    return this.#pausedByFocus() || hovered;
  }

  private intersectionServiceSubscribe(): void {
    this.#intersectionService
      .observe(this.#hostElement)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe((isIntersecting) => this.#visible.set(isIntersecting));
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
        if (!this.touch()) {
          return;
        }
        const distanceX = touchstart.touches?.[0]?.clientX - touchend.changedTouches?.[0]?.clientX || 0;
        if (Math.abs(distanceX) > 0.3 * carouselElement.clientWidth) {
          this.#carouselService.slide(distanceX > 0 ? 'next' : 'prev');
        }
      });
  }
}
