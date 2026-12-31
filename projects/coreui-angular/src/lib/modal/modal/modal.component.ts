import { A11yModule, CdkTrapFocus } from '@angular/cdk/a11y';
import { DomPortal, DomPortalOutlet } from '@angular/cdk/portal';
import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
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

import { IModalAction, ModalService } from '../modal.service';
import { BackdropService } from '../../backdrop/backdrop.service';
import { ModalContentComponent } from '../modal-content/modal-content.component';
import { ModalDialogComponent } from '../modal-dialog/modal-dialog.component';
import { restoreFocus } from '../../shared/focus.utils';
import { afterTransitions } from '../../shared/transition.utils';
import { PageInertService } from '../../services/page-inert.service';
import { UIDService } from '../../services/uid.service';

@Component({
  selector: 'c-modal',
  templateUrl: './modal.component.html',
  exportAs: 'cModal',
  imports: [ModalDialogComponent, ModalContentComponent, A11yModule],
  host: {
    class: 'modal',
    '[class]': 'hostClasses()',
    '[attr.role]': 'visible() ? role() : null',
    '[inert]': 'ariaHidden()',
    '[attr.id]': 'attrId()',
    '[aria-modal]': 'ariaModal()',
    '[attr.tabindex]': '-1',
    '(mousedown)': 'onMouseDownHandler($event)',
    '(click)': 'onClickHandler($event)',
    '(document:keydown)': 'onKeyDownHandler($event)'
  }
})
export class ModalComponent implements OnInit, OnDestroy, AfterViewInit {
  readonly #document = inject<Document>(DOCUMENT);
  readonly #renderer = inject(Renderer2);
  readonly #hostElement = inject(ElementRef);
  readonly #modalService = inject(ModalService);
  readonly #backdropService = inject(BackdropService);
  readonly #pageInert = inject(PageInertService);

  readonly #destroyRef = inject(DestroyRef);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #generatedId = inject(UIDService).getUID('modal');

  /**
   * Alignment of the modal on the screen.
   * @returns {'top' | 'center'}
   * @default 'top'
   */
  readonly alignment = input<'top' | 'center'>('top');

  /**
   * Backdrop on the body while the modal is open.
   * @returns boolean | 'static'
   * @default true
   */
  readonly backdrop = input<boolean | 'static'>(true);

