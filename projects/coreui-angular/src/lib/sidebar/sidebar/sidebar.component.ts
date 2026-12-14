import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  OnDestroy,
  OnInit,
  output,
  Renderer2,
  signal,
  untracked
} from '@angular/core';
import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Subscription } from 'rxjs';

import { BackdropService } from '../../backdrop/backdrop.service';
import { isReplayedEvent } from '../../shared/event.utils';
import { restoreFocus } from '../../shared/focus.utils';
import { PageInertService } from '../../services/page-inert.service';
import { ISidebarAction, SidebarService } from '../sidebar.service';

@Component({
  selector: 'c-sidebar',
  exportAs: 'cSidebar',
  template: '<ng-content />',
  styles: ':host:focus { outline: 0; }',
  host: {
    class: 'sidebar',
    '[class]': 'hostClasses()',
    '[attr.aria-label]': 'drawer() ? ariaLabel() || "Sidebar" : null',
    '[attr.aria-modal]': 'drawer() || null',
    '[attr.id]': 'id()',
    '[attr.role]': 'drawer() ? "dialog" : null',
    '[attr.tabindex]': 'drawer() ? -1 : null',
    '[inert]': '!visible || null',
    '(keydown)': 'onKeydown($event)'
  }
})
export class SidebarComponent implements OnDestroy, OnInit {
  readonly #document = inject<Document>(DOCUMENT);
  readonly #renderer = inject(Renderer2);
  readonly #breakpointObserver = inject(BreakpointObserver);
  readonly #sidebarService = inject(SidebarService);
  readonly #backdropService = inject(BackdropService);
  readonly #focusTrapFactory = inject(FocusTrapFactory);
  readonly #pageInert = inject(PageInertService);
  readonly #hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);

  #backdrop?: HTMLDivElement;
  #backdropClickUnlisten?: () => void;
  #desktopVisible = false;
  #focusBeforeDrawer: HTMLElement | null = null;
  #focusTrap?: FocusTrap;
  #trigger: HTMLElement | null = null;
  readonly #mobile = signal(false);
  #layoutChangeSubscription!: Subscription;
  #stateToggleSubscription!: Subscription;

