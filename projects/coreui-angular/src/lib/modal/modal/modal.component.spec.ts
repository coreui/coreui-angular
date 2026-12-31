/// <reference types="vitest/globals" />
import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  afterEveryRender,
  Component,
  ComponentRef,
  DOCUMENT,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  signal,
  viewChild,
  ViewContainerRef
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { BackdropService } from '../../backdrop/backdrop.service';
import { ModalComponent } from './modal.component';
import { ModalService } from '../modal.service';
import { ModalToggleDirective } from '../modal-dismiss/modal-toggle.directive';

const holdTransitions = (...elements: Element[]) =>
  elements.map((element) => {
    let end!: () => void;
    let running = true;
    const finished = new Promise<void>((resolve) => {
      end = () => {
        running = false;
        resolve();
      };
    });
    Object.defineProperty(element, 'getAnimations', {
      configurable: true,
      value: () => (running ? [{ transitionProperty: 'opacity', finished }] : [])
    });
    return end;
  });

const covered = (element: Element | null) => {
  for (let node = element; node; node = node.parentElement) {
    if ((node as HTMLElement).inert === true) {
      return true;
    }
  }
  return false;
};

@Component({
  template: '<ng-container #outlet />'
})
class TestComponent {
  readonly outlet = viewChild.required('outlet', { read: ViewContainerRef });
}

@Component({
  template: `
    <button [cModalToggle]="modal.id">Open</button>
    <c-modal #modal [id]="id" />
  `,
  imports: [ModalComponent, ModalToggleDirective]
})
class OptionalIdHostComponent {
  id: string | undefined = undefined;
}

@Component({
  template: `
    <button #outside type="button">Outside</button>
    <p #text>Page</p>
    <c-modal [portal]="portal()" [visible]="visible()" (visibleChange)="onVisibleChange($event, outside)">
      <button #inside type="button">Inside</button>
    </c-modal>
  `,
  imports: [ModalComponent]
})
class PageComponent {
  readonly portal = signal(false);
  readonly visible = signal(false);
  readonly changes: [boolean, boolean][] = [];
  readonly modal = viewChild.required(ModalComponent);
  readonly host = viewChild.required(ModalComponent, { read: ElementRef });
  readonly outside = viewChild.required<ElementRef<HTMLButtonElement>>('outside');
  readonly text = viewChild.required<ElementRef<HTMLElement>>('text');
  readonly inside = viewChild.required<ElementRef<HTMLButtonElement>>('inside');

  onVisibleChange(visible: boolean, page: HTMLElement): void {
    this.changes.push([visible, covered(page)]);
  }
}

@Component({
  selector: 'c-test-content',
  template: '<button type="button">Content</button>'
})
class ContentComponent implements OnDestroy {
  static readonly log: string[] = [];

  constructor() {
    ContentComponent.log.push('created');
  }

  ngOnDestroy(): void {
    ContentComponent.log.push('destroyed');
  }
}

@Component({
  template: `
    <button #opener type="button">Open</button>
    @if (rendered()) {
      <c-modal #modal [(visible)]="visible">
        <input #kept />
        @if (modal.mounted()) {
          <c-test-content />
          <c-modal #nested [(visible)]="nestedVisible">
            @if (nested.mounted()) {
              <p #nestedContent>Nested</p>
            }
          </c-modal>
        }
      </c-modal>
    }
  `,
  imports: [ContentComponent, ModalComponent]
})
class UnmountingPageComponent {
  readonly nestedVisible = signal(false);
  readonly rendered = signal(true);
  readonly visible = signal(false);
  readonly content = viewChild(ContentComponent, { read: ElementRef });
  readonly host = viewChild.required('modal', { read: ElementRef });
  readonly kept = viewChild.required<ElementRef<HTMLInputElement>>('kept');
  readonly modal = viewChild.required<ModalComponent>('modal');
  readonly nestedContent = viewChild<ElementRef<HTMLElement>>('nestedContent');
  readonly opener = viewChild.required<ElementRef<HTMLButtonElement>>('opener');
}

