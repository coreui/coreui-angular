import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ApplicationRef,
  Component,
  ComponentRef,
  ErrorHandler,
  forwardRef,
  OnInit,
  signal,
  viewChild
} from '@angular/core';
import { By } from '@angular/platform-browser';

import { ToasterComponent } from './toaster.component';
import { ToasterHostDirective } from './toaster-host.directive';
import { ToasterService } from './toaster.service';
import { ToastComponent } from '../toast/toast.component';
import { ToastCloseDirective } from '../toast-close.directive';
import { ToastHeaderComponent } from '../toast-header/toast-header.component';

describe('ToasterComponent', () => {
  let component: ToasterComponent;
  let fixture: ComponentFixture<ToasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToasterComponent, ToasterHostDirective]
    }).compileComponents();

    fixture = TestBed.createComponent(ToasterComponent);
    await fixture.whenStable();

    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css classes', () => {
    expect(fixture.nativeElement.classList.contains('toaster')).toBe(true);
    expect(fixture.nativeElement.classList.contains('toast-container')).toBe(true);
  });
});

@Component({
  selector: 'c-recording-toast',
  template: '<c-toast-header />',
  imports: [ToastHeaderComponent],
  providers: [{ provide: ToastComponent, useExisting: forwardRef(() => RecordingToastComponent) }]
})
class RecordingToastComponent extends ToastComponent {
  readonly emitted: boolean[] = [];

  constructor() {
    super();
    this.visibleChange.subscribe((visible) => this.emitted.push(visible));
  }
}

describe('ToasterComponent dynamic toasts', () => {
  let fixture: ComponentFixture<ToasterComponent>;
  let toaster: ToasterComponent;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ToasterComponent);
    fixture.componentRef.setInput('placement', 'bottom-start');
    await fixture.whenStable();
    toaster = fixture.componentInstance;
  });

  it('should add a visible toast with its props, placement and index', async () => {
    const first = toaster.addToast(ToastComponent, { color: 'success', delay: 0 });
    const second = toaster.addToast(ToastComponent, { color: 'danger', delay: 0 });
    await fixture.whenStable();

    expect(first.instance.color()).toBe('success');
    expect(first.instance.placement).toBe('bottom-start');
    expect(first.instance.dynamic()).toBe(true);
    expect(first.instance.visible).toBe(true);
    expect(first.instance.index()).toBe(0);
    expect(second.instance.index()).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('c-toast').length).toBe(2);
  });

  it('should hide a dynamic toast on close and destroy it after the next render', async () => {
    const toastRef = toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();
    const visibleChange = vi.fn();
    toastRef.instance.visibleChange.subscribe(visibleChange);

    toastRef.instance.onClose();
    expect(toastRef.hostView.destroyed).toBe(false);
    await fixture.whenStable();

    expect(toastRef.instance.visible).toBe(false);
    expect(visibleChange).toHaveBeenCalledWith(false);
    expect(toastRef.hostView.destroyed).toBe(true);
  });

  it('should emit visibleChange before it destroys a closed dynamic toast', async () => {
    const toastRef = toaster.addToast(ToastComponent, { delay: 0 });
    const events: string[] = [];
    toastRef.instance.visibleChange.subscribe((visible: boolean) => events.push(`visible ${visible}`));
    toastRef.onDestroy(() => events.push('destroyed'));
    await fixture.whenStable();

    toastRef.instance.onClose();
    await fixture.whenStable();

    expect(events).toEqual(['visible true', 'visible false', 'destroyed']);
  });

  it('should emit visibleChange once per change when the close button hides a dynamic toast', async () => {
    const toastRef = toaster.addToast(RecordingToastComponent, { delay: 0 });
    const emitted: boolean[] = [];
    toastRef.instance.visibleChange.subscribe((visible: boolean) => emitted.push(visible));
    await fixture.whenStable();

    toastRef.location.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    expect(emitted).toEqual([true, false]);
    expect(toastRef.instance.emitted).toEqual([true, false]);
  });

  it('should emit visibleChange once per change when a dynamic toast hides after its delay', async () => {
    const toastRef = toaster.addToast(ToastComponent, { delay: 30 });
    const emitted: boolean[] = [];
    toastRef.instance.visibleChange.subscribe((visible: boolean) => emitted.push(visible));
    await fixture.whenStable();

    await new Promise((resolve) => setTimeout(resolve, 100));
    await fixture.whenStable();

    expect(emitted).toEqual([true, false]);
  });

  it('should emit visibleChange once when a dynamic toast is closed again', async () => {
    const toastRef = toaster.addToast(ToastComponent, { delay: 0 });
    const emitted: boolean[] = [];
    toastRef.instance.visibleChange.subscribe((visible: boolean) => emitted.push(visible));
    await fixture.whenStable();

    toastRef.instance.onClose();
    toastRef.instance.onClose();
    await fixture.whenStable();
    expect(toastRef.hostView.destroyed).toBe(true);
    toastRef.instance.onClose();
    await fixture.whenStable();

    expect(emitted).toEqual([true, false]);
  });

  it('should not emit visibleChange for a dynamic toast closed before it renders', async () => {
    const toastRef = toaster.addToast(ToastComponent, { delay: 0 });
    const emitted: boolean[] = [];
    toastRef.instance.visibleChange.subscribe((visible: boolean) => emitted.push(visible));

    toastRef.instance.onClose();
    await fixture.whenStable();

    expect(emitted).toEqual([]);
  });

  it('should leave other dynamic toasts on close', async () => {
    const closed = toaster.addToast(ToastComponent, { delay: 0 });
    const kept = toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();

    fixture.debugElement.injector.get(ToasterService).setState({ show: false, toast: closed.instance });
    await fixture.whenStable();

    expect(closed.hostView.destroyed).toBe(true);
    expect(kept.hostView.destroyed).toBe(false);
    expect(kept.instance.visible).toBe(true);
    expect(toaster.toastsDynamic.map((toastRef) => [closed, kept].indexOf(toastRef))).toEqual([1]);
  });

  it('should drop a dynamic toast the page destroys from toastsDynamic', async () => {
    const first = toaster.addToast(ToastComponent, { delay: 0 });
    const middle = toaster.addToast(ToastComponent, { delay: 0 });
    const last = toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();

    middle.destroy();

    expect(toaster.toastsDynamic.map((toastRef) => [first, middle, last].indexOf(toastRef))).toEqual([0, 2]);
  });

  it('should let a loop over toastsDynamic destroy every dynamic toast', async () => {
    const toasts = [0, 1, 2].map(() => toaster.addToast(ToastComponent, { delay: 0 }));
    await fixture.whenStable();

    toaster.toastsDynamic.forEach((toastRef) => toastRef.destroy());

    expect(toasts.map((toastRef) => toastRef.hostView.destroyed)).toEqual([true, true, true]);
    expect(toaster.toastsDynamic).toHaveLength(0);
  });

  it('should empty toastsDynamic when the toaster is destroyed', async () => {
    toaster.addToast(ToastComponent, { delay: 0 });
    toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();

    fixture.destroy();

    expect(toaster.toastsDynamic).toHaveLength(0);
  });

  it('should drop the pending destroy of a closed toast when the toaster is destroyed first', async () => {
    const toastRef = toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();
    const destroy = vi.spyOn(toastRef, 'destroy');
    const handleError = vi.spyOn(TestBed.inject(ErrorHandler), 'handleError');

    toastRef.instance.onClose();
    fixture.destroy();
    await TestBed.inject(ApplicationRef).whenStable();

    expect(toastRef.hostView.destroyed).toBe(true);
    expect(destroy.mock.calls.length).toBe(0);
    expect(handleError.mock.calls.length).toBe(0);
  });

  it('should drop the pending destroy of a closed toast the page destroys first', async () => {
    const toastRef = toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();
    const destroy = vi.spyOn(toastRef, 'destroy');

    toastRef.instance.onClose();
    toastRef.destroy();
    await fixture.whenStable();

    expect(destroy.mock.calls.length).toBe(1);
  });

  it('should keep numbering dynamic toasts after one is destroyed', async () => {
    const first = toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();
    first.destroy();

    const second = toaster.addToast(ToastComponent, { delay: 0 });
    const third = toaster.addToast(ToastComponent, { delay: 0 });
    await fixture.whenStable();

    expect(second.instance.index()).toBe(1);
    expect(third.instance.index()).toBe(2);
  });
});

