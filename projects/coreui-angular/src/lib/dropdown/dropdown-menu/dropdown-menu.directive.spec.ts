import { Component, DebugElement, DOCUMENT, ElementRef, Renderer2, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DropdownAlignment } from '../../coreui.types';
import { DropdownService } from '../dropdown.service';
import { DropdownMenuDirective } from './dropdown-menu.directive';
import { DropdownComponent, DropdownToggleDirective } from '../dropdown/dropdown.component';
import { DropdownItemDirective } from '../dropdown-item/dropdown-item.directive';
import { ButtonDirective } from '../../button';

class MockElementRef extends ElementRef {}

@Component({
  template: `
    <c-dropdown #dropdown="cDropdown" [popper]="popper()" [(visible)]="visible">
      <button cButton cDropdownToggle color="secondary">Dropdown button</button>
      <ul cDropdownMenu [alignment]="alignment()">
        <li>
          <button cDropdownItem [active]="true" tabIndex="0" #item="cDropdownItem">Action</button>
        </li>
      </ul>
    </c-dropdown>
  `,
  imports: [DropdownComponent, DropdownMenuDirective, DropdownItemDirective, ButtonDirective, DropdownToggleDirective]
})
class TestComponent {
  readonly visible = signal(true);
  readonly alignment = signal<DropdownAlignment | undefined>(undefined);
  readonly popper = signal(true);
  readonly dropdown = viewChild(DropdownComponent);
  readonly menu = viewChild(DropdownMenuDirective);
  readonly item = viewChild(DropdownItemDirective);
}

describe('DropdownMenuDirective', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let dropdownRef: DebugElement;
  let elementRef: DebugElement;
  let itemRef: DebugElement;
  let document: Document;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TestComponent],
      providers: [{ provide: ElementRef, useClass: MockElementRef }, Renderer2, DropdownService]
    });
    document = TestBed.inject(DOCUMENT);
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    dropdownRef = fixture.debugElement.query(By.directive(DropdownComponent));
    elementRef = fixture.debugElement.query(By.directive(DropdownMenuDirective));
    itemRef = fixture.debugElement.query(By.directive(DropdownItemDirective));
    component.visible.set(true);
    await fixture.whenStable(); // initial binding
  });

  it('should create an instance', () => {
    TestBed.runInInjectionContext(() => {
      const directive = new DropdownMenuDirective();
      expect(directive).toBeTruthy();
    });
  });

  it('should have css classes', async () => {
    component.visible.set(false);
    await fixture.whenStable();
    expect(dropdownRef.nativeElement.classList.contains('show')).toBe(false);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu')).toBe(true);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-end')).toBe(false);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-start')).toBe(false);
    expect(elementRef.nativeElement.classList.contains('show')).toBe(false);
    component.visible.set(true);
    component.alignment.set('end');
    await fixture.whenStable();
    expect(dropdownRef.nativeElement.classList.contains('show')).toBe(true);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-end')).toBe(true);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-start')).toBe(false);
    expect(elementRef.nativeElement.classList.contains('show')).toBe(true);
    component.alignment.set('start');
    await fixture.whenStable();
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-end')).toBe(false);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-start')).toBe(true);
    component.alignment.set({ xs: 'end', lg: 'start' });
    await fixture.whenStable();
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-end')).toBe(true);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-lg-start')).toBe(true);
    component.alignment.set(undefined);
    await fixture.whenStable();
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-end')).toBe(false);
    expect(elementRef.nativeElement.classList.contains('dropdown-menu-start')).toBe(false);
  });

  it('should set data-coreui-popper when dynamic positioning is off', async () => {
    expect(elementRef.nativeElement.hasAttribute('data-coreui-popper')).toBe(false);
    component.alignment.set({ xs: 'end', lg: 'start' });
    await fixture.whenStable();
    expect(elementRef.nativeElement.getAttribute('data-coreui-popper')).toBe('static');
    component.alignment.set('end');
    await fixture.whenStable();
    expect(elementRef.nativeElement.hasAttribute('data-coreui-popper')).toBe(false);
    component.popper.set(false);
    await fixture.whenStable();
    expect(elementRef.nativeElement.getAttribute('data-coreui-popper')).toBe('static');
  });

  it('should call event handling functions', async () => {
    expect(document.activeElement).not.toEqual(elementRef.nativeElement);
    elementRef.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    elementRef.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab' }));
    component.visible.set(true);
    await fixture.whenStable();
    elementRef.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    elementRef.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', keyCode: 40 }));
    expect(document.activeElement).toEqual(itemRef.nativeElement);
    elementRef.nativeElement.focus();
    await fixture.whenStable();
    expect(document.activeElement).toEqual(itemRef.nativeElement);
  });
});

