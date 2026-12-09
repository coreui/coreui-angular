import { Component, DebugElement, ElementRef, Renderer2, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavbarTogglerDirective } from './navbar-toggler.directive';
import { By } from '@angular/platform-browser';
import { CollapseDirective } from '../../collapse';

class MockElementRef extends ElementRef {}

@Component({
  imports: [NavbarTogglerDirective, CollapseDirective],
  template: `
    <button [cNavbarToggler]="collapseRef"></button>
    <div #collapseRef="cCollapse" navbar cCollapse>test</div>
  `
})
class TestComponent {}

describe('NavbarTogglerDirective', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let debugElement: DebugElement;
  let debugElementCollapse: DebugElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TestComponent],
      providers: [Renderer2, { provide: ElementRef, useValue: MockElementRef }]
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement.query(By.directive(NavbarTogglerDirective));
    debugElementCollapse = fixture.debugElement.query(By.directive(CollapseDirective));
    await fixture.whenStable();
  });

  it('should create an instance', () => {
    TestBed.runInInjectionContext(() => {
      const directive = new NavbarTogglerDirective();
      expect(directive).toBeTruthy();
    });
  });

  it('should have css classes', () => {
    expect(debugElement.nativeElement.classList.contains('navbar-toggler')).toBe(true);
  });

  it('should have default aria-label', () => {
    expect(debugElement.nativeElement.getAttribute('aria-label')).toBe('Toggle navigation');
  });

  it('should be named Toggle navigation by default, before the first render', () => {
    const created = TestBed.createDirective(NavbarTogglerDirective, { tagName: 'button' });
    expect(created.nativeElement.getAttribute('aria-label')).toBe('Toggle navigation');
    expect(created.directiveInstance.ariaLabel()).toBeUndefined();
  });

  it('should have default type', () => {
    expect(debugElement.nativeElement.getAttribute('type')).toBe('button');
  });

  it('should toggle collapse on click', async () => {
    const collapseRef = debugElementCollapse.injector.get(CollapseDirective);
    expect(collapseRef.visible()).toBe(false);
    fixture.autoDetectChanges();
    debugElement.nativeElement.dispatchEvent(new Event('click'));
    expect(collapseRef.visible()).toBe(true);
    debugElement.nativeElement.dispatchEvent(new Event('click'));
    expect(collapseRef.visible()).toBe(false);
  });

  it('should add default icon', () => {
    const directive = debugElement.injector.get(NavbarTogglerDirective);
    directive.addDefaultIcon();
    const renderer = debugElement.injector.get(Renderer2);
    const span = debugElement.nativeElement.querySelector('span');
    expect(span).toBeTruthy();
    expect(span.classList.contains('navbar-toggler-icon')).toBe(true);
  });
});

@Component({
  selector: 'c-named-navbar-toggler',
  template: `
    <button [cNavbarToggler]="undefined" aria-label="Toggle main menu"></button>
    <button [cNavbarToggler]="undefined" [attr.aria-label]="label()"></button>
    <button [cNavbarToggler]="undefined" [aria-label]="label()"></button>
  `,
  imports: [NavbarTogglerDirective]
})
class NamedNavbarTogglerComponent {
  readonly label = signal<string | null>('Toggle main menu');
}

@Component({
  selector: 'c-input-named-navbar-toggler',
  template: `
    <button [cNavbarToggler]="undefined" ariaLabel="Menu"></button>
    <button [cNavbarToggler]="undefined" aria-label="Toggle main menu" [ariaLabel]="ariaLabel()"></button>
    <button [cNavbarToggler]="undefined" [ariaLabel]="$any(null)"></button>
  `,
  imports: [NavbarTogglerDirective]
})
class InputNamedNavbarTogglerComponent {
  readonly ariaLabel = signal<string | undefined>('Menu');
}

const names = (fixture: ComponentFixture<unknown>) =>
  fixture.debugElement
    .queryAll(By.directive(NavbarTogglerDirective))
    .map(({ nativeElement }) => nativeElement.getAttribute('aria-label'));

describe('NavbarTogglerDirective named by the page', () => {
  let fixture: ComponentFixture<NamedNavbarTogglerComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(NamedNavbarTogglerComponent);
    await fixture.whenStable();
  });

  it('should keep the aria-label of the page', async () => {
    expect(names(fixture)).toEqual(['Toggle main menu', 'Toggle main menu', 'Toggle main menu']);
    fixture.componentInstance.label.set('Open the menu');
    await fixture.whenStable();
    expect(names(fixture)).toEqual(['Toggle main menu', 'Open the menu', 'Open the menu']);
  });

  it('should drop the default when the page binds null', async () => {
    fixture.componentInstance.label.set(null);
    await fixture.whenStable();
    expect(names(fixture)).toEqual(['Toggle main menu', null, null]);
  });
});

describe('NavbarTogglerDirective named by the deprecated ariaLabel', () => {
  let fixture: ComponentFixture<InputNamedNavbarTogglerComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(InputNamedNavbarTogglerComponent);
    await fixture.whenStable();
  });

  it('should take the name from ariaLabel, also over the aria-label of the page', async () => {
    expect(names(fixture).slice(0, 2)).toEqual(['Menu', 'Menu']);
    fixture.componentInstance.ariaLabel.set('Open the menu');
    await fixture.whenStable();
    expect(names(fixture).slice(0, 2)).toEqual(['Menu', 'Open the menu']);
  });

  it('should keep the last name when ariaLabel is unset', async () => {
    fixture.componentInstance.ariaLabel.set(undefined);
    await fixture.whenStable();
    expect(names(fixture).slice(0, 2)).toEqual(['Menu', 'Menu']);
  });

  it('should keep the default name for a null ariaLabel', () => {
    expect(names(fixture)[2]).toBe('Toggle navigation');
  });
});
