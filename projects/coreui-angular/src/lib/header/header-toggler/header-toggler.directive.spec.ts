import { Component, signal } from '@angular/core';
import { ComponentFixture, DirectiveFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HeaderTogglerDirective } from './header-toggler.directive';

@Component({
  selector: 'c-named-header-toggler',
  template: `
    <button cHeaderToggler aria-label="Toggle sidebar navigation"></button>
    <button cHeaderToggler [attr.aria-label]="label()"></button>
    <button cHeaderToggler [aria-label]="label()"></button>
  `,
  imports: [HeaderTogglerDirective]
})
class NamedHeaderTogglerComponent {
  readonly label = signal<string | null>('Toggle sidebar navigation');
}

@Component({
  selector: 'c-input-named-header-toggler',
  template: `
    <button cHeaderToggler ariaLabel="Menu"></button>
    <button cHeaderToggler aria-label="Toggle sidebar navigation" [ariaLabel]="ariaLabel()"></button>
    <button cHeaderToggler [ariaLabel]="$any(null)"></button>
  `,
  imports: [HeaderTogglerDirective]
})
class InputNamedHeaderTogglerComponent {
  readonly ariaLabel = signal<string | undefined>('Menu');
}

const names = (fixture: ComponentFixture<unknown>) =>
  fixture.debugElement
    .queryAll(By.directive(HeaderTogglerDirective))
    .map(({ nativeElement }) => nativeElement.getAttribute('aria-label'));

describe('HeaderTogglerDirective', () => {
  let fixture: DirectiveFixture<HeaderTogglerDirective>;

  beforeEach(async () => {
    fixture = TestBed.createDirective(HeaderTogglerDirective, { tagName: 'button' });
    await fixture.whenStable();
  });

  it('should create an instance', () => {
    expect(fixture.directiveInstance).toBeTruthy();
  });

  it('should have css class', () => {
    expect(fixture.nativeElement.classList.contains('header-toggler')).toBe(true);
  });

  it('should set attributes', () => {
    expect(fixture.nativeElement.getAttribute('type')).toBe('button');
    expect(fixture.nativeElement.getAttribute('aria-label')).toBe('Toggle navigation');
  });

  it('should be named Toggle navigation by default, before the first render', () => {
    const created = TestBed.createDirective(HeaderTogglerDirective, { tagName: 'button' });
    expect(created.nativeElement.getAttribute('aria-label')).toBe('Toggle navigation');
    expect(created.directiveInstance.ariaLabel()).toBeUndefined();
  });
});

describe('HeaderTogglerDirective named by the page', () => {
  let fixture: ComponentFixture<NamedHeaderTogglerComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(NamedHeaderTogglerComponent);
    await fixture.whenStable();
  });

  it('should keep the aria-label of the page', async () => {
    expect(names(fixture)).toEqual([
      'Toggle sidebar navigation',
      'Toggle sidebar navigation',
      'Toggle sidebar navigation'
    ]);
    fixture.componentInstance.label.set('Open the menu');
    await fixture.whenStable();
    expect(names(fixture)).toEqual(['Toggle sidebar navigation', 'Open the menu', 'Open the menu']);
  });

  it('should drop the default when the page binds null', async () => {
    fixture.componentInstance.label.set(null);
    await fixture.whenStable();
    expect(names(fixture)).toEqual(['Toggle sidebar navigation', null, null]);
  });
});

describe('HeaderTogglerDirective named by the deprecated ariaLabel', () => {
  let fixture: ComponentFixture<InputNamedHeaderTogglerComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(InputNamedHeaderTogglerComponent);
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