@Component({
  template: `
    <c-dropdown visible>
      <button cDropdownToggle>Dropdown button</button>
      <ul cDropdownMenu>
        <li><button cDropdownItem id="button">Action</button></li>
        <li><input type="button" cDropdownItem id="inputItem" value="Go" /></li>
        <li><a cDropdownItem href="#" id="link">Link</a></li>
        <li><input id="field" /></li>
        <li><input type="checkbox" id="check" /></li>
      </ul>
    </c-dropdown>
  `,
  imports: [DropdownComponent, DropdownMenuDirective, DropdownItemDirective, DropdownToggleDirective]
})
class SpaceTestComponent {}

@Component({
  template: `
    <c-dropdown visible>
      <button cDropdownToggle>Dropdown button</button>
      <ul cDropdownMenu>
        <li><button cDropdownItem id="first">First</button></li>
        <li><div id="widget" tabindex="0" (keydown)="handle($event)"></div></li>
        <li><button cDropdownItem id="last">Last</button></li>
      </ul>
    </c-dropdown>
  `,
  imports: [DropdownComponent, DropdownMenuDirective, DropdownItemDirective, DropdownToggleDirective]
})
class WidgetTestComponent {
  handles = true;

  handle($event: KeyboardEvent): void {
    if (this.handles) {
      $event.preventDefault();
    }
  }
}

describe('DropdownMenuDirective Space', () => {
  it('should prevent page scroll on Space only for targets without native Space handling', async () => {
    const fixture = TestBed.createComponent(SpaceTestComponent);
    await fixture.whenStable();
    const menu = fixture.debugElement.query(By.directive(DropdownMenuDirective)).nativeElement;
    const press = (target: HTMLElement, code: string) => {
      const event = new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };

    expect(press(menu.querySelector('#button'), 'Space')).toBe(false);
    expect(press(menu.querySelector('#inputItem'), 'Space')).toBe(false);
    expect(press(menu.querySelector('#field'), 'Space')).toBe(false);
    expect(press(menu.querySelector('#check'), 'Space')).toBe(false);
    expect(press(menu.querySelector('#link'), 'Space')).toBe(true);
    expect(press(menu, 'Space')).toBe(true);
    expect(press(menu.querySelector('#button'), 'ArrowDown')).toBe(true);
  });

  it('should move the arrows from an input button item', async () => {
    const fixture = TestBed.createComponent(SpaceTestComponent);
    await fixture.whenStable();
    const menu = fixture.debugElement.query(By.directive(DropdownMenuDirective)).nativeElement;
    const inputItem: HTMLInputElement = menu.querySelector('#inputItem');
    inputItem.focus();
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', keyCode: 40, bubbles: true, cancelable: true });
    inputItem.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(menu.querySelector('#link'));
  });

  it('should leave every key to a form control inside the menu', async () => {
    const fixture = TestBed.createComponent(SpaceTestComponent);
    await fixture.whenStable();
    const menu = fixture.debugElement.query(By.directive(DropdownMenuDirective)).nativeElement;
    const field: HTMLInputElement = menu.querySelector('#field');
    field.focus();
    for (const [key, keyCode] of [
      ['Home', 36],
      ['End', 35],
      ['ArrowDown', 40],
      ['ArrowUp', 38]
    ] as const) {
      const event = new KeyboardEvent('keydown', { key, keyCode, bubbles: true, cancelable: true });
      field.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(field);
    }
  });

  it('should leave a key that a widget inside the menu already handled', async () => {
    const fixture = TestBed.createComponent(WidgetTestComponent);
    await fixture.whenStable();
    const widget: HTMLElement = fixture.nativeElement.querySelector('#widget');
    widget.focus();
    for (const [key, keyCode] of [
      ['ArrowDown', 40],
      ['ArrowUp', 38],
      ['Home', 36],
      ['End', 35],
      ['PageUp', 33],
      ['PageDown', 34]
    ] as const) {
      widget.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, keyCode, bubbles: true, cancelable: true }));
      expect(document.activeElement).toBe(widget);
    }
  });

  for (const [key, keyCode, target] of [
    ['ArrowDown', 40, '#first'],
    ['ArrowUp', 38, '#last'],
    ['Home', 36, '#first'],
    ['End', 35, '#last']
  ] as const) {
    it(`should move with ${key} from a widget inside the menu that leaves the key unhandled`, async () => {
      const fixture = TestBed.createComponent(WidgetTestComponent);
      fixture.componentInstance.handles = false;
      await fixture.whenStable();
      const widget: HTMLElement = fixture.nativeElement.querySelector('#widget');
      widget.focus();
      widget.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, keyCode, bubbles: true, cancelable: true }));
      expect(document.activeElement).toBe(fixture.nativeElement.querySelector(target));
    });
  }
});
