import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { map } from 'rxjs/operators';

import { SidebarComponent } from './sidebar.component';
import { ISidebarAction, SidebarService } from '../sidebar.service';
import { SidebarModule } from '../sidebar.module';
import { SidebarNavComponent } from '../sidebar-nav/sidebar-nav.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    await fixture.whenStable();

    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css classes', () => {
    expect(fixture.nativeElement.classList.contains('sidebar-fixed')).toBe(true);
  });

  it('should toggle inert with visibility', async () => {
    expect(fixture.nativeElement.inert).toBe(true);

    component.sidebarState = { visible: true };
    await fixture.whenStable();
    expect(fixture.nativeElement.inert).toBeFalsy();

    component.sidebarState = { visible: false };
    await fixture.whenStable();
    expect(fixture.nativeElement.inert).toBe(true);
  });

  it('should apply the first input set after the first render', async () => {
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains('show')).toBe(true);
    expect(component.sidebarState.visible).toBe(true);
  });

  it('should clear the backdrop when a visible mobile sidebar is destroyed', async () => {
    component.sidebarState = { mobile: true, visible: true };
    await fixture.whenStable();
    expect(document.querySelector('.sidebar-backdrop')).not.toBeNull();

    fixture.destroy();

    expect(document.querySelector('.sidebar-backdrop')).toBeNull();
  });
});

@Component({
  template: `
    <c-sidebar id="start"></c-sidebar>
    <c-sidebar id="end" placement="end"></c-sidebar>
  `,
  imports: [SidebarComponent]
})
class TwoSidebarsComponent {}

describe('SidebarComponent state', () => {
  let fixture: ComponentFixture<TwoSidebarsComponent>;
  let service: SidebarService;
  let start: SidebarComponent;
  let startElement: HTMLElement;
  let endElement: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TwoSidebarsComponent);
    await fixture.whenStable();
    service = TestBed.inject(SidebarService);
    const [startRef, endRef] = fixture.debugElement.queryAll(By.directive(SidebarComponent));
    start = startRef.componentInstance;
    startElement = startRef.nativeElement;
    endElement = endRef.nativeElement;
  });

  it('should toggle the visibility through the sidebar service', async () => {
    service.toggle({ toggle: 'visible', sidebar: start });
    await fixture.whenStable();
    expect(startElement.classList.contains('show')).toBe(true);
    expect(startElement.inert).toBeFalsy();
    expect(endElement.classList.contains('hide')).toBe(true);

    service.toggle({ toggle: 'visible', sidebar: start });
    await fixture.whenStable();
    expect(startElement.classList.contains('hide')).toBe(true);
    expect(startElement.inert).toBe(true);
  });

  it('should toggle unfoldable through the sidebar service', async () => {
    service.toggle({ toggle: 'unfoldable', sidebar: start });
    await fixture.whenStable();
    expect(startElement.classList.contains('sidebar-narrow-unfoldable')).toBe(true);

    service.toggle({ toggle: 'unfoldable', sidebar: start });
    await fixture.whenStable();
    expect(startElement.classList.contains('sidebar-narrow-unfoldable')).toBe(false);
  });

  it('should apply a state addressed by id only to that sidebar', async () => {
    service.toggle({ id: 'end', visible: true });
    await fixture.whenStable();
    expect(endElement.classList.contains('show')).toBe(true);
    expect(startElement.classList.contains('hide')).toBe(true);
  });

  it('should apply a state with a sidebar reference only to that sidebar', async () => {
    service.toggle({ toggle: 'visible', sidebar: start, id: 'end' });
    await fixture.whenStable();
    expect(startElement.classList.contains('show')).toBe(true);
    expect(endElement.classList.contains('hide')).toBe(true);
  });

  it('should narrow through the narrow setter unless unfoldable', async () => {
    start.narrow = true;
    await fixture.whenStable();
    expect(start.narrow).toBe(true);
    expect(startElement.classList.contains('sidebar-narrow')).toBe(true);

    service.toggle({ toggle: 'unfoldable', sidebar: start });
    await fixture.whenStable();
    expect(startElement.classList.contains('sidebar-narrow')).toBe(false);
    expect(startElement.classList.contains('sidebar-narrow-unfoldable')).toBe(true);
  });
});

