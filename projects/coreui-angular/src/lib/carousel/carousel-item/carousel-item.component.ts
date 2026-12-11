import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  OnInit,
  PLATFORM_ID,
  signal,
  untracked
} from '@angular/core';
import { isPlatformServer } from '@angular/common';

import { CarouselService } from '../carousel.service';
import { runningTransitions } from '../../shared/transition.utils';
import getTransitionDurationFromElement from '../../utilities/getTransitionDurationFromElement';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'c-carousel-item',
  template: `
    <!--    @if (this.activeClass() || (this.orderClassName() && this.directionClassName())) {-->
    <ng-content />
    <!--    }-->
  `,
  exportAs: 'cCarouselItem',
  host: {
    class: 'carousel-item',
    '[class]': 'hostClasses()',
    '[attr.role]': 'role()',
    '[style.transition]': 'transitionOverride()'
  }
})
export class CarouselItemComponent implements OnInit {
  readonly #elementRef = inject(ElementRef<HTMLElement>);
  readonly #destroyRef = inject(DestroyRef);
  readonly #carouselService = inject(CarouselService);
  readonly #isServer = isPlatformServer(inject(PLATFORM_ID));

  #timeoutId?: ReturnType<typeof setTimeout> | undefined;
  #rafId?: ReturnType<typeof requestAnimationFrame> | undefined;

  index?: number;

  /**
   * @ignore
   */
  readonly activeInput = input(false, { transform: booleanAttribute, alias: 'active' });

  readonly active = linkedSignal(this.activeInput);

  /**
   * Time delay before cycling to the next item. If -1, uses carousel interval value.
   * @returns number
   * @default -1
   */
  readonly interval = input<number>(-1);

  /**
   * Carousel item role.
   * @returns string
   * @default 'group'
   */
  readonly role = input('group');

  ngOnInit(): void {
    this.#carouselService.carouselIndex$.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe((nextIndex) => {
      if ('active' in nextIndex) {
        if (!this.#isServer && !this.#settled() && this.#timeoutId === undefined) {
          this.#timeoutId = setTimeout(() => {
            this.#settled.set(true);
            this.#timeoutId = undefined;
          }, 500);
        }
        this.prevActive.set(this.active());
        this.active.set(nextIndex.active === this.index);
      }
    });

    // Clean up timeout on destroy
    this.#destroyRef.onDestroy(() => {
      if (this.#timeoutId !== undefined) {
        clearTimeout(this.#timeoutId);
      }
      if (this.#rafId !== undefined) {
        cancelAnimationFrame(this.#rafId);
      }
    });
  }

  readonly #settled = signal(false);

  protected readonly transitionOverride = computed(() =>
    this.#settled() && this.#carouselService.animate() ? null : '1ms'
  );

  protected readonly hostClasses = computed(() => {
    const order = this.orderClassName();
    const direction = this.directionClassName();
    return {
      active: this.activeClass(),
      [`${order}`]: !!order,
      [`${direction}`]: !!direction,
      'd-none': !this.activeClass() && !order && !direction
    };
  });

  readonly prevActive = signal(false);
  readonly activeClass = signal(false);
  readonly orderClassName = signal<string>('');
  readonly directionClassName = signal<string>('');

  readonly #activeEffect = effect((OnCleanup) => {
    const active = this.active();
    const prevActive = untracked(this.prevActive);
    const direction = this.#carouselService.state?.direction;
    const host: HTMLElement = this.#elementRef.nativeElement;

    this.activeClass.set(prevActive);

    if (active) {
      this.orderClassName.set(`carousel-item-${direction}`);
    }

    const finishChange = () => {
      if (active) {
        this.#carouselService.animating.set(false);
      }
      this.directionClassName.set('');
      this.orderClassName.set('');
      this.activeClass.set(active);
    };

    const handleTransitionStart = ({ target }: TransitionEvent) => {
      if (active && target === host) {
        this.#carouselService.animating.set(true);
      }
    };

    const handleTransitionEnd = ({ target }: TransitionEvent) => {
      if (target === host) {
        finishChange();
      }
    };

    let transitionRan = false;

    const handleTransitionRun = ({ target }: TransitionEvent) => {
      if (target === host) {
        transitionRan = true;
      }
    };

    const handleTransitionCancel = ({ target }: TransitionEvent) => {
      if (target === host && transitionRan && !runningTransitions(host).length) {
        finishChange();
      }
    };

    if (prevActive || active) {
      if (this.#rafId) {
        cancelAnimationFrame(this.#rafId);
      }

      this.#rafId = requestAnimationFrame(() => {
        this.#rafId = undefined;
        if (!getTransitionDurationFromElement(host)) {
          finishChange();
          return;
        }
        //  reflow is necessary to proper transition
        void host.offsetHeight;
        this.directionClassName.set(`carousel-item-${direction === 'next' ? 'start' : 'end'}`);
      });
    }

    host.addEventListener('transitionrun', handleTransitionRun);
    host.addEventListener('transitionstart', handleTransitionStart);
    host.addEventListener('transitionend', handleTransitionEnd);
    host.addEventListener('transitioncancel', handleTransitionCancel);

    OnCleanup(() => {
      host.removeEventListener('transitionrun', handleTransitionRun);
      host.removeEventListener('transitionstart', handleTransitionStart);
      host.removeEventListener('transitionend', handleTransitionEnd);
      host.removeEventListener('transitioncancel', handleTransitionCancel);
    });
  });
}
