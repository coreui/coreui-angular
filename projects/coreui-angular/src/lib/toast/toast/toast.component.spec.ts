import { AnimationCallbackEvent, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expect, vi } from 'vitest';

import { ToastComponent } from './toast.component';
import { ToastCloseDirective } from '../toast-close.directive';
import { ToastBodyComponent } from '../toast-body/toast-body.component';
import { ToastHeaderComponent } from '../toast-header/toast-header.component';
import { ModalComponent } from '../../modal/modal/modal.component';

const flush = () => new Promise((resolve) => setTimeout(resolve));

const leave = (toast: ToastComponent, host: HTMLElement) => {
  const animationComplete = vi.fn();
  toast['handleLeave']({ target: host, animationComplete } as AnimationCallbackEvent);
  return animationComplete;
};

const holdTransitions = (element: HTMLElement) => {
  const reads: string[] = [];
  const ends: (() => void)[] = [];
  element.getAnimations = () => {
    reads.push(element.classList.contains('show') ? 'show' : 'without show');
    const finished = new Promise<void>((resolve) => ends.push(resolve));
    return [{ transitionProperty: 'opacity', finished } as unknown as Animation];
  };
  return { reads, ends };
};

const covered = (element: Element | null) => {
  for (let node = element; node; node = node.parentElement) {
    if ((node as HTMLElement).inert === true) {
      return true;
    }
  }
  return false;
};

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponent, ToastCloseDirective]
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    await fixture.whenStable();

    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css classes', () => {
    expect(fixture.nativeElement.classList.contains('toast')).toBe(true);
  });

  it('should toggle show class on visible change', async () => {
    // Call handleEnter directly to simulate the animation completion
    component['handleEnter']({} as AnimationCallbackEvent);
    await new Promise((resolve) => setTimeout(resolve));
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();

    expect(fixture.nativeElement.classList.contains('show')).toBe(true);

    fixture.componentRef.setInput('visible', false);
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains('show')).toBe(false);
  });

  it('should drop its transition under prefers-reduced-motion', () => {
    const transitions = [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .flatMap((rule) =>
        rule instanceof CSSMediaRule && rule.conditionText === '(prefers-reduced-motion: reduce)'
          ? [...rule.cssRules]
          : [rule]
      )
      .filter(
        (rule): rule is CSSStyleRule =>
          rule instanceof CSSStyleRule && rule.selectorText === '.toast.toast' && rule.style.transition !== ''
      )
      .map((rule) => [rule.style.transition, rule.style.getPropertyPriority('transition')]);

    expect(transitions).toEqual([
      [expect.stringContaining('opacity 300ms'), ''],
      ['none', '']
    ]);
  });

  it('should complete the leave once the transition started by removing show finishes', async () => {
    component['handleEnter']({} as AnimationCallbackEvent);
    await flush();
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains('show')).toBe(true);
    const transitions = holdTransitions(fixture.nativeElement);

    const animationComplete = leave(component, fixture.nativeElement);
    await flush();
    expect(transitions.reads).toEqual(['without show']);
    expect(animationComplete).not.toHaveBeenCalled();

    transitions.ends[0]();
    await flush();
    expect(animationComplete).toHaveBeenCalledTimes(1);
  });

  it('should complete the leave at once when no transition runs', async () => {
    fixture.nativeElement.getAnimations = () => [];

    const animationComplete = leave(component, fixture.nativeElement);
    await flush();

    expect(animationComplete).toHaveBeenCalledTimes(1);
  });

  it('should complete each leave when the toast leaves again', async () => {
    fixture.nativeElement.getAnimations = () => [];

    const first = leave(component, fixture.nativeElement);
    const second = leave(component, fixture.nativeElement);
    await flush();

    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([1, 1]);
  });

  it('should toggle inert with visibility', async () => {
    expect(fixture.nativeElement.inert).toBe(true);

    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    expect(fixture.nativeElement.inert).toBeFalsy();

    fixture.componentRef.setInput('visible', false);
    await fixture.whenStable();
    expect(fixture.nativeElement.inert).toBe(true);
  });

  it('should emit visibleChange visible change', async () => {
    vi.spyOn(component.visibleChange, 'emit');
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    expect(component.visibleChange.emit).toHaveBeenCalledWith(true);
    fixture.componentRef.setInput('visible', false);
    await fixture.whenStable();
    expect(component.visibleChange.emit).toHaveBeenCalledWith(false);
  });
});

@Component({
  template: `
    <c-modal [visible]="modalVisible()" />
    <c-toast [autohide]="false" [visible]="toastVisible()">
      <c-toast-header>Header</c-toast-header>
      <c-toast-body>Body</c-toast-body>
    </c-toast>
  `,
  imports: [ModalComponent, ToastBodyComponent, ToastComponent, ToastHeaderComponent]
})
class ModalSiblingToastComponent {
  readonly modalVisible = signal(false);
  readonly toastVisible = signal(true);
}

describe('ToastComponent page inert', () => {
  let fixture: ComponentFixture<ModalSiblingToastComponent>;
  let toast: HTMLElement;

  const settle = async () => {
    await fixture.whenStable();
    await flush();
  };

  const content = () => ['c-toast-header', 'c-toast-body'].map((selector) => covered(toast.querySelector(selector)));

  beforeEach(async () => {
    fixture = TestBed.createComponent(ModalSiblingToastComponent);
    await settle();
    toast = fixture.nativeElement.querySelector('c-toast');
  });

  it('should have its content inert, not its host, while a modal next to it is open', async () => {
    fixture.componentInstance.modalVisible.set(true);
    await settle();
    expect(toast.inert).toBeFalsy();
    expect(content()).toEqual([true, true]);

    fixture.componentInstance.modalVisible.set(false);
    await settle();
    expect(toast.inert).toBeFalsy();
    expect(content()).toEqual([false, false]);
  });

  it('should stay inert when hidden while a modal next to it is open and the modal closes', async () => {
    fixture.componentInstance.modalVisible.set(true);
    await settle();
    fixture.componentInstance.toastVisible.set(false);
    await settle();

    fixture.componentInstance.modalVisible.set(false);
    await settle();
    expect(toast.inert).toBe(true);
  });
});

describe('ToastComponent timer', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ToastComponent);
    await fixture.whenStable();
    component = fixture.componentInstance;
    vi.useFakeTimers();
    component.visible = true;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should emit the elapsed seconds while visible and stop at the delay', () => {
    const timer = vi.fn();
    component.timer.subscribe(timer);
    component.setTimer();

    vi.advanceTimersByTime(2000);
    expect(timer).toHaveBeenLastCalledWith(2);

    vi.advanceTimersByTime(10000);
    const calls = timer.mock.calls.length;
    vi.advanceTimersByTime(10000);
    expect(timer.mock.calls.length).toBe(calls);
  });

  it('should not run the timer with autohide off', () => {
    fixture.componentRef.setInput('autohide', false);
    const timer = vi.fn();
    component.timer.subscribe(timer);
    component.setTimer();

    vi.advanceTimersByTime(10000);
    expect(timer).not.toHaveBeenCalled();
  });
});