describe('ModalComponent', () => {
  let component: ModalComponent;
  let componentRef: ComponentRef<ModalComponent>;
  let element: HTMLElement;
  let fixture: ComponentFixture<TestComponent>;
  let document: Document;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent]
    }).compileComponents();

    document = TestBed.inject(DOCUMENT);
    fixture = TestBed.createComponent(TestComponent);
    componentRef = fixture.componentInstance.outlet().createComponent(ModalComponent);
    await fixture.whenStable();

    component = componentRef.instance;
    element = componentRef.location.nativeElement;

    vi.useFakeTimers();
  });

  afterEach(async () => {
    if (!componentRef.hostView.destroyed) {
      component.visible.set(false);
    }
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css classes', () => {
    expect(element.classList.contains('modal')).toBe(true);
    expect(element.classList.contains('fade')).toBe(true);
  });

  // it('should be visible', async () => {
  //   componentRef.setInput('visible', true);
  //   fixture.detectChanges();
  //   expect(element).toHaveClass('show');
  // });

  // it('should call event handling functions', async() => {
  //
  // });

  it('should toggle visibility when visible input changes', async () => {
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(element.classList.contains('show')).toBe(true);

    componentRef.setInput('visible', false);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(element.classList.contains('show')).toBe(false);
  });

  it('should keep aria-modal on a shown modal when ariaModal is false', async () => {
    componentRef.setInput('ariaModal', false);
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(element.getAttribute('aria-modal')).toBe('true');
  });

  it('should toggle inert with visibility and never set aria-hidden', async () => {
    expect(element.inert).toBe(true);
    expect(element.getAttribute('aria-hidden')).toBeNull();

    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(element.inert).toBeFalsy();
    expect(element.getAttribute('aria-hidden')).toBeNull();

    componentRef.setInput('visible', false);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(element.inert).toBe(true);
    expect(element.getAttribute('aria-hidden')).toBeNull();
  });

  it('should close modal on Escape key press if keyboard is enabled', async () => {
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    document.dispatchEvent(event);
    fixture.detectChanges();
    await vi.runAllTimersAsync();

    expect(component.visible()).toBe(false);
  });

  it('should not close modal on an Escape key press another component already handled', async () => {
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    event.preventDefault();
    document.dispatchEvent(event);
    fixture.detectChanges();
    await vi.runAllTimersAsync();

    expect(component.visible()).toBe(true);
  });

  it('should not play the static backdrop on an Escape key press another component already handled', async () => {
    componentRef.setInput('backdrop', 'static');
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    const staticBackdrop = vi.spyOn(component, 'setStaticBackdrop');
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    event.preventDefault();
    document.dispatchEvent(event);
    await vi.runAllTimersAsync();

    expect(staticBackdrop).not.toHaveBeenCalled();
    expect(component.visible()).toBe(true);
  });

  it('should not close modal on Escape key press if keyboard is disabled', async () => {
    componentRef.setInput('keyboard', false);
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(component.visible()).toBe(true);
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    document.dispatchEvent(event);
    await vi.runAllTimersAsync();
    expect(component.visible()).toBe(true);
  });

  it('should apply modal-open class to body when backdrop is true', async () => {
    componentRef.setInput('backdrop', true);
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(document.body.classList.contains('modal-open')).toBe(true);

    componentRef.setInput('visible', false);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(document.body.classList.contains('modal-open')).toBe(false);
  });

  it('should call setStaticBackdrop when clicking on backdrop with static backdrop', async () => {
    // Test the observable state or public methods affected by `setStaticBackdrop`
    componentRef.setInput('backdrop', 'static');
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(document.body.classList.contains('modal-open')).toBe(true);

    const event = new MouseEvent('click', { bubbles: true });
    document.body.dispatchEvent(event);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(document.body.classList.contains('modal-open')).toBe(true);
  });

  it('should not close modal when clicking on modal backdrop (static)', async () => {
    componentRef.setInput('backdrop', 'static');
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(component.visible()).toBe(true);

    element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(component.visible()).toBe(true);
  });

  it('should close modal when clicking on modal backdrop', async () => {
    componentRef.setInput('backdrop', true);
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(component.visible()).toBe(true);

    element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(component.visible()).toBe(false);
  });

  describe('closePrevented', () => {
    let prevented: ReturnType<typeof vi.fn<() => void>>;

    const open = async (backdrop: boolean | 'static', transition = true) => {
      prevented = vi.fn<() => void>();
      component.closePrevented.subscribe(prevented);
      componentRef.setInput('backdrop', backdrop);
      componentRef.setInput('transition', transition);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    };

    const clickBackdrop = () => {
      element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    };

    for (const transition of [true, false]) {
      it(`should emit on a click on the static backdrop, transition ${transition}`, async () => {
        await open('static', transition);
        clickBackdrop();
        expect(prevented).toHaveBeenCalledTimes(1);
        expect(component.visible()).toBe(true);
      });

      it(`should emit on the escape key with a static backdrop, transition ${transition}`, async () => {
        await open('static', transition);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
        expect(prevented).toHaveBeenCalledTimes(1);
        expect(component.visible()).toBe(true);
      });
    }

    it('should not emit when a click on the backdrop closes the modal', async () => {
      await open(true);
      clickBackdrop();
      expect(prevented).not.toHaveBeenCalled();
      expect(component.visible()).toBe(false);
    });

    it('should not emit on the escape key when keyboard is disabled', async () => {
      componentRef.setInput('keyboard', false);
      await open('static');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
      expect(prevented).not.toHaveBeenCalled();
    });
  });

  it('should not close modal when clicking inside modal dialog', async () => {
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(component.visible()).toBe(true);

    const dialogElement = element.querySelector('.modal-dialog');
    component.onMouseDownHandler(new MouseEvent('mousedown', { bubbles: true }));
    const clickEvent = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(clickEvent, 'target', { value: dialogElement, enumerable: true });
    component.onClickHandler(clickEvent);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(component.visible()).toBe(true);
  });

  it('should not close modal when mousedown and click targets differ', async () => {
    componentRef.setInput('visible', true);
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    expect(component.visible()).toBe(true);

    const mouseDownEvent = new MouseEvent('mousedown', { bubbles: true });
    Object.defineProperty(mouseDownEvent, 'target', { value: document.body, enumerable: true });
    component.onMouseDownHandler(mouseDownEvent);

    const clickEvent = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(clickEvent, 'target', { value: element, enumerable: true });
    component.onClickHandler(clickEvent);
    fixture.detectChanges();
    await vi.runAllTimersAsync();

    expect(component.visible()).toBe(true);
  });

  describe('scroll lock and modal-open', () => {
    let backdropService: BackdropService;

    const settle = async () => {
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    };
    const locked = () => document.body.style.overflow === 'hidden';
    const hasOpenClass = () => document.body.classList.contains('modal-open');
    const dialog = () => element.querySelector('.modal-dialog')!;

    const microtasks = async () => {
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
    };

    beforeEach(() => {
      backdropService = TestBed.inject(BackdropService);
      expect(locked()).toBe(false);
      expect(hasOpenClass()).toBe(false);
    });

    it('should leave the body alone when a closed modal is created and destroyed', async () => {
      const holder = {} as ModalComponent;
      TestBed.inject(ModalService).addOpenClass(holder);
      document.body.style.overflow = 'hidden';
      const closed = fixture.componentInstance.outlet().createComponent(ModalComponent);
      await settle();
      closed.destroy();
      await settle();

      expect(document.body.style.overflow).toBe('hidden');
      expect(hasOpenClass()).toBe(true);
      document.body.style.removeProperty('overflow');
      TestBed.inject(ModalService).removeOpenClass(holder);
    });

    it('should leave the inline display of a modal that never opened alone', () => {
      expect(element.style.display).toBe('');
    });

    it('should lock scrolling and add modal-open when it opens', async () => {
      component.visible.set(true);
      await settle();
      expect(locked()).toBe(true);
      expect(hasOpenClass()).toBe(true);
    });

    it('should add modal-open whenever it shows a backdrop', async () => {
      componentRef.setInput('backdrop', '');
      component.visible.set(true);
      await settle();
      expect(backdropService.activeBackdrop?.isConnected).toBe(true);
      expect(hasOpenClass()).toBe(true);
    });

    it('should lock scrolling without modal-open when the backdrop is off', async () => {
      componentRef.setInput('backdrop', false);
      component.visible.set(true);
      await settle();
      expect(locked()).toBe(true);
      expect(hasOpenClass()).toBe(false);

      component.visible.set(false);
      await settle();
      expect(locked()).toBe(false);
    });

    it.each(['dialog', 'host'])(
      'should release the lock and modal-open only once the host and dialog transitions end (%s first)',
      async (first) => {
        component.visible.set(true);
        await settle();
        const [hostEnd, dialogEnd] = holdTransitions(element, dialog());
        const [firstEnd, lastEnd] = first === 'host' ? [hostEnd, dialogEnd] : [dialogEnd, hostEnd];

        component.visible.set(false);
        await settle();
        expect(locked()).toBe(true);
        expect(hasOpenClass()).toBe(true);
        expect(element.style.display).toBe('block');

        firstEnd();
        await vi.runAllTimersAsync();
        expect(locked()).toBe(true);
        expect(element.style.display).toBe('block');

        lastEnd();
        await vi.runAllTimersAsync();
        expect(locked()).toBe(false);
        expect(hasOpenClass()).toBe(false);
        expect(element.style.display).toBe('none');
      }
    );

    it.each([true, false])(
      'should hide and release at once when nothing transitions (transition %s)',
      async (transition) => {
        componentRef.setInput('transition', transition);
        component.visible.set(true);
        await settle();

        component.visible.set(false);
        fixture.detectChanges();
        await microtasks();
        expect(element.style.display).toBe('none');
        expect(locked()).toBe(false);
        expect(hasOpenClass()).toBe(false);
      }
    );

    it('should release the lock and modal-open when destroyed while open', async () => {
      component.visible.set(true);
      await settle();

      componentRef.destroy();
      await settle();
      expect(locked()).toBe(false);
      expect(hasOpenClass()).toBe(false);
    });

    it('should release the lock and modal-open when closed and destroyed in the same tick', async () => {
      component.visible.set(true);
      await settle();

      component.visible.set(false);
      componentRef.destroy();
      expect(locked()).toBe(false);
      expect(hasOpenClass()).toBe(false);
    });

    it('should not finish a hide that ends after it was destroyed', async () => {
      component.visible.set(true);
      await settle();
      const ends = holdTransitions(element, dialog());
      component.visible.set(false);
      await settle();

      componentRef.destroy();
      ends.forEach((end) => end());
      await vi.runAllTimersAsync();
      expect(element.style.display).toBe('block');
    });

    it('should be inert from close while its hide transitions run', async () => {
      component.visible.set(true);
      await settle();
      const ends = holdTransitions(element, dialog());
      component.visible.set(false);
      await settle();
      expect(element.inert).toBe(true);
      expect(element.getAttribute('role')).toBeNull();
      expect(element.getAttribute('aria-modal')).toBeNull();
      expect(element.style.display).toBe('block');
      ends.forEach((end) => end());
    });

    it('should keep the lock and modal-open when reopened while hiding', async () => {
      component.visible.set(true);
      await settle();
      const ends = holdTransitions(element, dialog());
      component.visible.set(false);
      await settle();

      component.visible.set(true);
      await settle();
      ends.forEach((end) => end());
      await vi.runAllTimersAsync();
      expect(locked()).toBe(true);
      expect(hasOpenClass()).toBe(true);
      expect(element.style.display).toBe('block');
    });

    it('should drop modal-open when reopened without a backdrop while hiding', async () => {
      component.visible.set(true);
      await settle();
      const ends = holdTransitions(element, dialog());
      component.visible.set(false);
      await settle();

      componentRef.setInput('backdrop', false);
      component.visible.set(true);
      await settle();
      expect(hasOpenClass()).toBe(false);
      expect(locked()).toBe(true);
      ends.forEach((end) => end());
    });

    it('should not finish a hide when reopened before the next render', async () => {
      component.visible.set(true);
      await settle();
      const ends = holdTransitions(element, dialog());
      component.visible.set(false);
      await settle();

      component.visible.set(true);
      ends.forEach((end) => end());
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      expect(locked()).toBe(true);
      expect(element.style.display).toBe('block');
    });

    it('should finish only the latest hide after closing, reopening and closing again', async () => {
      component.visible.set(true);
      await settle();
      const [firstHost, firstDialog] = holdTransitions(element, dialog());
      component.visible.set(false);
      await settle();
      component.visible.set(true);
      await settle();
      const [secondHost, secondDialog] = holdTransitions(element, dialog());
      component.visible.set(false);
      await settle();

      firstHost();
      firstDialog();
      await vi.runAllTimersAsync();
      expect(element.style.display).toBe('block');
      expect(locked()).toBe(true);

      secondDialog();
      secondHost();
      await vi.runAllTimersAsync();
      expect(element.style.display).toBe('none');
      expect(locked()).toBe(false);
    });

    it('should keep one backdrop when closed and reopened in one tick', async () => {
      component.visible.set(true);
      await settle();
      const backdrop = backdropService.activeBackdrop as HTMLElement;
      const setBackdrop = vi.spyOn(backdropService, 'setBackdrop');

      component.visible.set(false);
      component.visible.set(true);
      await settle();
      expect(setBackdrop).not.toHaveBeenCalled();
      expect(backdrop.isConnected).toBe(true);
      expect(locked()).toBe(true);
    });

    it('should show and remove the backdrop without a fade when transition is off', async () => {
      componentRef.setInput('transition', false);
      component.visible.set(true);
      fixture.detectChanges();
      const backdrop = backdropService.activeBackdrop as HTMLElement;
      expect(backdrop.classList.contains('fade')).toBe(false);
      expect(backdrop.classList.contains('show')).toBe(true);

      component.visible.set(false);
      await settle();
      expect(backdrop.isConnected).toBe(false);
    });

    it('should keep scrolling locked by another owner after it closes', async () => {
      const offcanvas = {};
      backdropService.lockScroll(offcanvas);
      component.visible.set(true);
      await settle();

      component.visible.set(false);
      await settle();
      expect(locked()).toBe(true);
      expect(hasOpenClass()).toBe(false);

      backdropService.unlockScroll(offcanvas);
      expect(locked()).toBe(false);
    });
  });

  describe('focus return', () => {
    let inside: HTMLButtonElement;
    let input: HTMLInputElement;
    let other: ComponentRef<ModalComponent> | undefined;
    let service: ModalService;
    let trigger: HTMLButtonElement;

    const toggle = async (show: boolean | 'toggle', toggleTrigger?: HTMLElement) => {
      service.toggle({ show, modal: component, trigger: toggleTrigger });
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    };

    const createOther = async () => {
      other = fixture.componentInstance.outlet().createComponent(ModalComponent);
      other.setInput('id', 'other-modal');
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      return other;
    };

    beforeEach(() => {
      service = TestBed.inject(ModalService);
      inside = document.createElement('button');
      element.append(inside);
      input = document.createElement('input');
      trigger = document.createElement('button');
      document.body.append(input, trigger);
    });

    afterEach(async () => {
      input.remove();
      trigger.remove();
      if (other && !other.hostView.destroyed) {
        other.instance.visible.set(false);
        fixture.detectChanges();
        await vi.runAllTimersAsync();
        other.destroy();
      }
      other = undefined;
    });

    it('should return focus to the toggle that opened it', async () => {
      input.focus();
      await toggle('toggle', trigger);
      inside.focus();
      await toggle('toggle', inside);
      expect(document.activeElement).toBe(trigger);
    });

    it('should return focus to the element focused before opening without a toggle', async () => {
      input.focus();
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      inside.focus();
      componentRef.setInput('visible', false);
      fixture.detectChanges();
      expect(document.activeElement).toBe(input);
    });

    it('should fall back when the toggle cannot take focus', async () => {
      input.focus();
      await toggle(true, trigger);
      inside.focus();
      trigger.disabled = true;
      await toggle(false);
      expect(document.activeElement).toBe(input);
    });

    it('should return focus when destroyed while open', async () => {
      await toggle(true, trigger);
      inside.focus();
      fixture.destroy();
      expect(document.activeElement).toBe(trigger);
    });

    it('should not move focus that left the modal', async () => {
      await toggle(true, trigger);
      input.focus();
      await toggle(false);
      expect(document.activeElement).toBe(input);
    });

    it('should not reuse the toggle of an earlier opening', async () => {
      await toggle(true, trigger);
      inside.focus();
      await toggle(false);
      input.focus();
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      inside.focus();
      componentRef.setInput('visible', false);
      fixture.detectChanges();
      expect(document.activeElement).toBe(input);
    });

    it('should hand initial focus to the focus trap on open', async () => {
      const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
      const initial = vi.spyOn(trap.focusTrap, 'focusInitialElement').mockReturnValue(true);
      await toggle(true, trigger);
      expect(initial).toHaveBeenCalledTimes(1);
      expect(document.activeElement).not.toBe(element);
    });

    it('should focus the modal itself when nothing in it can take focus', async () => {
      const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
      vi.spyOn(trap.focusTrap, 'focusInitialElement').mockReturnValue(false);
      trigger.focus();
      await toggle(true, trigger);
      expect(document.activeElement).toBe(element);
    });

    it('should neither move focus nor trap it when focus is off', async () => {
      componentRef.setInput('focus', false);
      const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
      const initial = vi.spyOn(trap.focusTrap, 'focusInitialElement');
      trigger.focus();
      await toggle(true, trigger);
      expect(initial).not.toHaveBeenCalled();
      expect(trap.enabled).toBe(false);
      expect(document.activeElement).toBe(trigger);
    });

    it('should return focus taken into the modal when focus is off', async () => {
      componentRef.setInput('focus', false);
      await toggle(true, trigger);
      inside.focus();
      await toggle(false);
      expect(document.activeElement).toBe(trigger);
    });

    it('should return focus to the element focused before opening when focus is off', async () => {
      componentRef.setInput('focus', false);
      input.focus();
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      inside.focus();
      componentRef.setInput('visible', false);
      fixture.detectChanges();
      expect(document.activeElement).toBe(input);
    });

    it('should move initial focus only after the modal has rendered', async () => {
      const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
      const initial = vi.spyOn(trap.focusTrap, 'focusInitialElement');
      service.toggle({ show: true, modal: component, trigger });
      fixture.detectChanges();
      expect(initial).not.toHaveBeenCalled();
      await vi.runAllTimersAsync();
      expect(initial).toHaveBeenCalledTimes(1);
    });

    it('should return focus when closed and destroyed in the same tick', async () => {
      await toggle(true, trigger);
      inside.focus();
      service.toggle({ show: false, modal: component });
      fixture.destroy();
      expect(document.activeElement).toBe(trigger);
    });

    it('should render the dialog role only while open', async () => {
      expect(element.getAttribute('role')).toBeNull();
      await toggle(true);
      expect(element.getAttribute('role')).toBe('dialog');
    });

    it('should hand its focus candidates to the modal that opens instead', async () => {
      const opened = await createOther();
      await toggle(true, trigger);
      input.focus();

      service.toggle({ show: true, id: 'other-modal' });
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(component.visible()).toBe(false);

      input.remove();
      opened.instance.visible.set(false);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(document.activeElement).toBe(trigger);
    });

    it('should return focus to a fallback handed over by the action that opened it', async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      trigger.disabled = true;
      service.toggle({ show: true, modal: component, trigger, focusFallback: [input] });
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      inside.focus();
      await toggle(false);
      expect(document.activeElement).toBe(input);
    });

    it('should not reuse the fallback of an earlier opening', async () => {
      const stale = document.createElement('button');
      document.body.append(stale);
      (document.activeElement as HTMLElement | null)?.blur();
      service.toggle({ show: true, modal: component, focusFallback: [stale] });
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      inside.focus();
      await toggle(false);
      expect(document.activeElement).toBe(stale);
      input.focus();
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      inside.focus();
      input.disabled = true;
      componentRef.setInput('visible', false);
      fixture.detectChanges();
      expect(document.activeElement).not.toBe(stale);
      stale.remove();
    });

    it('should pass on the fallback it was opened with', async () => {
      await createOther();
      service.toggle({ show: true, modal: component, focusFallback: [input] });
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      let received: { focusFallback?: (HTMLElement | null)[] } = {};
      service.modalState$.subscribe((action) => (received = action));

      service.toggle({ show: true, id: 'other-modal' });
      expect(received.focusFallback).toContain(input);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    });

    it('should hand over each focus candidate once', async () => {
      await createOther();
      await toggle(true, trigger);
      inside.focus();
      let received: { focusFallback?: (HTMLElement | null)[] } = {};
      service.modalState$.subscribe((action) => (received = action));
      service.toggle({ show: true, id: 'other-modal', focusFallback: [trigger] });
      expect(received.focusFallback?.filter((target) => target === trigger).length).toBe(1);
      expect(new Set(received.focusFallback).size).toBe(received.focusFallback?.length);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    });

    it('should not let the focus trap capture focus while open', async () => {
      await toggle(true);
      const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
      expect(trap.enabled).toBe(true);
      expect(trap.autoCapture).toBe(false);
    });
  });

  describe('page inert', () => {
    let pageFixture: ComponentFixture<PageComponent> | undefined;
    let other: ComponentRef<ModalComponent> | undefined;

    const settle = async () => {
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    };

    const create = (visible = false) => {
      pageFixture = TestBed.createComponent(PageComponent);
      pageFixture.componentInstance.visible.set(visible);
      return pageFixture.componentInstance;
    };

    const inertPage = () =>
      Array.from(document.body.querySelectorAll('*')).filter(
        (node) => (node as HTMLElement).inert === true && node.localName !== 'c-modal'
      );

    const focusCalls = (target: HTMLElement) => {
      const calls: boolean[] = [];
      vi.spyOn(target, 'focus').mockImplementation((options) => {
        calls.push(covered(target));
        HTMLElement.prototype.focus.call(target, options);
      });
      return calls;
    };

    const openFrom = async (page: PageComponent, target: HTMLElement) => {
      target.focus();
      page.visible.set(true);
      await settle();
      page.inside().nativeElement.focus();
      expect(covered(target)).toBe(true);
      return focusCalls(target);
    };

    afterEach(async () => {
      if (pageFixture && !pageFixture.componentRef.hostView.destroyed) {
        pageFixture.componentInstance.visible.set(false);
        pageFixture.componentInstance.modal().visible.set(false);
      }
      other?.instance.visible.set(false);
      await settle();
      other?.destroy();
      pageFixture = undefined;
      other = undefined;
    });

    it('should leave the page live while the modal has never opened', async () => {
      create();
      await settle();
      expect(inertPage()).toEqual([]);
    });

    it.each([
      ['in place', false],
      ['in a portal', true]
    ])('should make the page around the open modal inert %s and give it back on close', async (_, portal) => {
      const page = create();
      page.portal.set(portal);
      await settle();

      page.visible.set(true);
      await settle();
      expect(page.host().nativeElement.parentElement === document.body).toBe(portal);
      expect(covered(page.outside().nativeElement)).toBe(true);
      expect(covered(page.text().nativeElement)).toBe(true);
      expect(covered(page.host().nativeElement)).toBe(false);

      page.visible.set(false);
      await settle();
      expect(inertPage()).toEqual([]);
    });

    it('should make the page inert from the first change detection when created visible', () => {
      const page = create(true);
      pageFixture!.detectChanges();
      expect(covered(page.outside().nativeElement)).toBe(true);
      expect(covered(page.host().nativeElement)).toBe(false);
    });

    it.each<[string, (page: PageComponent) => void]>([
      ['the escape key', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))],
      [
        'a click on the backdrop',
        ({ host }) => {
          host().nativeElement.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
          host().nativeElement.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
      ],
      ['the visible input', ({ visible }) => visible.set(false)]
    ])('should give the page back before returning focus on %s', async (_, close) => {
      const page = create();
      await settle();
      const calls = await openFrom(page, page.outside().nativeElement);

      close(page);
      await settle();
      expect(calls).toEqual([false]);
    });

    it('should give the page back before returning focus to the trigger on a close action', async () => {
      const service = TestBed.inject(ModalService);
      const page = create();
      await settle();
      const trigger = page.outside().nativeElement;
      service.toggle({ show: true, modal: page.modal(), trigger });
      await settle();
      page.inside().nativeElement.focus();
      expect(covered(trigger)).toBe(true);
      const calls = focusCalls(trigger);

      service.toggle({ show: false });
      await settle();
      expect(calls).toEqual([false]);
    });

    it('should give the page back before returning focus when destroyed while open', async () => {
      const trigger = document.createElement('button');
      document.body.append(trigger);
      onTestFinished(() => trigger.remove());
      const page = create();
      await settle();
      const calls = await openFrom(page, trigger);

      pageFixture!.destroy();
      expect(calls).toEqual([false]);
    });

    it('should give the page back before visibleChange emits on close', async () => {
      const page = create();
      await settle();
      page.visible.set(true);
      await settle();
      expect(covered(page.outside().nativeElement)).toBe(true);
      page.changes.length = 0;

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await settle();
      expect(page.changes).toEqual([[false, false]]);
    });

    it('should hide an open modal under a later one without writing inert on its host', async () => {
      other = fixture.componentInstance.outlet().createComponent(ModalComponent);
      component.visible.set(true);
      await settle();
      other.instance.visible.set(true);
      await settle();
      const dialog = element.querySelector('.modal-dialog');
      expect(element.getAttribute('aria-hidden')).toBe('true');
      expect(element.inert).toBeFalsy();
      expect(covered(dialog)).toBe(true);
      expect(covered(other.location.nativeElement)).toBe(false);

      other.instance.visible.set(false);
      await settle();
      expect(element.hasAttribute('aria-hidden')).toBe(false);
      expect(covered(dialog)).toBe(false);
    });

    it('should hide a modal opened under a later open one', async () => {
      other = fixture.componentInstance.outlet().createComponent(ModalComponent);
      other.instance.visible.set(true);
      await settle();
      component.visible.set(true);
      await settle();
      expect(element.getAttribute('aria-hidden')).toBe('true');
      expect(element.inert).toBeFalsy();
      expect(covered(element.querySelector('.modal-dialog'))).toBe(true);
      expect(covered(other.location.nativeElement)).toBe(false);

      other.instance.visible.set(false);
      await settle();
      expect(element.hasAttribute('aria-hidden')).toBe(false);
      expect(covered(element.querySelector('.modal-dialog'))).toBe(false);
    });

    it('should leave a modal that closed under a later one inert once both are closed', async () => {
      other = fixture.componentInstance.outlet().createComponent(ModalComponent);
      component.visible.set(true);
      await settle();
      other.instance.visible.set(true);
      await settle();

      component.visible.set(false);
      await settle();
      other.instance.visible.set(false);
      await settle();
      expect(element.inert).toBe(true);
      expect(element.hasAttribute('aria-hidden')).toBe(false);
    });
  });

  describe('with another modal', () => {
    let other: ComponentRef<ModalComponent>;
    let service: ModalService;

    const settle = async () => {
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    };

    beforeEach(async () => {
      service = TestBed.inject(ModalService);
      other = fixture.componentInstance.outlet().createComponent(ModalComponent);
      await settle();
    });

    afterEach(async () => {
      if (!other.hostView.destroyed) {
        other.instance.visible.set(false);
        await settle();
        other.destroy();
      }
    });

    it.each([
      ['set ids', 'first', 'second'],
      ['generated ids', null, null],
      ['ids bound to undefined', undefined, undefined]
    ])('should stay open when another, closed modal is destroyed (%s)', async (_, id, otherId) => {
      if (id !== null && otherId !== null) {
        componentRef.setInput('id', id);
        other.setInput('id', otherId);
      }
      component.visible.set(true);
      await settle();

      other.destroy();
      await settle();
      expect(component.visible()).toBe(true);
    });

    it('should keep scrolling locked and modal-open when another modal opens in its place', async () => {
      componentRef.setInput('id', 'first');
      other.setInput('id', 'second');
      service.toggle({ show: true, id: 'first' });
      await settle();
      const backdropService = TestBed.inject(BackdropService);
      const backdrop = backdropService.activeBackdrop as HTMLElement;

      service.toggle({ show: true, id: 'second' });
      await settle();
      expect(component.visible()).toBe(false);
      expect(document.body.style.overflow).toBe('hidden');
      expect(document.body.classList.contains('modal-open')).toBe(true);
      expect(backdropService.activeBackdrop).toBe(backdrop);
      expect(backdrop.isConnected).toBe(true);

      other.instance.visible.set(false);
      await settle();
      expect(document.body.style.overflow).toBe('');
      expect(document.body.classList.contains('modal-open')).toBe(false);
    });

    it.each([
      ['the first', () => componentRef, () => other],
      ['the second', () => other, () => componentRef]
    ])('should keep modal-open when a modal without a backdrop closes after %s opened', async (_, open, closing) => {
      closing().setInput('backdrop', false);
      open().instance.visible.set(true);
      closing().instance.visible.set(true);
      await settle();

      closing().instance.visible.set(false);
      await settle();
      expect(document.body.classList.contains('modal-open')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should keep modal-open and the lock when a closed modal is created next to an open one', async () => {
      component.visible.set(true);
      await settle();

      const created = fixture.componentInstance.outlet().createComponent(ModalComponent);
      await settle();
      created.destroy();
      await settle();
      expect(document.body.classList.contains('modal-open')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should stay open when an action closes another modal', async () => {
      component.visible.set(true);
      await settle();

      service.toggle({ show: false, modal: other.instance });
      await settle();
      expect(component.visible()).toBe(true);
    });

    it('should close when another modal opens', async () => {
      component.visible.set(true);
      await settle();

      service.toggle({ show: true, modal: other.instance });
      await settle();
      expect(component.visible()).toBe(false);
      expect(other.instance.visible()).toBe(true);
    });

    it('should close on a toggle without an id', async () => {
      component.visible.set(true);
      await settle();

      service.toggle({ show: 'toggle', id: '' });
      await settle();
      expect(component.visible()).toBe(false);
    });

    it('should close on a close action without a target', async () => {
      component.visible.set(true);
      await settle();

      service.toggle({ show: false });
      await settle();
      expect(component.visible()).toBe(false);
    });

    it('should stay open when a toggle closes another visible modal', async () => {
      component.visible.set(true);
      other.instance.visible.set(true);
      await settle();

      service.toggle({ show: 'toggle', modal: other.instance });
      await settle();
      expect(other.instance.visible()).toBe(false);
      expect(component.visible()).toBe(true);
    });

    it('should stay open when an action aims at a modal that does not exist', async () => {
      component.visible.set(true);
      await settle();

      service.toggle({ show: true, id: 'missing-modal' });
      await settle();
      expect(component.visible()).toBe(true);
    });

    it('should open a modal without an id through its generated id only', async () => {
      service.toggle({ show: 'toggle', id: other.instance.id });
      await settle();
      expect(other.instance.id).toBeTruthy();
      expect(other.instance.visible()).toBe(true);
      expect(component.visible()).toBe(false);
    });

    it('should render an id the author set', async () => {
      other.setInput('id', 'set-id');
      await settle();
      expect(other.location.nativeElement.id).toBe('set-id');
    });

    it('should give every modal its own generated id', async () => {
      expect(component.id).not.toBe(other.instance.id);

      service.toggle({ show: 'toggle', id: component.id });
      await settle();
      expect(component.visible()).toBe(true);
      expect(other.instance.visible()).toBe(false);
    });

    it('should close when another modal opens through a toggle', async () => {
      component.visible.set(true);
      await settle();

      service.toggle({ show: 'toggle', id: other.instance.id });
      await settle();
      expect(component.visible()).toBe(false);
      expect(other.instance.visible()).toBe(true);
    });

    it('should close every visible modal on an open action without a target', async () => {
      component.visible.set(true);
      await settle();

      service.toggle({ show: true });
      await settle();
      expect(component.visible()).toBe(false);
      expect(other.instance.visible()).toBe(false);
    });

    it('should announce an opening once the modal is visible', async () => {
      const seen: boolean[] = [];
      service.opened$.subscribe(({ modal }) => seen.push(modal.visible()));

      service.toggle({ show: true, modal: other.instance });
      await settle();
      expect(seen).toEqual([true]);
    });

    it('should not render a generated id', () => {
      expect(other.instance.id).toBeTruthy();
      expect(other.location.nativeElement.hasAttribute('id')).toBe(false);
    });
  });

  describe('with an optional id binding', () => {
    it('should open through cModalToggle bound to its id property', async () => {
      const fixture = TestBed.createComponent(OptionalIdHostComponent);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      const modal = fixture.debugElement.query(By.directive(ModalComponent)).componentInstance as ModalComponent;

      (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(modal.visible()).toBe(true);

      modal.visible.set(false);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
    });
  });

  describe('mounted', () => {
    let page: UnmountingPageComponent;
    let pageFixture: ComponentFixture<UnmountingPageComponent>;

    const settle = async () => {
      pageFixture.detectChanges();
      await vi.runAllTimersAsync();
    };

    const hold = () => {
      const host = page.host().nativeElement as HTMLElement;
      return holdTransitions(host, host.querySelector('.modal-dialog')!);
    };

    beforeEach(() => {
      ContentComponent.log.length = 0;
      pageFixture = TestBed.createComponent(UnmountingPageComponent);
      page = pageFixture.componentInstance;
    });

    afterEach(async () => {
      page.nestedVisible.set(false);
      page.visible.set(false);
      await settle();
      pageFixture.destroy();
    });

    it('should not create the content before the modal opens', async () => {
      await settle();
      expect(page.modal().mounted()).toBe(false);
      expect(page.content()).toBeUndefined();
      expect(ContentComponent.log).toEqual([]);
    });

    it('should turn true with visible, before a render', async () => {
      await settle();
      page.modal().visible.set(true);
      expect(page.modal().mounted()).toBe(true);
    });

    it('should create the content before the initial focus moves', async () => {
      await settle();
      const trap = pageFixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
      const initial = vi.spyOn(trap.focusTrap, 'focusInitialElement').mockImplementation(() => {
        page.content()?.nativeElement.querySelector('button').focus();
        return true;
      });
      page.visible.set(true);
      await settle();
      expect(initial).toHaveBeenCalledOnce();
      expect(document.activeElement?.textContent).toBe('Content');
    });

    it('should create the content in the first render of a modal visible from the start', () => {
      page.visible.set(true);
      pageFixture.detectChanges();
      expect(page.content()).toBeDefined();
      expect(ContentComponent.log).toEqual(['created']);
    });

    it('should keep the content until the hide transitions of the host and the dialog end, then destroy it', async () => {
      page.visible.set(true);
      await settle();
      const [endHost, endDialog] = hold();
      page.visible.set(false);
      await settle();
      expect(page.modal().mounted()).toBe(true);

      endHost();
      await settle();
      expect(page.content()).toBeDefined();
      expect(ContentComponent.log).toEqual(['created']);

      endDialog();
      await settle();
      expect(page.modal().mounted()).toBe(false);
      expect(page.content()).toBeUndefined();
      expect(ContentComponent.log).toEqual(['created', 'destroyed']);
    });

    it('should create new content on the next opening', async () => {
      page.visible.set(true);
      await settle();
      page.visible.set(false);
      await settle();
      page.visible.set(true);
      await settle();
      expect(ContentComponent.log).toEqual(['created', 'destroyed', 'created']);
    });

    it('should keep the same content when reopened while hiding', async () => {
      page.visible.set(true);
      await settle();
      const content = page.content()?.nativeElement;
      const ends = hold();
      page.visible.set(false);
      await settle();
      page.visible.set(true);
      await settle();
      ends.forEach((end) => end());
      await settle();
      expect(page.content()?.nativeElement).toBe(content);
      expect(ContentComponent.log).toEqual(['created']);
    });

    it('should follow a nested modal on its own', async () => {
      page.visible.set(true);
      await settle();
      expect(page.nestedContent()).toBeUndefined();

      page.nestedVisible.set(true);
      await settle();
      expect(page.nestedContent()).toBeDefined();

      page.nestedVisible.set(false);
      await settle();
      expect(page.nestedContent()).toBeUndefined();
      expect(page.modal().mounted()).toBe(true);
      expect(ContentComponent.log).toEqual(['created']);
    });

    it('should leave content outside the condition in place', async () => {
      await settle();
      const kept = page.kept().nativeElement;
      kept.value = 'typed';
      page.visible.set(true);
      await settle();
      page.visible.set(false);
      await settle();
      expect(page.kept().nativeElement).toBe(kept);
      expect(kept.isConnected).toBe(true);
      expect(kept.value).toBe('typed');
    });

    it('should return focus to the opener when the focused content is destroyed', async () => {
      await settle();
      page.opener().nativeElement.focus();
      page.visible.set(true);
      await settle();
      page.content()?.nativeElement.querySelector('button').focus();
      expect(document.activeElement?.textContent).toBe('Content');

      page.visible.set(false);
      await settle();
      expect(page.content()).toBeUndefined();
      expect(document.activeElement).toBe(page.opener().nativeElement);
    });

    it.each([
      ['open', false],
      ['hiding', true]
    ])('should be false after the modal is destroyed while %s', async (_, hiding) => {
      page.visible.set(true);
      await settle();
      const modal = page.modal();
      const ends = hold();
      page.visible.set(!hiding);
      await settle();
      expect(modal.mounted()).toBe(true);

      page.rendered.set(false);
      await settle();
      expect(modal.mounted()).toBe(false);
      ends.forEach((end) => end());
    });

    it('should not render again after hiding when no template reads it', async () => {
      const dialog = element.querySelector('.modal-dialog')!;
      component.visible.set(true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      const ends = holdTransitions(element, dialog);
      component.visible.set(false);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      const rendered = vi.fn();
      afterEveryRender(rendered, { injector: fixture.debugElement.injector });
      await vi.runAllTimersAsync();
      expect(rendered).toHaveBeenCalled();
      rendered.mockClear();

      ends.forEach((end) => end());
      await vi.runAllTimersAsync();
      expect(element.style.display).toBe('none');
      expect(rendered).not.toHaveBeenCalled();
    });

    it('should forget the pressed element of the content once hidden', async () => {
      page.visible.set(true);
      await settle();
      const content = page.content()!.nativeElement as HTMLElement;
      content.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      expect(page.modal()['mouseDownTarget'] === content).toBe(true);

      page.visible.set(false);
      await settle();
      expect(page.modal()['mouseDownTarget'] === null).toBe(true);
    });

    it('should not take a click after reopening for the end of an earlier press', async () => {
      page.visible.set(true);
      await settle();
      const host = page.host().nativeElement as HTMLElement;
      host.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      host.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
      expect(page.visible()).toBe(false);

      page.visible.set(true);
      await settle();
      host.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
      expect(page.visible()).toBe(true);
    });
  });

  describe('with portal', () => {
    let container: HTMLDivElement;
    let originalParent: HTMLElement | null;

    beforeEach(() => {
      container = document.createElement('div');
      document.body.appendChild(container);
      originalParent = element.parentElement;
    });

    afterEach(() => {
      container.remove();
    });

    it('should default the container input to document.body', () => {
      expect(component.container()).toBe(document.body);
    });

    it('should not move the modal element when portal is disabled', async () => {
      componentRef.setInput('container', container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();

      expect(container.contains(element)).toBe(false);
      expect(element.parentElement).toBe(originalParent);
    });

    it('should move the modal element into the given container when portal is enabled', async () => {
      componentRef.setInput('portal', true);
      componentRef.setInput('container', container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();

      expect(element.parentElement).toBe(container);
    });

    it('should resolve a container provided as a function', async () => {
      componentRef.setInput('portal', true);
      componentRef.setInput('container', () => container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();

      expect(element.parentElement).toBe(container);
    });

    it('should not attach the portal when the container resolves to null', async () => {
      componentRef.setInput('portal', true);
      componentRef.setInput('container', null);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();

      expect(element.parentElement).toBe(originalParent);
    });

    it('should restore the modal element to its original position once the close transitions end', async () => {
      componentRef.setInput('portal', true);
      componentRef.setInput('container', container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(element.parentElement).toBe(container);

      const [hostEnd, dialogEnd] = holdTransitions(element, element.querySelector('.modal-dialog')!);
      componentRef.setInput('visible', false);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(element.parentElement).toBe(container);

      hostEnd();
      dialogEnd();
      await vi.runAllTimersAsync();
      expect(element.parentElement).toBe(originalParent);
    });

    it('should restore the modal element immediately when transition is disabled', async () => {
      componentRef.setInput('transition', false);
      componentRef.setInput('portal', true);
      componentRef.setInput('container', container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(element.parentElement).toBe(container);

      componentRef.setInput('visible', false);
      fixture.detectChanges();
      await vi.runAllTimersAsync();

      expect(element.parentElement).toBe(originalParent);
    });

    it('should move the modal to a new container when the container input changes while visible', async () => {
      const secondContainer = document.createElement('div');
      document.body.appendChild(secondContainer);

      componentRef.setInput('portal', true);
      componentRef.setInput('container', container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(element.parentElement).toBe(container);

      componentRef.setInput('container', secondContainer);
      fixture.detectChanges();
      await vi.runAllTimersAsync();

      expect(element.parentElement).toBe(secondContainer);
      secondContainer.remove();
    });

    it('should restore the modal to its original position when portal is disabled while visible', async () => {
      componentRef.setInput('portal', true);
      componentRef.setInput('container', container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(element.parentElement).toBe(container);

      componentRef.setInput('portal', false);
      fixture.detectChanges();
      await vi.runAllTimersAsync();

      expect(element.parentElement).toBe(originalParent);
    });

    it('should detach the portal when the component is destroyed', async () => {
      componentRef.setInput('portal', true);
      componentRef.setInput('container', container);
      componentRef.setInput('visible', true);
      fixture.detectChanges();
      await vi.runAllTimersAsync();
      expect(element.parentElement).toBe(container);

      fixture.destroy();

      expect(container.contains(element)).toBe(false);
    });
  });
});

describe('ModalComponent on the server', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<TestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }]
    }).compileComponents();
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance.outlet().createComponent(ModalComponent).instance;
    await fixture.whenStable();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should open without moving focus', () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    component.visible.set(true);
    fixture.detectChanges();
    expect(() => vi.runAllTimers()).not.toThrow();
    expect(focus).not.toHaveBeenCalled();
  });

  it('should release the lock and modal-open as it closes, with no render to wait for', () => {
    component.visible.set(true);
    fixture.detectChanges();
    expect(document.body.style.overflow).toBe('hidden');

    component.visible.set(false);
    fixture.detectChanges();
    expect(document.body.style.overflow).toBe('');
    expect(document.body.classList.contains('modal-open')).toBe(false);
  });

  it('should render the content of an open modal and destroy it as the modal closes', () => {
    ContentComponent.log.length = 0;
    const pageFixture = TestBed.createComponent(UnmountingPageComponent);
    const page = pageFixture.componentInstance;
    page.visible.set(true);
    pageFixture.detectChanges();
    expect(page.content()).toBeDefined();

    page.visible.set(false);
    pageFixture.detectChanges();
    expect(page.content()).toBeUndefined();
    expect(ContentComponent.log).toEqual(['created', 'destroyed']);
  });
});
