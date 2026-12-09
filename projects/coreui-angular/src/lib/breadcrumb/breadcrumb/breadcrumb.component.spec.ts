import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { BreadcrumbComponent } from './breadcrumb.component';

describe('BreadcrumbComponent', () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BreadcrumbComponent);
    await fixture.whenStable();

    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css classes', () => {
    expect(fixture.nativeElement.classList.contains('breadcrumb')).toBe(true);
  });

  it('should have aria-label attribute', () => {
    expect(fixture.nativeElement.getAttribute('aria-label')).toBe('breadcrumb');
  });

  it('should have role attribute', () => {
    expect(fixture.nativeElement.getAttribute('role')).toBe('navigation');
  });

  it('should be named breadcrumb by default, before the first render', () => {
    const created = TestBed.createComponent(BreadcrumbComponent);
    expect(created.nativeElement.getAttribute('aria-label')).toBe('breadcrumb');
    expect(created.componentInstance.ariaLabel()).toBeUndefined();
  });
});

@Component({
  selector: 'c-named-breadcrumb',
  template: `
    <c-breadcrumb aria-label="You are here"></c-breadcrumb>
    <c-breadcrumb [attr.aria-label]="label()"></c-breadcrumb>
    <c-breadcrumb [aria-label]="label()"></c-breadcrumb>
  `,
  imports: [BreadcrumbComponent]
})
class NamedBreadcrumbComponent {
  readonly label = signal<string | null>('You are here');
}

@Component({
  selector: 'c-input-named-breadcrumb',
  template: `
    <c-breadcrumb ariaLabel="Path"></c-breadcrumb>
    <c-breadcrumb aria-label="You are here" [ariaLabel]="ariaLabel()"></c-breadcrumb>
    <c-breadcrumb [ariaLabel]="$any(null)"></c-breadcrumb>
  `,
  imports: [BreadcrumbComponent]
})
class InputNamedBreadcrumbComponent {
  readonly ariaLabel = signal<string | undefined>('Path');
}

const names = (fixture: ComponentFixture<unknown>) =>
  fixture.debugElement
    .queryAll(By.directive(BreadcrumbComponent))
    .map(({ nativeElement }) => nativeElement.getAttribute('aria-label'));

describe('BreadcrumbComponent named by the page', () => {
  let fixture: ComponentFixture<NamedBreadcrumbComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(NamedBreadcrumbComponent);
    await fixture.whenStable();
  });

  it('should keep the aria-label of the page', async () => {
    expect(names(fixture)).toEqual(['You are here', 'You are here', 'You are here']);
    fixture.componentInstance.label.set('Path to this page');
    await fixture.whenStable();
    expect(names(fixture)).toEqual(['You are here', 'Path to this page', 'Path to this page']);
  });

  it('should drop the default when the page binds null', async () => {
    fixture.componentInstance.label.set(null);
    await fixture.whenStable();
    expect(names(fixture)).toEqual(['You are here', null, null]);
  });
});

describe('BreadcrumbComponent named by the deprecated ariaLabel', () => {
  let fixture: ComponentFixture<InputNamedBreadcrumbComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(InputNamedBreadcrumbComponent);
    await fixture.whenStable();
  });

  it('should take the name from ariaLabel, also over the aria-label of the page', async () => {
    expect(names(fixture).slice(0, 2)).toEqual(['Path', 'Path']);
    fixture.componentInstance.ariaLabel.set('Path to this page');
    await fixture.whenStable();
    expect(names(fixture).slice(0, 2)).toEqual(['Path', 'Path to this page']);
  });

  it('should keep the last name when ariaLabel is unset', async () => {
    fixture.componentInstance.ariaLabel.set(undefined);
    await fixture.whenStable();
    expect(names(fixture).slice(0, 2)).toEqual(['Path', 'Path']);
  });

  it('should keep the default name for a null ariaLabel', () => {
    expect(names(fixture)[2]).toBe('breadcrumb');
  });
});