  readonly state = linkedSignal<ISidebarAction>(
    () => ({
      sidebar: this,
      mobile: this.#mobile(),
      narrow: this.#narrow(),
      unfoldable: this.unfoldable(),
      visible: this.#visible()
    }),
    { set: (action) => this.#apply(action) }
  );

  /**
   * Accessible name of the drawer below the mobile breakpoint.
   * @returns string
   * @default 'Sidebar'
   * @since 5.7.47
   */
  readonly ariaLabel = input<string | null | undefined>(undefined, { alias: 'aria-label' });

  /**
   * Text colored for a light or dark background.
   * @returns 'dark' | 'light'
   */
  readonly colorScheme = input<'dark' | 'light'>();

  /**
   * HTML id attribute.
   * @returns string
   */
  readonly id = input<string>();

  /**
   * Narrows the sidebar.
   * @returns boolean
   * @default false
   */
  readonly narrowInput = input(false, { transform: booleanAttribute, alias: 'narrow' });

  readonly #narrow = linkedSignal(this.narrowInput);

  set narrow(value) {
    this.#apply({ narrow: value });
  }

  get narrow() {
    return this.#narrow();
  }

  /**
   * Overlaid variant.
   * @returns boolean
   * @default false
   */
  readonly overlaid = input(false, { transform: booleanAttribute });

  /**
   * Placement of the component. No default.
   * @returns 'start' | 'end'
   */
  readonly placement = input<'start' | 'end'>();

  /**
   * Non-static position of the sidebar.
   * @returns 'fixed' | 'sticky'
   * @default 'fixed'
   */
  readonly position = input<'fixed' | 'sticky'>('fixed');

  /**
   * Size of the component.
   * @returns 'sm' | 'lg' | 'xl'
   */
  readonly size = input<'sm' | 'lg' | 'xl'>();

  /**
   * Expands the narrowed sidebar on hover.
   * @returns boolean
   * @default false
   */
  readonly unfoldableInput = input(false, { transform: booleanAttribute, alias: 'unfoldable' });

  readonly unfoldable = linkedSignal({
    source: this.unfoldableInput,
    computation: (value) => value
  });

  /**
   * Sidebar visibility.
   * @returns boolean
   * @default false
   */
  readonly visibleInput = input(false, { transform: booleanAttribute, alias: 'visible' });

  readonly #visible = linkedSignal(this.visibleInput);

  readonly #pageVisible = linkedSignal(this.visibleInput);

  readonly #visibleEffect = effect(() => {
    const visible = this.#visible();
    untracked(() => {
      if (visible !== this.#pageVisible()) {
        this.#pageVisible.set(visible);
        if (!visible) {
          this.#pageInert.close(this);
        }
        this.visibleChange?.emit(visible);
      }
    });
  });

  protected readonly drawer = computed(() => this.#mobile() && this.#visible());

  readonly #drawerEffect = effect(() => {
    const drawer = this.drawer();
    untracked(() => {
      this.#setBackdrop(drawer);
      this.#setDrawer(drawer);
    });
  });

  set visible(value: boolean) {
    this.#apply({ visible: value });
  }

  get visible() {
    return this.#visible();
  }

  /**
   * Emits when the sidebar changes its own visibility (toggler, backdrop click, breakpoint, setters, `SidebarService`).
   * Not on `[visible]` changes by the page or on the start value.
   * @returns boolean
   */
  readonly visibleChange = output<boolean>();

  set sidebarState(value: ISidebarAction) {
    this.#apply(value);
  }

  get sidebarState(): ISidebarAction {
    return { ...this.state() };
  }

  get getMobileBreakpoint(): string {
    const element: Element = this.#document.documentElement;
    const mobileBreakpoint =
      this.#document.defaultView?.getComputedStyle(element)?.getPropertyValue('--cui-mobile-breakpoint') ?? 'md';
    const breakpointValue =
      this.#document.defaultView
        ?.getComputedStyle(element)
        ?.getPropertyValue(`--cui-breakpoint-${mobileBreakpoint.trim()}`) ?? '768px';
    return `${parseFloat(breakpointValue.trim()) - 0.02}px`;
  }

  readonly hostClasses = computed(() => {
    const mobile = this.#mobile();
    const visible = this.#visible();
    const unfoldable = this.unfoldable();
    const placement = this.placement();
    const colorScheme = this.colorScheme();
    const size = this.size();
    return {
      sidebar: true,
      'sidebar-fixed': this.position() === 'fixed' && !mobile,
      'sidebar-narrow': this.#narrow() && !unfoldable,
      'sidebar-narrow-unfoldable': unfoldable,
      'sidebar-overlaid': this.overlaid(),
      [`sidebar-${placement}`]: !!placement,
      [`sidebar-${colorScheme}`]: !!colorScheme,
      [`sidebar-${size}`]: !!size,
      show: visible,
      hide: !visible
    };
  });

  ngOnInit(): void {
    this.#pageInert.bindsInert(this.#hostElement.nativeElement);
    this.setInitialState();
    this.stateToggleSubscribe();
    this.layoutChangeSubscribe();
  }

  ngOnDestroy(): void {
    this.stateToggleSubscribe(false);
    this.layoutChangeSubscribe(false);
    this.#setBackdrop(false);
    this.#closeDrawer(true);
    this.#focusTrap?.destroy();
    this.#sidebarService.release(this);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (isReplayedEvent(event)) {
      return;
    }
    const dialog = (event.target as Element | null)?.closest?.('[role="dialog"], [role="alertdialog"]');
    if (event.key === 'Escape' && !event.defaultPrevented && dialog === this.#hostElement.nativeElement) {
      event.preventDefault();
      this.#apply({ visible: false });
    }
  }

  setInitialState(): void {
    this.#sidebarService.toggle({
      narrow: this.#narrow(),
      visible: this.#visible(),
      unfoldable: this.unfoldable(),
      sidebar: this
    });
  }

  #apply({ narrow, toggle, trigger, unfoldable, visible }: ISidebarAction): void {
    untracked(() => {
      if (narrow !== undefined) {
        this.#narrow.set(narrow);
      }
      const nextUnfoldable = toggle === 'unfoldable' || unfoldable === 'toggle' ? !this.unfoldable() : unfoldable;
      if (nextUnfoldable !== undefined) {
        this.unfoldable.set(nextUnfoldable);
      }
      const nextVisible = toggle === 'visible' || visible === 'toggle' ? !this.#visible() : visible;
      if (nextVisible !== undefined) {
        if (trigger && nextVisible && this.#mobile() && !this.#visible()) {
          this.#trigger = trigger;
        }
        this.#visible.set(nextVisible);
      }
    });
  }

  #setBackdrop(open: boolean): void {
    if (open && !this.#backdrop) {
      this.#backdrop = this.#backdropService.setBackdrop('sidebar');
      this.#backdropClickUnlisten = this.#renderer.listen(this.#backdrop, 'click', () => {
        this.#sidebarService.toggle({ visible: false, sidebar: this });
      });
    } else if (!open && this.#backdrop) {
      this.#backdropClickUnlisten?.();
      this.#backdropClickUnlisten = undefined;
      this.#backdrop = this.#backdropService.clearBackdrop(this.#backdrop);
    }
  }

  #setDrawer(drawer: boolean): void {
    if (!drawer) {
      this.#closeDrawer(!this.#visible());
      return;
    }
    const host = this.#hostElement.nativeElement;
    this.#focusBeforeDrawer = this.#document.activeElement as HTMLElement | null;
    this.#focusTrap ??= this.#focusTrapFactory.create(host, true);
    this.#focusTrap.enabled = true;
    this.#focusTrap.attachAnchors();
    this.#pageInert.open(this, host, 1);
    afterNextRender({ write: () => host.focus({ preventScroll: true }) }, { injector: this.#injector });
  }

  #closeDrawer(returnFocus: boolean): void {
    if (!this.#focusTrap?.enabled) {
      return;
    }
    this.#focusTrap.enabled = false;
    this.#pageInert.close(this);
    if (returnFocus) {
      restoreFocus(this.#hostElement.nativeElement, [this.#trigger, this.#focusBeforeDrawer]);
    }
    this.#trigger = null;
    this.#focusBeforeDrawer = null;
  }

  private stateToggleSubscribe(subscribe: boolean = true): void {
    if (subscribe) {
      this.#stateToggleSubscription = this.#sidebarService.sidebarState$.subscribe((state) => {
        if (state.sidebar ? this === state.sidebar : this.id() === state.id) {
          this.#apply(state);
        }
      });
    } else {
      this.#stateToggleSubscription?.unsubscribe();
    }
  }

  layoutChangeSubscribe(subscribe: boolean = true): void {
    const onMobile = `(max-width: ${this.getMobileBreakpoint})`;

    if (subscribe) {
      const layoutChanges = this.#breakpointObserver.observe([onMobile]);

      this.#layoutChangeSubscription = layoutChanges.subscribe((result: BreakpointState) => {
        const mobile = result.breakpoints[onMobile];
        if (mobile === this.#mobile()) {
          return;
        }
        if (mobile) {
          this.#desktopVisible = this.#visible();
        }
        this.#mobile.set(mobile);
        this.#apply({ visible: mobile ? false : this.#desktopVisible && !this.overlaid() });
      });
    } else {
      this.#layoutChangeSubscription?.unsubscribe();
    }
  }
}