@Component({
  template: `
    <c-sidebar [(visible)]="visible" [narrow]="narrow()" [overlaid]="overlaid()" [unfoldable]="unfoldable()" />
  `,
  imports: [SidebarComponent]
})
class BoundSidebarComponent {
  readonly narrow = signal(false);
  readonly overlaid = signal(false);
  readonly unfoldable = signal(false);
  readonly visible = signal(false);
}

describe('SidebarComponent inputs', () => {
  let fixture: ComponentFixture<BoundSidebarComponent>;
  let host: BoundSidebarComponent;
  let sidebar: SidebarComponent;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(BoundSidebarComponent);
    await fixture.whenStable();
    host = fixture.componentInstance;
    const sidebarRef = fixture.debugElement.query(By.directive(SidebarComponent));
    sidebar = sidebarRef.componentInstance;
    element = sidebarRef.nativeElement;
  });

  it('should send only its initial state to the sidebar service on init', async () => {
    const actions: ISidebarAction[] = [];
    TestBed.inject(SidebarService).sidebarState$.subscribe((action) => actions.push(action));
    actions.length = 0;

    const bound = TestBed.createComponent(BoundSidebarComponent);
    await bound.whenStable();
    expect(actions.length).toBe(1);
  });

  it('should show and hide when the visible input changes', async () => {
    host.visible.set(true);
    await fixture.whenStable();
    expect(element.classList.contains('show')).toBe(true);
    expect(element.inert).toBeFalsy();
    expect(sidebar.sidebarState.visible).toBe(true);

    host.visible.set(false);
    await fixture.whenStable();
    expect(element.classList.contains('hide')).toBe(true);
    expect(element.inert).toBe(true);
    expect(sidebar.sidebarState.visible).toBe(false);
  });

  it('should apply a narrow input change to the sidebar state', async () => {
    host.narrow.set(true);
    await fixture.whenStable();
    expect(element.classList.contains('sidebar-narrow')).toBe(true);
    expect(sidebar.sidebarState.narrow).toBe(true);
  });

  it('should toggle unfoldable off after the unfoldable input turns it on', async () => {
    host.unfoldable.set(true);
    await fixture.whenStable();
    expect(element.classList.contains('sidebar-narrow-unfoldable')).toBe(true);

    TestBed.inject(SidebarService).toggle({ toggle: 'unfoldable', sidebar });
    await fixture.whenStable();
    expect(element.classList.contains('sidebar-narrow-unfoldable')).toBe(false);
  });

  it('should update a two-way visible binding on toggle', async () => {
    const service = TestBed.inject(SidebarService);

    service.toggle({ toggle: 'visible', sidebar });
    await fixture.whenStable();
    expect(host.visible()).toBe(true);
    expect(element.classList.contains('show')).toBe(true);

    service.toggle({ toggle: 'visible', sidebar });
    await fixture.whenStable();
    expect(host.visible()).toBe(false);
    expect(element.classList.contains('hide')).toBe(true);
  });

  it('should keep an open overlaid sidebar open when the narrow input changes', async () => {
    host.overlaid.set(true);
    await fixture.whenStable();
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar });
    await fixture.whenStable();

    host.narrow.set(true);
    await fixture.whenStable();
    expect(element.classList.contains('show')).toBe(true);
    expect(host.visible()).toBe(true);
  });
});

@Component({
  template: `
    <c-sidebar id="start" />
    <c-sidebar visible />
    <c-sidebar />
  `,
  imports: [SidebarComponent]
})
class SidebarsWithoutIdComponent {}

