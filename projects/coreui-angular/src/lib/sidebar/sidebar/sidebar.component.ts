import {
  booleanAttribute,
  Component,
  computed,
  DOCUMENT,
  effect,
  inject,
  input,
  linkedSignal,
  OnDestroy,
  OnInit,
  output,
  Renderer2,
  signal,
  untracked
} from '@angular/core';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Subscription } from 'rxjs';

import { BackdropService } from '../../backdrop/backdrop.service';
import { ISidebarAction, SidebarService } from '../sidebar.service';

@Component({
  selector: 'c-sidebar',
  exportAs: 'cSidebar',
  template: '<ng-content />',
  host: {
    class: 'sidebar',
    '[class]': 'hostClasses()',
    '[attr.id]': 'id()',
    '[inert]': '!visible || null'
  }
})
export class SidebarComponent implements OnDestroy, OnInit {
  readonly #document = inject<Document>(DOCUMENT);
  readonly #renderer = inject(Renderer2);
  readonly #breakpointObserver = inject(BreakpointObserver);
  readonly #sidebarService = inject(SidebarService);
  readonly #backdropService = inject(BackdropService);

  #backdrop?: HTMLDivElement;
  #backdropClickUnlisten?: () => void;
  #desktopVisible = false;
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
   * Sets if the color of text should be colored for a light or dark background.
   * @returns 'dark' | 'light'
   */
  readonly colorScheme = input<'dark' | 'light'>();

  /**
   * Sets html attribute id.
   * @returns string
   */
  readonly id = input<string>();

  /**
   * Make sidebar narrow.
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
   * Set sidebar to overlaid variant.
   * @returns boolean
   * @default false
   */
  readonly overlaid = input(false, { transform: booleanAttribute });

  /**
   * Components placement, there’s no default placement.
   * @returns 'start' | 'end'
   */
  readonly placement = input<'start' | 'end'>();

  /**
   * Place sidebar in non-static positions.
   * @returns 'fixed' | 'sticky'
   * @default 'fixed'
   */
  readonly position = input<'fixed' | 'sticky'>('fixed');

  /**
   * Size the component small, large, or extra large.
   * @returns 'sm' | 'lg' | 'xl'
   */
  readonly size = input<'sm' | 'lg' | 'xl'>();

  /**
   * Expand narrowed sidebar on hover.
   * @returns boolean
   * @default false
   */
  readonly unfoldableInput = input(false, { transform: booleanAttribute, alias: 'unfoldable' });

  readonly unfoldable = linkedSignal({
    source: this.unfoldableInput,
    computation: (value) => value
  });

  /**
   * Toggle the visibility of sidebar component.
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
        this.visibleChange?.emit(visible);
      }
    });
  });

  readonly #backdropEffect = effect(() => {
    const open = this.#mobile() && this.#visible();
    untracked(() => this.#setBackdrop(open));
  });

  set visible(value: boolean) {
    this.#apply({ visible: value });
  }

  get visible() {
    return this.#visible();
  }

  /**
   * Event emitted when the sidebar changes its own visibility (toggler, backdrop click, breakpoint, setters, `SidebarService`).
   * Not emitted for `[visible]` changes by the page or for the start value.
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
    this.setInitialState();
    this.stateToggleSubscribe();
    this.layoutChangeSubscribe();
  }

  ngOnDestroy(): void {
    this.stateToggleSubscribe(false);
    this.layoutChangeSubscribe(false);
    this.#setBackdrop(false);
    this.#sidebarService.release(this);
  }

  setInitialState(): void {
    this.#sidebarService.toggle({
      narrow: this.#narrow(),
      visible: this.#visible(),
      unfoldable: this.unfoldable(),
      sidebar: this
    });
  }

  #apply({ narrow, toggle, unfoldable, visible }: ISidebarAction): void {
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
