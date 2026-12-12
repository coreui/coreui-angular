import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { SidebarNavLinkComponent } from './sidebar-nav-link.component';
import { HtmlAttributesDirective } from '../../shared';
import { By } from '@angular/platform-browser';

describe('SidebarNavLinkComponent', () => {
  let component: SidebarNavLinkComponent;
  let fixture: ComponentFixture<SidebarNavLinkComponent>;
  let router: Router;
  let item: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HtmlAttributesDirective, SidebarNavLinkComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarNavLinkComponent);
    await fixture.whenStable();

    router = TestBed.inject(Router);
    component = fixture.componentInstance;

    item = {
      name: 'Dashboard',
      url: '/dashboard',
      icon: 'cil-speedometer',
      badge: {
        color: 'info',
        text: 'NEW'
      }
    };
    fixture.componentRef.setInput('item', item);

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have item with name "Dashboard"', () => {
    const link = fixture.debugElement.query(By.css('a')).nativeElement;
    expect(link.textContent).toContain('Dashboard');
  });

  it('should have correct URL', () => {
    const link = fixture.debugElement.query(By.css('a')).nativeElement;
    expect(link.getAttribute('href')).toBe('/dashboard');
  });

  it('should have correct icon class', () => {
    const icon = fixture.debugElement.query(By.css('.cil-speedometer')).nativeElement;
    expect(icon).toBeTruthy();
  });

  it('should hide the font icon from assistive technologies', () => {
    const icon = fixture.debugElement.query(By.css('.nav-icon')).nativeElement;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector('.cil-speedometer')).toBeTruthy();
  });

  it('should render a disabled link without href', async () => {
    fixture.componentRef.setInput('item', { name: 'Disabled', url: '/disabled', attributes: { disabled: true } });
    fixture.componentInstance.ngOnInit();
    await fixture.whenStable();
    expect(component.getLinkType()).toBe('disabled');
    expect(fixture.debugElement.query(By.css('a')).nativeElement.hasAttribute('href')).toBe(false);
  });

  it('should render an external link with its href', async () => {
    fixture.componentRef.setInput('item', { name: 'CoreUI', url: '/coreui', href: 'https://coreui.io' });
    fixture.componentInstance.ngOnInit();
    await fixture.whenStable();
    expect(component.getLinkType()).toBe('external');
    expect(fixture.debugElement.query(By.css('a')).nativeElement.getAttribute('href')).toBe('https://coreui.io');
  });

  it('should have badge with text "NEW"', () => {
    const badge = fixture.debugElement.query(By.css('.badge')).nativeElement;
    expect(badge.textContent).toContain('NEW');
    expect(badge.classList).toContain('bg-info');
  });
});

describe('SidebarNavLinkComponent aria-current', () => {
  it.each([
    ['page on the active link', { name: 'Dashboard', url: '/dashboard' }, 'page'],
    [
      'the value from linkProps',
      { name: 'Dashboard', url: '/dashboard', linkProps: { ariaCurrentWhenActive: 'location' } },
      'location'
    ],
    ['nothing on an inactive link', { name: 'Charts', url: '/charts' }, null]
  ])('should set %s', async (_, item, expected) => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    const fixture = TestBed.createComponent(SidebarNavLinkComponent);
    fixture.componentRef.setInput('item', item);
    await TestBed.inject(Router).navigateByUrl('/dashboard');
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    expect(fixture.nativeElement.querySelector('a').getAttribute('aria-current')).toBe(expected);
  });

  it('should set it on every link the router marks active, as the active class', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    const links = [
      { name: 'Dashboard', url: '/dashboard' },
      { name: 'Settings', url: '/dashboard/settings' }
    ].map((item) => {
      const fixture = TestBed.createComponent(SidebarNavLinkComponent);
      fixture.componentRef.setInput('item', item);
      return fixture;
    });
    await TestBed.inject(Router).navigateByUrl('/dashboard/settings');
    for (const fixture of links) {
      await fixture.whenStable();
    }
    await new Promise((resolve) => setTimeout(resolve));
    const anchors = links.map((fixture) => fixture.nativeElement.querySelector('a') as HTMLElement);
    expect(anchors.map((anchor) => [anchor.classList.contains('active'), anchor.getAttribute('aria-current')])).toEqual(
      [
        [true, 'page'],
        [true, 'page']
      ]
    );
  });
});