describe('SidebarComponent without id', () => {
  let fixture: ComponentFixture<SidebarsWithoutIdComponent>;
  let sidebars: SidebarComponent[];
  let elements: HTMLElement[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(SidebarsWithoutIdComponent);
    await fixture.whenStable();
    const refs = fixture.debugElement.queryAll(By.directive(SidebarComponent));
    sidebars = refs.map((ref) => ref.componentInstance);
    elements = refs.map((ref) => ref.nativeElement);
  });

  it('should keep its own initial state', () => {
    expect(elements[1].classList.contains('show')).toBe(true);
    expect(sidebars[1].sidebarState.sidebar).toBe(sidebars[1]);
  });

  it('should apply a state addressed to another sidebar only to that sidebar', async () => {
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar: sidebars[2] });
    await fixture.whenStable();
    expect(elements[2].classList.contains('show')).toBe(true);
    expect(elements[1].classList.contains('show')).toBe(true);
    expect(elements[0].classList.contains('hide')).toBe(true);
    expect(sidebars[1].sidebarState.sidebar).toBe(sidebars[1]);

    TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar: sidebars[2] });
    await fixture.whenStable();
    expect(elements[2].classList.contains('hide')).toBe(true);
    expect(elements[1].classList.contains('show')).toBe(true);
  });

  it('should apply a state without a sidebar reference to the sidebars matching its id', async () => {
    TestBed.inject(SidebarService).toggle({ visible: true });
    await fixture.whenStable();
    expect(elements[2].classList.contains('show')).toBe(true);
    expect(elements[0].classList.contains('hide')).toBe(true);
  });
});

@Component({
  template: `
    <c-sidebar id="start" />
    @if (shown()) {
      <c-sidebar id="end" />
    }
  `,
  imports: [SidebarComponent]
})
class RemovableSidebarComponent {
  readonly shown = signal(true);
}

describe('SidebarComponent destroyed', () => {
  let fixture: ComponentFixture<RemovableSidebarComponent>;
  let service: SidebarService;

  const sidebarRefs = () => fixture.debugElement.queryAll(By.directive(SidebarComponent));

  const replay = (): ISidebarAction => {
    let action: ISidebarAction = {};
    service.sidebarState$.subscribe((value) => (action = value)).unsubscribe();
    return action;
  };

  const render = async (shown: boolean) => {
    fixture.componentInstance.shown.set(shown);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(RemovableSidebarComponent);
    await fixture.whenStable();
    service = TestBed.inject(SidebarService);
  });

  it('should not replay a destroyed sidebar to a later subscriber', async () => {
    expect(replay().sidebar).toBe(sidebarRefs()[1].componentInstance);

    await render(false);
    expect(replay()).toEqual({});
  });

  it('should keep replaying a live sidebar after another sidebar is destroyed', async () => {
    const start: SidebarComponent = sidebarRefs()[0].componentInstance;
    service.toggle({ toggle: 'visible', sidebar: start });
    await fixture.whenStable();

    await render(false);
    expect(replay().sidebar).toBe(start);
  });

  it('should keep a sidebar recreated with the same id closed after a toggle by id', async () => {
    service.toggle({ toggle: 'visible', id: 'end' });
    await fixture.whenStable();
    expect(sidebarRefs()[1].nativeElement.classList.contains('show')).toBe(true);

    await render(false);
    await render(true);
    const [, end] = sidebarRefs();
    expect(end.nativeElement.classList.contains('hide')).toBe(true);
    expect(end.componentInstance.sidebarState.visible).toBe(false);
  });
});

@Component({
  template: `
    <c-sidebar visible>
      <c-sidebar-nav [navItems]="navItems" />
    </c-sidebar>
  `,
  imports: [SidebarComponent, SidebarNavComponent]
})
class MobileSidebarComponent {
  readonly navItems = [{ name: 'Dashboard', url: '/dashboard' }];
}

@Component({
  template: `
    <c-sidebar id="main" />
    <c-sidebar id="aside" [unfoldable]="unfoldable()" />
  `,
  imports: [SidebarComponent]
})
class MobileSidebarPairComponent {
  readonly unfoldable = signal(false);
}

@Component({
  template: '<c-sidebar id="module" />',
  imports: [SidebarModule]
})
class ModuleSidebarComponent {}

