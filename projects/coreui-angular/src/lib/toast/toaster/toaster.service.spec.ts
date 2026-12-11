import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { IToasterAction, ToasterService } from './toaster.service';
import { ToastComponent } from '../toast/toast.component';
import { ToastModule } from '../toast.module';
import { ToasterComponent } from './toaster.component';

describe('ToasterService', () => {
  let service: ToasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit on setState and not on subscribe', () => {
    const states: IToasterAction[] = [];
    service.toasterState$.subscribe((state) => states.push(state));

    service.setState({ show: false, placement: 'top-end' });

    expect(states).toEqual([{ show: false, placement: 'top-end' }]);
  });

  it('should not hand a closed and destroyed toast to a later subscriber', async () => {
    const fixture = TestBed.createComponent(ToastComponent);
    const toast = fixture.componentInstance;
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    toast.onClose();
    fixture.destroy();

    const toasts: (ToastComponent | undefined)[] = [];
    service.toasterState$.subscribe((state) => toasts.push(state.toast));

    expect(toasts).not.toContain(toast);
  });
});

@Component({
  template: `
    <c-toast />
    <c-toaster>
      <c-toast />
    </c-toaster>
  `,
  imports: [ToastModule]
})
class ModuleToastComponent {}

describe('ToasterService with ToastModule', () => {
  let fixture: ComponentFixture<ModuleToastComponent>;
  let toasts: ToastComponent[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(ModuleToastComponent);
    await fixture.whenStable();
    toasts = fixture.debugElement.queryAll(By.directive(ToastComponent)).map((toast) => toast.componentInstance);
  });

  it('should give a toast outside c-toaster of a component that imports ToastModule the root service', () => {
    expect(toasts[0].toasterService).toBe(TestBed.inject(ToasterService));
  });

  it('should give a toast inside c-toaster the service of its toaster', () => {
    const toaster = fixture.debugElement.query(By.directive(ToasterComponent));
    expect(toasts[1].toasterService).toBe(toaster.injector.get(ToasterService));
    expect(toasts[1].toasterService).not.toBe(TestBed.inject(ToasterService));
  });
});
