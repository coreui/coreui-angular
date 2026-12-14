import { A11yModule } from '@angular/cdk/a11y';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { DomPortal, DomPortalOutlet } from '@angular/cdk/portal';
import { isPlatformBrowser } from '@angular/common';
import {
  afterEveryRender,
  AfterViewInit,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  OnDestroy,
  OnInit,
  output,
  PLATFORM_ID,
  Renderer2,
  signal,
  untracked,
  viewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { BackdropService } from '../../backdrop/backdrop.service';
import { PageInertService } from '../../services/page-inert.service';
import { ThemeDirective } from '../../shared';
import { restoreFocus } from '../../shared/focus.utils';
import { afterTransitions } from '../../shared/transition.utils';
import { OffcanvasService } from '../offcanvas.service';

let nextId = 0;

@Component({
  selector: 'c-offcanvas',
  templateUrl: './offcanvas.component.html',
  styleUrls: ['./offcanvas.component.scss'],
  exportAs: 'cOffcanvas',
  imports: [A11yModule],
  hostDirectives: [{ directive: ThemeDirective, inputs: ['dark'] }],
  host: {
    '[attr.id]': 'id()',
    '[inert]': 'hostInert()',
    '[attr.role]': 'visible() ? role() : null',
    '[aria-modal]': 'modal() || null',
    '[attr.tabindex]': 'ariaHidden() ? null : tabIndex',
    '[class]': 'hostClasses()',
    '(document:keydown)': 'onKeyDownHandler($event)',
    '(window:resize)': 'onResizeHandler()'
  }
})
export class OffcanvasComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly #document = inject<Document>(DOCUMENT);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #renderer = inject(Renderer2);
  readonly #hostElement = inject(ElementRef);
  readonly #offcanvasService = inject(OffcanvasService);
  readonly #backdropService = inject(BackdropService);
  readonly #breakpointObserver = inject(BreakpointObserver);
  readonly #destroyRef = inject(DestroyRef);
  readonly #pageInert = inject(PageInertService);

  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  /**
   * Backdrop on the body while the offcanvas is open.
   * @returns boolean | 'static'
   * @default true
   */
  readonly backdrop = input<boolean | 'static'>(true);

  /**
   * Element to append the offcanvas to with `portal`: an HTML element or a function returning one.
   * @since 5.7.21
   * @returns Element | (() => Element | null) | null
   * @default document.body
   */
  readonly container = input<Element | (() => Element | null) | null>(this.#document.body);

  /**
   * Closes the offcanvas on the escape key, unless another handler prevented its default.
   * @returns boolean
   * @default true
   */
  readonly keyboard = input(true, { transform: booleanAttribute });

  /**
   * Offcanvas placement.
   * @returns string | 'start' | 'end' | 'top' | 'bottom'
   * @default 'start'
   */
  readonly placement = input<string | 'start' | 'end' | 'top' | 'bottom'>('start');

  /**
   * Renders the offcanvas through a portal.
   * @since 5.7.21
   * @returns boolean
   * @default false
   */
  readonly portal = input(false, { transform: booleanAttribute });

  /**
   * Hides content outside the viewport from the given breakpoint down.
   * @returns (boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl') | undefined
   * @default true
   * @since 4.3.10
   */
  readonly responsive = input<(boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl') | undefined>(true);

  /**
   * HTML id. `OffcanvasService` actions can target the offcanvas by it.
   * @returns string
   */
  readonly id = input(`offcanvas-${this.placement()}-${nextId++}`);

  /**
   * Role, rendered while the offcanvas is open.
   * @returns string
   * @default 'dialog'
   */
  readonly role = input<string>('dialog');

  /**
   * `aria-modal` attribute of the offcanvas.
   * @returns boolean
   * @default true
   * @deprecated 5.7.48. No replacement. An open panel with a backdrop always has `aria-modal`. Without a backdrop or in place it never has.
   */
  readonly ariaModal = input(true, { transform: booleanAttribute });

  #activeBackdrop!: HTMLDivElement;
  #backdropClickSubscription!: Subscription;
  #layoutChangeSubscription!: Subscription;
  #focusBeforeShow: HTMLElement | null = null;
  readonly #hidden = signal(true);
  #isShown = false;
  #shownAsPanel = false;
  #transitionWait?: object;
  #trigger: HTMLElement | null = null;
  readonly #inPlace = signal(false);

  /**
   * Body scrolling while the offcanvas is open. Changes apply while open.
   * @returns boolean
   * @default false
   */
  readonly scroll = input(false, { transform: booleanAttribute });

  /**
   * Offcanvas visibility.
   * @returns boolean
   * @default false
   */
  readonly visibleInput = input(false, { transform: booleanAttribute, alias: 'visible' });

  readonly visible = linkedSignal(this.visibleInput);

  protected readonly domPortal = new DomPortal(this.#hostElement.nativeElement);
  protected domPortalOutlet!: DomPortalOutlet;

  protected domPortalCleanup = () => {
    if (this.domPortalOutlet?.hasAttached()) {
      this.domPortalOutlet.detach();
    }
  };

  readonly #portalEffect = effect(() => {
    const visible = this.visible();
    const containerInput = this.container();
    const portalEnabled = this.portal();
    untracked(() => {
      if (!visible) {
        return;
      }
      const container = typeof containerInput === 'function' ? containerInput() : containerInput;
      this.domPortalCleanup();
      if (container && portalEnabled) {
        this.domPortalOutlet = new DomPortalOutlet(container);
        this.domPortalOutlet.attach(this.domPortal);
        // Re-inserting the host drops its computed style, so the show classes applied later in
        // this same cycle would have no starting point to animate from. Force a reflow to commit it.
        void this.#hostElement.nativeElement.offsetHeight;
      }
    });
  });

  readonly #afterEveryRenderFn = afterEveryRender({ read: () => this.#readPosition() });

  readonly visibleEffect = effect(() => {
    const visible = this.visible();
    untracked(() => {
      const wasShown = this.#isShown;
      this.animateStart(visible);
      if (visible) {
        if (!wasShown) {
          this.#focusBeforeShow = this.#document.activeElement as HTMLElement | null;
        }
        this.setFocus();
      } else {
        this.#pageInert.close(this);
        this.#shownAsPanel = false;
        this.#restoreFocus();
      }
      this.visibleChange?.emit(visible);
    });
  });

  readonly #pageInertEffect = effect(() => {
    const modal = this.modal();
    const panel = this.visible() && !this.#inPlace();
    untracked(() => {
      const host = this.#hostElement.nativeElement;
      if (modal) {
        this.#pageInert.unlayer(this);
        this.#pageInert.open(this, host, 2);
      } else {
        this.#pageInert.close(this);
        if (panel) {
          this.#pageInert.layer(this, host, 2);
        } else {
          this.#pageInert.unlayer(this);
        }
      }
    });
  });

  readonly #backdropEffect = effect(() => {
    const backdrop = this.visible() && this.backdrop();
    untracked(() => this.setBackdrop(backdrop));
  });

  readonly #scrollLockEffect = effect(() => {
    const visible = this.visible();
    const scroll = this.scroll();
    untracked(() => {
      if (!visible) {
        return;
      }
      if (scroll) {
        this.#backdropService.unlockScroll(this);
      } else {
        this.#backdropService.lockScroll(this);
      }
    });
  });

  readonly #layoutEffect = effect(() => {
    const breakpoint = this.visible() && this.responsiveBreakpoint;
    untracked(() => this.layoutChangeSubscribe(breakpoint));
  });

  /**
   * Emits on visible change.
   * @returns boolean
   */
  readonly visibleChange = output<boolean>();

  readonly hostClasses = computed(() => {
    const responsive = this.responsive();
    const placement = this.placement();
    const visible = this.visible();
    return {
      offcanvas: typeof responsive === 'boolean',
      [`offcanvas-${responsive}`]: typeof responsive !== 'boolean',
      [`offcanvas-${placement}`]: !!placement,
      show: visible
    } as Record<string, boolean>;
  });

  protected readonly modal = computed(() => this.visible() && !this.#inPlace() && this.backdrop() !== false);

  readonly ariaHidden = computed(() => {
    return this.visible() || this.#inPlace() ? null : true;
  });

  protected readonly hostInert = computed(() => {
    return this.#hidden() ? this.ariaHidden() : null;
  });

  get tabIndex(): string | null {
    return '-1';
  }

  get show(): boolean {
    return this.visible();
  }

  set show(value: boolean) {
    this.visible.set(value);
  }

  get responsiveBreakpoint(): string | false {
    const responsive = this.responsive();
    if (typeof responsive !== 'string') {
      return false;
    }
    const element: Element = this.#document.documentElement;
    const breakpointValue =
      this.#document.defaultView
        ?.getComputedStyle(element)
        ?.getPropertyValue(`--cui-breakpoint-${responsive.trim()}`) ?? false;
    return breakpointValue ? `${parseFloat(breakpointValue.trim()) - 0.02}px` : false;
  }

  animateStart(visible: boolean = this.visible()): void {
    const host = this.#hostElement.nativeElement;
    this.#isShown = visible;
    if (visible) {
      this.#hidden.set(false);
      this.#renderer.removeClass(host, 'hiding');
      this.#renderer.addClass(host, 'showing');
    } else {
      this.#renderer.removeClass(host, 'showing');
      if (this.#hidden()) {
        return;
      }
      this.#renderer.addClass(host, 'hiding');
    }
    const transitionWait = {};
    this.#transitionWait = transitionWait;
    afterTransitions(host).then(() => {
      if (this.#transitionWait !== transitionWait || this.visible() !== visible) {
        return;
      }
      if (visible) {
        this.#renderer.removeClass(host, 'showing');
      } else {
        this.#completeHide();
      }
    });
  }

  onKeyDownHandler(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      this.keyboard() &&
      this.visible() &&
      this.backdrop() !== 'static'
    ) {
      this.#offcanvasService.toggle({ show: false, id: this.id() });
    }
  }

  onResizeHandler(): void {
    this.#readPosition();
    if (this.visible() && this.#shownAsPanel && this.#inPlace()) {
      this.#offcanvasService.toggle({ show: false, id: this.id() });
    }
  }

  ngOnInit(): void {
    this.stateToggleSubscribe();
    setTimeout(() => {
      // hotfix to avoid offcanvas flicker on the first render
      this.#renderer.setStyle(this.#hostElement.nativeElement, 'display', 'flex');
    });
  }

  ngAfterViewInit(): void {
    this.#pageInert.bindsInert(this.#hostElement.nativeElement, this.content().nativeElement);
  }

  ngOnDestroy(): void {
    this.#pageInert.close(this);
    this.#pageInert.unlayer(this);
    if (this.#trigger || this.#focusBeforeShow) {
      this.#restoreFocus();
    }
    this.#offcanvasService.toggle({ show: false, id: this.id() });
    this.#transitionWait = undefined;
    this.setBackdrop(false);
    this.#backdropService.unlockScroll(this);
    this.domPortalCleanup();
  }

  #completeHide(): void {
    this.#hidden.set(true);
    this.#renderer.removeClass(this.#hostElement.nativeElement, 'hiding');
    this.#backdropService.unlockScroll(this);
    this.domPortalCleanup();
  }

  #readPosition(): void {
    const position = this.#document.defaultView?.getComputedStyle(this.#hostElement.nativeElement).position;
    this.#inPlace.set(!!position && position !== 'fixed');
    if (position === 'fixed' && this.visible()) {
      this.#shownAsPanel = true;
    }
  }

  setFocus(): void {
    if (isPlatformBrowser(this.#platformId)) {
      setTimeout(() => this.#hostElement.nativeElement.focus());
    }
  }

  #restoreFocus(): void {
    const candidates = [this.#trigger, this.#focusBeforeShow];
    this.#trigger = null;
    this.#focusBeforeShow = null;
    if (isPlatformBrowser(this.#platformId)) {
      restoreFocus(this.#hostElement.nativeElement, candidates);
    }
  }

  private stateToggleSubscribe(): void {
    this.#offcanvasService.offcanvasState$.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe((action) => {
      if (this === action.offcanvas || this.id() === action.id) {
        if ('show' in action) {
          const visible = this.visible();
          const show = action?.show === 'toggle' ? !visible : !!action.show;
          if (show && !visible) {
            this.#trigger = action.trigger ?? null;
          }
          this.visible.set(show);
        }
      }
    });
  }

  private backdropClickSubscribe(subscribe: boolean = true): void {
    this.#backdropClickSubscription?.unsubscribe();
    if (subscribe) {
      this.#backdropClickSubscription = this.#backdropService.backdropClick$
        .pipe(takeUntilDestroyed(this.#destroyRef))
        .subscribe((clicked) => {
          this.#offcanvasService.toggle({ show: !clicked, id: this.id() });
        });
    }
  }

  protected setBackdrop(setBackdrop: boolean | 'static'): void {
    if (!setBackdrop) {
      this.#activeBackdrop = this.#backdropService.clearBackdrop(this.#activeBackdrop);
    } else if (!this.#activeBackdrop) {
      this.#activeBackdrop = this.#backdropService.setBackdrop('offcanvas');
    }
    this.backdropClickSubscribe(setBackdrop === true);
  }

  private layoutChangeSubscribe(breakpoint: string | false): void {
    this.#layoutChangeSubscription?.unsubscribe();
    if (!breakpoint) {
      return;
    }

    const layoutChanges = this.#breakpointObserver.observe([`(max-width: ${breakpoint})`]);

    this.#layoutChangeSubscription = layoutChanges
      .pipe(
        filter((breakpointState) => !breakpointState.matches),
        takeUntilDestroyed(this.#destroyRef)
      )
      .subscribe((breakpointState: BreakpointState) => {
        this.visible.set(breakpointState.matches);
      });
  }
}