describe('SidebarComponent on mobile', () => {
  let fixture: ComponentFixture<MobileSidebarComponent>;
  let layout: Subject<boolean>;
  let sidebar: SidebarComponent;
  let element: HTMLElement;

  const setMobile = async (mobile: boolean) => {
    layout.next(mobile);
    await fixture.whenStable();
  };

  const toggleVisible = async () => {
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar });
    await fixture.whenStable();
  };

  beforeEach(async () => {
    layout = new Subject<boolean>();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        {
          provide: BreakpointObserver,
          useValue: {
            observe: (queries: string[]) =>
              layout.pipe(
                map((matches) => ({
                  matches,
                  breakpoints: Object.fromEntries(queries.map((query) => [query, matches]))
                }))
              )
          }
        }
      ]
    });
    fixture = TestBed.createComponent(MobileSidebarComponent);
    await fixture.whenStable();
    const sidebarRef = fixture.debugElement.query(By.directive(SidebarComponent));
    sidebar = sidebarRef.componentInstance;
    element = sidebarRef.nativeElement;
  });

  it('should hide on mobile and restore its initial visibility on desktop', async () => {
    expect(element.classList.contains('show')).toBe(true);

    await setMobile(true);
    expect(sidebar.sidebarState.mobile).toBe(true);
    expect(element.classList.contains('hide')).toBe(true);
    expect(element.classList.contains('sidebar-fixed')).toBe(false);

    await setMobile(false);
    expect(sidebar.sidebarState.mobile).toBe(false);
    expect(element.classList.contains('show')).toBe(true);
    expect(element.classList.contains('sidebar-fixed')).toBe(true);
  });

  it('should show a backdrop on mobile that hides the sidebar on click', async () => {
    await setMobile(true);
    await toggleVisible();
    const backdrop = document.querySelector<HTMLElement>('.sidebar-backdrop');
    expect(backdrop?.classList.contains('show')).toBe(true);

    backdrop?.click();
    await fixture.whenStable();
    expect(element.classList.contains('hide')).toBe(true);
    expect(document.querySelector('.sidebar-backdrop')).toBeNull();
  });

  it('should hide on a backdrop click a sidebar of a component that imports SidebarModule', async () => {
    const moduleFixture = TestBed.createComponent(ModuleSidebarComponent);
    await moduleFixture.whenStable();
    const moduleSidebar = moduleFixture.debugElement.query(By.directive(SidebarComponent));
    expect(moduleSidebar.injector.get(SidebarService)).toBe(TestBed.inject(SidebarService));

    layout.next(true);
    await moduleFixture.whenStable();
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', id: 'module' });
    await moduleFixture.whenStable();
    const backdrop = document.querySelector<HTMLElement>('.sidebar-backdrop');
    expect(backdrop?.classList.contains('show')).toBe(true);

    backdrop?.click();
    await moduleFixture.whenStable();
    expect(moduleSidebar.nativeElement.classList.contains('hide')).toBe(true);
    expect(document.querySelector('.sidebar-backdrop')).toBeNull();
  });

  it('should remove the backdrop when the layout changes to desktop', async () => {
    await setMobile(true);
    await toggleVisible();
    expect(document.querySelector('.sidebar-backdrop')).not.toBeNull();

    await setMobile(false);
    expect(document.querySelector('.sidebar-backdrop')).toBeNull();
  });

  it('should keep the backdrop of an open sidebar when a closed sidebar changes', async () => {
    const pair = TestBed.createComponent(MobileSidebarPairComponent);
    await pair.whenStable();
    await setMobile(true);
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', id: 'main' });
    await pair.whenStable();
    expect(document.querySelector('.sidebar-backdrop')).not.toBeNull();

    pair.componentInstance.unfoldable.set(true);
    await pair.whenStable();
    expect(document.querySelector('.sidebar-backdrop')).not.toBeNull();
  });

  it('should hide after a nav link click on mobile only', async () => {
    const link = (): HTMLElement => fixture.nativeElement.querySelector('c-sidebar-nav a');

    link().click();
    await fixture.whenStable();
    expect(element.classList.contains('show')).toBe(true);

    await setMobile(true);
    await toggleVisible();
    link().click();
    await fixture.whenStable();
    expect(element.classList.contains('hide')).toBe(true);
  });
});