@Component({
  template: `
    <c-toaster>
      <c-toast #toast [visible]="visible()" [delay]="delay()" (visibleChange)="emitted.push($event)">
        <button [cToastClose]="toast" id="close">Close</button>
      </c-toast>
    </c-toaster>
  `,
  imports: [ToasterComponent, ToastComponent, ToastCloseDirective]
})
class DeclaredToastComponent {
  readonly delay = signal(0);
  readonly emitted: boolean[] = [];
  readonly visible = signal(true);
  readonly toast = viewChild.required(ToastComponent);
}

describe('ToasterComponent declared toasts', () => {
  let fixture: ComponentFixture<DeclaredToastComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(DeclaredToastComponent);
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should hide a toast declared in the template on close', async () => {
    const toast = fixture.componentInstance.toast();
    expect(toast.visible).toBe(true);

    fixture.nativeElement.querySelector('#close').click();
    await fixture.whenStable();

    expect(toast.visible).toBe(false);
    expect(fixture.debugElement.query(By.directive(ToastComponent)).nativeElement.inert).toBe(true);
  });

  it('should emit visibleChange once per change for a toast declared in the template', async () => {
    fixture.nativeElement.querySelector('#close').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.emitted).toEqual([true, false]);
  });

  it('should hide a toast after its delay and not while hovered', async () => {
    fixture.componentInstance.visible.set(false);
    await fixture.whenStable();
    vi.useFakeTimers();
    fixture.componentInstance.delay.set(5000);
    fixture.componentInstance.visible.set(true);
    fixture.detectChanges();
    const toast = fixture.componentInstance.toast();
    const host: HTMLElement = fixture.debugElement.query(By.directive(ToastComponent)).nativeElement;

    host.dispatchEvent(new MouseEvent('mouseover'));
    vi.advanceTimersByTime(10000);
    expect(toast.visible).toBe(true);

    host.dispatchEvent(new MouseEvent('mouseout'));
    vi.advanceTimersByTime(4999);
    expect(toast.visible).toBe(true);
    vi.advanceTimersByTime(1);
    expect(toast.visible).toBe(false);
  });
});

@Component({
  template: `<c-toaster />`,
  imports: [ToasterComponent]
})
class ClosingOnInitComponent implements OnInit {
  readonly toaster = viewChild.required(ToasterComponent);
  toastRef?: ComponentRef<ToastComponent>;

  ngOnInit(): void {
    this.toastRef = this.toaster().addToast(ToastComponent, { delay: 0 });
    this.toastRef.instance.onClose();
  }
}

describe('ToasterComponent state subscription', () => {
  it('should remove a dynamic toast closed before the toaster initialises', async () => {
    const fixture = TestBed.createComponent(ClosingOnInitComponent);
    await fixture.whenStable();

    expect(fixture.componentInstance.toastRef?.hostView.destroyed).toBe(true);
  });
});
