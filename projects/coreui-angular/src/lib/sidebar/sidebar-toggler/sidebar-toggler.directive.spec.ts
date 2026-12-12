import { Component, inputBinding, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SidebarService } from '../sidebar.service';
import { SidebarTogglerDirective } from './sidebar-toggler.directive';

@Component({
  selector: 'c-named-sidebar-toggler',
  template: `
    <button cSidebarToggler aria-label="Toggle sidebar fold"></button>
    <button cSidebarToggler [attr.aria-label]="label()"></button>
    <button cSidebarToggler [aria-label]="label()"></button>
  `,
  imports: [SidebarTogglerDirective]
})
class NamedSidebarTogglerComponent {
  readonly label = signal<string | null>('Toggle sidebar fold');
}

describe('SidebarTogglerDirective', () => {
  it('should create an instance', () => {
    const fixture = TestBed.createDirective(SidebarTogglerDirective, { tagName: 'button' });
    expect(fixture.directiveInstance).toBeTruthy();
  });

  it('should have css class, role and styles', async () => {
    const fixture = TestBed.createDirective(SidebarTogglerDirective, { tagName: 'button' });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.classList.contains('sidebar-toggler')).toBe(true);
    expect(element.getAttribute('role')).toBe('button');
    expect(element.style.cursor).toBe('pointer');
  });

  it('should be named Toggle sidebar by default, before the first render', () => {
    const fixture = TestBed.createDirective(SidebarTogglerDirective, { tagName: 'button' });
    expect(fixture.nativeElement.getAttribute('aria-label')).toBe('Toggle sidebar');
  });

  it('should toggle the sidebar on click', async () => {
    const fixture = TestBed.createDirective(SidebarTogglerDirective, {
      tagName: 'button',
      bindings: [inputBinding('cSidebarToggler', () => 'sidebar-1'), inputBinding('toggle', () => 'unfoldable')]
    });
    await fixture.whenStable();
    const toggle = vi.spyOn(TestBed.inject(SidebarService), 'toggle');
    (fixture.nativeElement as HTMLElement).click();
    expect(toggle).toHaveBeenCalledWith({ toggle: 'unfoldable', id: 'sidebar-1', trigger: fixture.nativeElement });
  });
});

describe('SidebarTogglerDirective named by the page', () => {
  let fixture: ComponentFixture<NamedSidebarTogglerComponent>;

  const names = () =>
    fixture.debugElement
      .queryAll(By.directive(SidebarTogglerDirective))
      .map(({ nativeElement }) => nativeElement.getAttribute('aria-label'));

  beforeEach(async () => {
    fixture = TestBed.createComponent(NamedSidebarTogglerComponent);
    await fixture.whenStable();
  });

  it('should keep the aria-label of the page', async () => {
    expect(names()).toEqual(['Toggle sidebar fold', 'Toggle sidebar fold', 'Toggle sidebar fold']);
    fixture.componentInstance.label.set('Fold the sidebar');
    await fixture.whenStable();
    expect(names()).toEqual(['Toggle sidebar fold', 'Fold the sidebar', 'Fold the sidebar']);
  });

  it('should drop the default when the page binds null', async () => {
    fixture.componentInstance.label.set(null);
    await fixture.whenStable();
    expect(names()).toEqual(['Toggle sidebar fold', null, null]);
  });
});
