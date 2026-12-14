import {
  AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectorRef,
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
  Renderer2,
  signal,
  ViewEncapsulation
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { skipWhile } from 'rxjs';

import { Colors } from '../../coreui.types';
import { PageInertService } from '../../services/page-inert.service';
import { afterTransitions } from '../../shared/transition.utils';
import { ToasterService } from '../toaster/toaster.service';
import { TToasterPlacement } from '../toaster/toaster.component';
import { ToastContentComponent } from './toast-content.component';

@Component({
  selector: 'c-toast',
  template: `
    <c-toast-content>
      <ng-content />
    </c-toast-content>
  `,
  styleUrls: ['./toast.component.scss'],
  exportAs: 'cToast',
  host: {
    class: 'toast',
    '[attr.role]': 'role() || null',
    '[aria-atomic]': 'visible || null',
    '[class]': 'hostClasses()',
    '[inert]': '!visible || null',
    '(animate.enter)': 'handleEnter($event)',
    '(animate.leave)': 'handleLeave($event)',
    '(mouseover)': 'clearTimer()',
    '(mouseout)': 'setTimer()'
  },
  encapsulation: ViewEncapsulation.None,
  imports: [ToastContentComponent]
})
export class ToastComponent implements OnInit, OnDestroy {
  readonly destroyRef = inject(DestroyRef);
  readonly changeDetectorRef = inject(ChangeDetectorRef);
  readonly hostElement = inject(ElementRef);
  readonly renderer = inject(Renderer2);
  readonly toasterService = inject(ToasterService);
  readonly #pageInert = inject(PageInertService);

  /**
   * Toast created by `ToasterComponent.addToast()`, not declared in the template.
   * @returns boolean
   */
  readonly dynamic = input<boolean>();

  /**
   * Placement within the toaster. Set by `ToasterComponent`.
   * @returns TToasterPlacement
   */
  readonly placementInput = input<TToasterPlacement>(undefined, { alias: 'placement' });

  get placement() {
    return this.placementInput();
  }

  /**
   * Hides the toast automatically.
   * @returns boolean
   */
  readonly autohide = input(true);

  /**
   * Themed color of the component.
   * @returns Colors
   */
  readonly color = input<Colors>('');

  /**
   * Delay hiding the toast (ms).
   * @returns number
   */
  readonly delay = input(5000, { transform: numberAttribute });

  /**
   * Fade transition.
   * @returns boolean
   */
  readonly fade = input(true);

  /**
   * ARIA role attribute.
   * @returns string
   */
  readonly role = input('alert');

  /**
   * Visibility of the component.
   * @returns boolean
   */
  readonly visibleInput = input(false, { transform: booleanAttribute, alias: 'visible' });

  readonly #visible = linkedSignal(this.visibleInput);

  readonly #visible$ = toObservable(this.#visible);

  readonly #visibleEffect = effect(() => {
    const visible = this.#visible();
    visible ? this.setTimer() : this.clearTimer();
    this.changeDetectorRef.markForCheck();
  });

  set visible(value: boolean) {
    this.#visible.set(value);
  }

  get visible(): boolean {
    return this.#visible();
  }

  /**
   * @ignore
   */
  readonly index = input(0, { transform: numberAttribute });

  /**
   * Emits on visibility change.
   * @returns boolean
   */
  readonly visibleChange = output<boolean>();

  /**
   * Emits on timer tick.
   * @returns number
   */
  readonly timer = output<number>();

  private timerId: ReturnType<typeof setTimeout> | undefined;
  private clockId: ReturnType<typeof setInterval> | undefined;
  private clockTimerId: ReturnType<typeof setTimeout> | undefined;

  private _clock!: number;

  get clock(): number {
    return this._clock;
  }

  set clock(value) {
    this._clock = value;
    this.timer?.emit(this._clock);
    this.changeDetectorRef.markForCheck();
  }

  readonly hostClasses = computed(() => {
    const color = this.color();
    return {
      toast: true,
      show: this.#visible() && this.#rendered(),
      [`text-bg-${color}`]: !!color,
      // [`bg-${color}`]: !!color,
      'border-0': !!color,
      fade: this.fade()
    } as Record<string, boolean>;
  });

  ngOnInit(): void {
    this.#pageInert.bindsInert(this.hostElement.nativeElement);
    if (this.visible) {
      this.toasterService.setState({
        toast: this,
        show: this.visible,
        placement: this.placement
      });
      this.clearTimer();
      this.setTimer();
    }

    // skip the first emission if the initial value is false to prevent emitting visibleChange on init
    this.#visible$
      .pipe(
        skipWhile((value, index) => !value && index === 0),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((visible) => {
        this.visibleChange.emit(visible);
      });
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  setTimer(): void {
    this.clearTimer();
    if (this.autohide() && this.visible) {
      this.timerId = this.delay() > 0 ? setTimeout(() => this.onClose(), this.delay()) : undefined;
      this.setClock();
    }
  }

  clearTimer(): void {
    this.clearClock();
    clearTimeout(this.timerId);
    this.timerId = undefined;
  }

  onClose(): void {
    this.clearTimer();
    this.toasterService.setState({
      toast: this,
      show: false,
      placement: this.placement
    });
  }

  setClock(): void {
    this.clearClock();
    this.clock = 0;
    this.clockId = setInterval(() => {
      this.clock += 1;
      this.changeDetectorRef.markForCheck();
    }, 1000);
    this.clockTimerId = setTimeout(() => {
      this.clearClock();
    }, this.delay());
  }

  clearClock(): void {
    clearTimeout(this.clockTimerId);
    clearInterval(this.clockId);
    this.clockId = undefined;
  }

  readonly #rendered = signal(false);

  protected handleEnter($event: AnimationCallbackEvent) {
    // Check if the component is inserted dynamically / conditionally - the class '.ng-star-inserted' is added to the host element.
    // If the class is present, set the visible state true to trigger the animation.
    const inserted = this.hostElement.nativeElement.classList.contains('ng-star-inserted');
    if (inserted) {
      this.#visible.set(true);
    }
    setTimeout(() => {
      this.#rendered.set(true);
    });
  }

  protected handleLeave($event: AnimationCallbackEvent) {
    this.#visible.set(false);
    // component is destroyed already, remove the class
    this.renderer.removeClass(this.hostElement.nativeElement, 'show');
    afterTransitions(this.hostElement.nativeElement).then(() => $event.animationComplete());
  }
}