  /**
   * Element to append the modal to with `portal`: an HTML element or a function returning one.
   * @since 5.7.20
   * @returns Element | (() => Element | null) | null
   * @default document.body
   */
  readonly container = input<Element | (() => Element | null) | null>(this.#document.body);

  /**
   * Moves focus into the modal when shown and keeps it there while open.
   * @since 5.7.42
   * @returns boolean
   * @default true
   */
  readonly focus = input(true, { transform: booleanAttribute });

  /**
   * Covers the entire viewport.
   * @returns {boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'}
   * @default undefined
   */
  readonly fullscreen = input<boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'>();

  /**
   * Closes the modal on the escape key, unless another handler prevented its default.
   * @returns boolean
   * @default true
   */
  readonly keyboard = input(true, { transform: booleanAttribute });

  /**
   * HTML id, used to toggle the modal by id. Without it, the `id` property holds a generated id, not rendered.
   * @returns string
   */
  readonly attrId = input<string>(undefined, { alias: 'id' });

  get id() {
    return this.attrId() || this.#generatedId;
  }

  /**
   * Renders the modal through a portal.
   * @since 5.7.20
   * @returns boolean
   * @default false
   */
  readonly portal = input(false, { transform: booleanAttribute });

  /**
   * Size of the component.
   * @returns {'sm' | 'lg' | 'xl' | 'xxl'}
   * @default undefined
   */
  readonly size = input<'sm' | 'lg' | 'xl' | 'xxl'>();

  /**
   * Fade animation. `false`: the modal simply appears instead of fading in.
   */
  readonly transition = input(true, { transform: booleanAttribute });

  /**
   * Role of the modal.
   * @returns string
   * @default 'dialog'
   */
  readonly role = input('dialog');

  /**
   * `aria-modal` attribute of the modal.
   * @returns boolean
   * @default false
   * @deprecated 5.7.47. No replacement. A shown modal always has `aria-modal`.
   */
  readonly ariaModalInput = input(false, { transform: booleanAttribute, alias: 'ariaModal' });

  readonly ariaModal = computed(() => {
    return this.visible() || this.ariaModalInput() ? true : null;
  });

  /**
   * Scrollable modal body.
   * @returns boolean
   * @default false
   */
  readonly scrollable = input(false, { transform: booleanAttribute });

  /**
   * Modal visibility.
   * @returns boolean
   * @default false
   */
  readonly visibleInput = input(false, { transform: booleanAttribute, alias: 'visible' });

  readonly visible = linkedSignal(this.visibleInput);

  /**
   * `true` from opening until the hide transition ends. Read-only.
   * Put content in `@if (modal.mounted())` to create it on open and destroy it once hidden.
   * @returns boolean
   * @since 5.7.50
   */
  readonly mounted = computed(() => this.visible() || !this.#hidden());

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
      }
    });
  });

  readonly #visibleInputEffect = effect(() => {
    const visible = this.visible();
    untracked(() => {
      this.animateStart();
      this.setBodyStyles(visible);
      this.setBackdrop(this.backdrop() !== false && visible);
      if (!visible) {
        this.#pageInert.close(this);
      }
      this.visibleChange?.emit(visible);
    });
  });

  #focusBeforeShow: HTMLElement | null = null;
  #openAction: IModalAction | null = null;
  #trigger: HTMLElement | null = null;

  readonly #visibleEffect = effect(() => {
    const visible = this.visible();
    const afterViewInit = this.#afterViewInit();
    untracked(() => {
      if (visible && afterViewInit) {
        this.#focusBeforeShow = this.#document.activeElement as HTMLElement | null;
        this.#pageInert.open(this, this.#hostElement.nativeElement, 3);
        if (this.focus() && isPlatformBrowser(this.#platformId)) {
          setTimeout(() => {
            if (!this.focusTrap()?.focusTrap.focusInitialElement()) {
              this.#hostElement.nativeElement.focus();
            }
          });
        }
      } else {
        this.#restoreFocus();
      }
    });
  });

  /**
   * Emits when a `backdrop="static"` modal stays open after a backdrop click, or the escape key with `keyboard` on.
   * @since 5.7.42
   */
  readonly closePrevented = output<void>();

  /**
   * Emits on visible change.
   * @returns boolean
   */
  readonly visibleChange = output<boolean>();

  readonly modalContentRef = viewChild('modalContentRef', { read: ElementRef });
  protected readonly focusTrap = viewChild(CdkTrapFocus);
  readonly modalDialogRef = viewChild.required(ModalDialogComponent, { read: ElementRef });

  readonly #hideEffect = afterRenderEffect({
    read: (onCleanup) => {
      if (this.visible() || untracked(this.#hidden)) {
        return;
      }
      let cancelled = false;
      onCleanup(() => (cancelled = true));
      Promise.all([
        afterTransitions(this.#hostElement.nativeElement),
        afterTransitions(this.modalDialogRef().nativeElement)
      ]).then(() => {
        if (!cancelled && !this.visible()) {
          this.#completeHide();
        }
      });
    }
  });

  #activeBackdrop!: any;
  readonly #hidden = signal(true);

  // private inBoundingClientRect!: boolean;

  readonly hostClasses = computed(() => {
    return {
      modal: true,
      fade: this.transition(),
      show: this.show
    } as Record<string, boolean>;
  });

  readonly ariaHidden = computed(() => {
    return this.visible() ? null : true;
  });

  get show(): boolean {
    return this.visible() && this.#show();
  }

  set show(value: boolean) {
    this.#show.set(value);
  }

  readonly #show = signal(false);

  animateStart() {
    if (this.visible()) {
      this.#hidden.set(false);
      this.#renderer.setStyle(this.#hostElement.nativeElement, 'display', 'block');
    } else if (!this.#hidden() && !isPlatformBrowser(this.#platformId)) {
      this.#completeHide();
    }
    setTimeout(() => {
      this.show = this.visible();
    });
  }

  #completeHide(): void {
    this.#hidden.set(true);
    this.mouseDownTarget = null;
    this.domPortalCleanup();
    this.#renderer.setStyle(this.#hostElement.nativeElement, 'display', 'none');
    this.#releaseBody();
  }

  #releaseBody(): void {
    this.#backdropService.unlockScroll(this);
    this.#modalService.removeOpenClass(this);
  }

  onKeyDownHandler(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.defaultPrevented && this.keyboard() && this.visible()) {
      if (this.backdrop() === 'static') {
        this.setStaticBackdrop();
      } else {
        this.#modalService.toggle({ show: false, modal: this });
      }
    }
  }

  private mouseDownTarget: EventTarget | null = null;

  public onMouseDownHandler($event: MouseEvent): void {
    this.mouseDownTarget = $event.target;
  }

  public onClickHandler($event: MouseEvent): void {
    if (this.mouseDownTarget !== $event.target) {
      this.mouseDownTarget = null;
      return;
    }

    const targetElement = $event.target;
    if (targetElement === this.#hostElement.nativeElement) {
      if (this.backdrop() === 'static') {
        this.setStaticBackdrop();
        return;
      }

      this.#modalService.toggle({ show: false, modal: this });
    }
  }

  ngOnInit(): void {
    this.#pageInert.bindsInert(this.#hostElement.nativeElement);
    this.stateToggleSubscribe();
  }

  readonly #afterViewInit = signal(false);

  ngAfterViewInit(): void {
    this.#afterViewInit.set(true);
  }

  ngOnDestroy(): void {
    this.#pageInert.close(this);
    if (this.#trigger || this.#focusBeforeShow) {
      this.#restoreFocus();
    }
    this.#modalService.toggle({ show: false, modal: this });
    this.#afterViewInit.set(false);
    this.#hidden.set(true);
    this.setBackdrop(false);
    this.domPortalCleanup();
    this.#releaseBody();
  }

  private stateToggleSubscribe(): void {
    this.#modalService.modalState$.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe((action) => {
      if (!action.modal && !action.id) {
        this.#closeFor(action.focusFallback);
      } else if (this === action.modal || this.id === action.id) {
        if ('show' in action) {
          const visible = this.visible();
          const show = action?.show === 'toggle' ? !visible : !!action.show;
          if (show && !visible) {
            this.#trigger = action.trigger ?? null;
            this.#openAction = action;
            this.visible.set(true);
            this.#modalService.announceOpened(this, action.focusFallback);
          } else {
            this.visible.set(show);
          }
        }
      }
    });
    this.#modalService.opened$.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe(({ modal, focusFallback }) => {
      if (modal !== this) {
        this.#closeFor(focusFallback);
      }
    });
  }

  #closeFor(focusFallback: (HTMLElement | null)[]): void {
    if (!this.visible()) {
      return;
    }
    for (const target of this.#focusCandidates()) {
      if (!focusFallback.includes(target)) {
        focusFallback.push(target);
      }
    }
    this.visible.set(false);
  }

  #focusCandidates(): (HTMLElement | null)[] {
    return [this.#trigger, this.#focusBeforeShow, ...(this.#openAction?.focusFallback ?? [])];
  }

  #restoreFocus(): void {
    const candidates = this.#focusCandidates();
    this.#trigger = null;
    this.#focusBeforeShow = null;
    this.#openAction = null;
    if (isPlatformBrowser(this.#platformId)) {
      restoreFocus(this.#hostElement.nativeElement, candidates);
    }
  }

  private setBackdrop(setBackdrop: boolean): void {
    if (setBackdrop) {
      this.#activeBackdrop ??= this.#backdropService.setBackdrop('modal', this.transition());
    } else {
      this.#activeBackdrop = this.#backdropService.clearBackdrop(this.#activeBackdrop);
    }
  }

  private setBodyStyles(open: boolean): void {
    if (!open) {
      return;
    }
    this.#backdropService.lockScroll(this);
    if (this.backdrop() !== false) {
      this.#modalService.addOpenClass(this);
    } else {
      this.#modalService.removeOpenClass(this);
    }
  }

  private setStaticBackdrop(): void {
    this.closePrevented.emit();
    if (this.transition()) {
      this.#renderer.addClass(this.#hostElement.nativeElement, 'modal-static');
      this.#renderer.setStyle(this.#hostElement.nativeElement, 'overflow-y', 'hidden');
      setTimeout(() => {
        this.#renderer.removeClass(this.#hostElement.nativeElement, 'modal-static');
        this.#renderer.removeStyle(this.#hostElement.nativeElement, 'overflow-y');
      }, 300);
    }
  }
}
