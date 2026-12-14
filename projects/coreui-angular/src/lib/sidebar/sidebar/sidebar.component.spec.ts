import { BreakpointObserver } from '@angular/cdk/layout';
import {
  Component,
  ComponentRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  Type,
  untracked,
  viewChild,
  ViewContainerRef
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

import { BackdropService } from '../../backdrop/backdrop.service';
import { ModalComponent } from '../../modal/modal/modal.component';
import { OffcanvasComponent } from '../../offcanvas/offcanvas/offcanvas.component';
import { SidebarComponent } from './sidebar.component';
import { ISidebarAction, SidebarService } from '../sidebar.service';
import { SidebarModule } from '../sidebar.module';
import { SidebarNavComponent } from '../sidebar-nav/sidebar-nav.component';
import { SidebarToggleDirective } from '../sidebar-toggle/sidebar-toggle.directive';
import { replay } from '../../../testing/replayed-event';

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

const backdrops = () => document.querySelectorAll<HTMLElement>('.sidebar-backdrop');

const covered = (element: Element | null): boolean =>
  !!element && ((element as HTMLElement).inert === true || covered(element.parentElement));

const provideLayout = (layout: Observable<boolean>) => ({
  provide: BreakpointObserver,
  useValue: {
    observe: (queries: string | string[]) =>
      layout.pipe(
        map((matches) => ({
          matches,
          breakpoints: Object.fromEntries([queries].flat().map((query) => [query, matches]))
        }))
      )
  }
});

@Component({
  template: '<ng-container #outlet />'
})
class SidebarOutletComponent {
  readonly outlet = viewChild.required('outlet', { read: ViewContainerRef });
}

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let componentRef: ComponentRef<SidebarComponent>;
  let element: HTMLElement;
  let fixture: ComponentFixture<SidebarOutletComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SidebarOutletComponent);
    componentRef = fixture.componentInstance.outlet().createComponent(SidebarComponent);
    await fixture.whenStable();

    component = componentRef.instance;
    element = componentRef.location.nativeElement;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css classes', () => {
    expect(element.classList.contains('sidebar-fixed')).toBe(true);
  });

  it('should toggle inert with visibility', async () => {
    expect(element.inert).toBe(true);

    component.sidebarState = { visible: true };
    await fixture.whenStable();
    expect(element.inert).toBeFalsy();

    component.sidebarState = { visible: false };
    await fixture.whenStable();
    expect(element.inert).toBe(true);
  });

  it('should apply the first input set after the first render', async () => {
    componentRef.setInput('visible', true);
    await fixture.whenStable();
    expect(element.classList.contains('show')).toBe(true);
    expect(component.sidebarState.visible).toBe(true);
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

  it('should keep a static id on the host', () => {
    expect([startElement.id, endElement.id]).toEqual(['start', 'end']);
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
    <c-sidebar
      [(visible)]="visible"
      [id]="id()"
      [narrow]="narrow()"
      [overlaid]="overlaid()"
      [unfoldable]="unfoldable()"
    />
  `,
  imports: [SidebarComponent]
})
class BoundSidebarComponent {
  readonly id = signal<string | undefined>('start');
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

  it('should render a bound id on the host and follow its changes', async () => {
    expect(element.id).toBe('start');

    host.id.set('end');
    await fixture.whenStable();
    expect(element.id).toBe('end');

    host.id.set(undefined);
    await fixture.whenStable();
    expect(element.hasAttribute('id')).toBe(false);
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

  const settle = async (target: ComponentFixture<unknown> = fixture) => {
    await target.whenStable();
    await nextTask();
  };

  const setMobile = async (mobile: boolean) => {
    layout.next(mobile);
    await settle();
  };

  const toggleVisible = async () => {
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar });
    await settle();
  };

  beforeEach(async () => {
    layout = new Subject<boolean>();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), provideLayout(layout)]
    });
    fixture = TestBed.createComponent(MobileSidebarComponent);
    await fixture.whenStable();
    const sidebarRef = fixture.debugElement.query(By.directive(SidebarComponent));
    sidebar = sidebarRef.componentInstance;
    element = sidebarRef.nativeElement;
  });

  it('should hide on mobile and restore its visibility from before mobile on desktop', async () => {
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
    const backdrop = backdrops()[0];
    expect(backdrop?.classList.contains('show')).toBe(true);

    backdrop?.click();
    await settle();
    expect(element.classList.contains('hide')).toBe(true);
    expect(backdrops().length).toBe(0);
  });

  it('should hide on a backdrop click a sidebar of a component that imports SidebarModule', async () => {
    const moduleFixture = TestBed.createComponent(ModuleSidebarComponent);
    await moduleFixture.whenStable();
    const moduleSidebar = moduleFixture.debugElement.query(By.directive(SidebarComponent));
    expect(moduleSidebar.injector.get(SidebarService)).toBe(TestBed.inject(SidebarService));

    layout.next(true);
    await settle(moduleFixture);
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', id: 'module' });
    await settle(moduleFixture);
    const backdrop = backdrops()[0];
    expect(backdrop?.classList.contains('show')).toBe(true);

    backdrop?.click();
    await settle(moduleFixture);
    expect(moduleSidebar.nativeElement.classList.contains('hide')).toBe(true);
    expect(backdrops().length).toBe(0);
  });

  it('should remove the backdrop when the layout changes to desktop', async () => {
    await setMobile(true);
    await toggleVisible();
    expect(backdrops().length).toBe(1);

    await setMobile(false);
    expect(backdrops().length).toBe(0);
  });

  it('should clear the backdrop when a visible mobile sidebar is destroyed', async () => {
    await setMobile(true);
    await toggleVisible();
    const backdrop = backdrops()[0];
    expect(backdrop?.isConnected).toBe(true);

    fixture.destroy();
    await nextTask();
    expect(backdrop?.isConnected).toBe(false);
  });

  it('should close on a backdrop click and stop listening once closed', async () => {
    await setMobile(true);
    await toggleVisible();
    const backdrop = backdrops()[0];
    const toggle = vi.spyOn(TestBed.inject(SidebarService), 'toggle');

    backdrop.click();
    const calls = toggle.mock.calls.length;
    await settle();
    toggle.mockClear();
    backdrop.dispatchEvent(new MouseEvent('click'));
    expect([calls, toggle.mock.calls.length, element.classList.contains('hide')]).toEqual([1, 0, true]);
  });

  it('should keep the backdrop of an open sidebar when a closed sidebar changes', async () => {
    const pair = TestBed.createComponent(MobileSidebarPairComponent);
    await pair.whenStable();
    await setMobile(true);
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', id: 'main' });
    await settle(pair);
    expect(backdrops().length).toBe(1);

    pair.componentInstance.unfoldable.set(true);
    await settle(pair);
    expect(backdrops().length).toBe(1);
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

@Component({
  template: `
    <c-sidebar
      id="s1"
      [narrow]="narrow()"
      [overlaid]="overlaid()"
      [unfoldable]="unfoldable()"
      [visible]="visible()"
      (visibleChange)="onVisibleChange($event)"
    />
  `,
  imports: [SidebarComponent]
})
class ControlledSidebarComponent {
  readonly narrow = signal(false);
  readonly overlaid = signal(false);
  readonly unfoldable = signal(false);
  readonly visible = signal(false);
  readonly emissions: boolean[] = [];
  twoWay = true;

  onVisibleChange(value: boolean): void {
    this.emissions.push(value);
    if (this.twoWay) {
      this.visible.set(value);
    }
  }
}

@Component({
  template: '<c-sidebar id="s1" visible />',
  imports: [SidebarComponent]
})
class VisibleSidebarComponent {}

@Component({
  template: '<c-sidebar id="s1" visible overlaid />',
  imports: [SidebarComponent]
})
class VisibleOverlaidSidebarComponent {}

@Component({
  template: `
    <c-sidebar id="a" />
    <c-sidebar id="b" />
    @if (shown()) {
      <c-sidebar id="late" />
    }
  `,
  imports: [SidebarComponent]
})
class SidebarGroupComponent {
  readonly shown = signal(false);
}

@Component({
  template: '<c-sidebar id="s1" />',
  imports: [SidebarComponent]
})
class EffectHostComponent {
  readonly #service = inject(SidebarService);
  readonly sidebar = viewChild.required(SidebarComponent);
  readonly action = signal<ISidebarAction | undefined>(undefined);
  runs = 0;

  readonly #pageEffect = effect(() => {
    const action = this.action();
    if (!action) {
      return;
    }
    this.runs++;
    if (this.runs <= 10) {
      this.#service.toggle(action);
    }
  });
}

@Component({ selector: 'c-sidebar-neighbour', template: '' })
class SidebarNeighbourComponent {
  readonly #service = inject(SidebarService);
  readonly trigger = input(0);

  readonly #toggleEffect = effect(() => {
    if (this.trigger() > 0) {
      untracked(() => this.#service.toggle({ toggle: 'visible', id: 's1' }));
    }
  });
}

@Component({
  template: `
    <c-sidebar id="s1" [visible]="visible()" (visibleChange)="emissions.push($event)" />
    <c-sidebar-neighbour [trigger]="trigger()" />
  `,
  imports: [SidebarComponent, SidebarNeighbourComponent]
})
class NeighbourSidebarComponent {
  readonly visible = signal(false);
  readonly trigger = signal(0);
  readonly emissions: boolean[] = [];
}

@Component({
  template: `
    <c-sidebar id="other" />
    @if (shown()) {
      <c-sidebar id="s1" [visible]="visible()" (visibleChange)="emissions.push($event)" />
    }
  `,
  imports: [SidebarComponent]
})
class LateSidebarComponent {
  readonly shown = signal(false);
  readonly visible = signal(true);
  readonly emissions: boolean[] = [];
}

@Component({
  template: '<c-sidebar id="s1" [visible]="preference()" (visibleChange)="saved.push($event)" />',
  imports: [SidebarComponent]
})
class PreferenceSidebarComponent {
  readonly preference = signal(false);
  readonly saved: boolean[] = [];
}

@Component({
  template: '<c-sidebar id="s1" visible (visibleChange)="open = $event" />',
  imports: [SidebarComponent]
})
class MirroredSidebarComponent {
  open = false;
}

@Component({
  template: '<c-sidebar id="s1" visible="false" (visibleChange)="open = $event" />',
  imports: [SidebarComponent]
})
class MirroredClosedSidebarComponent {
  open = true;
}

@Component({
  template: '<span id="open">{{ open }}</span><c-sidebar id="s1" [(visible)]="open" />',
  imports: [SidebarComponent]
})
class TwoWayFieldSidebarComponent {
  open = true;
}

describe('SidebarComponent single state', () => {
  let layout: Subject<boolean>;
  let fixture: ComponentFixture<unknown>;
  let service: SidebarService;

  const OPEN = { show: true, hide: false, inert: false, visible: true, state: true };
  const CLOSED = { show: false, hide: true, inert: true, visible: false, state: false };

  const settle = async () => {
    await fixture.whenStable();
    await nextTask();
  };

  const setMobile = async (mobile: boolean) => {
    layout.next(mobile);
    await settle();
  };

  const act = async (action: ISidebarAction) => {
    service.toggle(action);
    await settle();
  };

  const sidebarRefs = () => fixture.debugElement.queryAll(By.directive(SidebarComponent));

  const visibles = () => sidebarRefs().map((ref) => (ref.componentInstance as SidebarComponent).visible);

  const view = (element: HTMLElement, sidebar: SidebarComponent) => ({
    show: element.classList.contains('show'),
    hide: element.classList.contains('hide'),
    inert: !!element.inert,
    visible: sidebar.visible,
    state: sidebar.sidebarState.visible,
    backdrop: backdrops().length
  });

  const mount = async <T>(type: Type<T>, init?: (host: T) => void, source?: Observable<boolean>) => {
    layout = new Subject<boolean>();
    TestBed.configureTestingModule({ providers: [provideLayout(source ?? layout)] });
    const created = TestBed.createComponent(type);
    fixture = created;
    init?.(created.componentInstance);
    await settle();
    service = TestBed.inject(SidebarService);
    const [first] = sidebarRefs();
    return {
      host: created.componentInstance,
      sidebar: first.componentInstance as SidebarComponent,
      element: first.nativeElement as HTMLElement
    };
  };

  describe('visible', () => {
    it('should show and hide through the visible setter with its classes, inert and backdrop', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent, (host) => (host.twoWay = false));
      await setMobile(true);

      sidebar.visible = true;
      await settle();
      const shown = view(element, sidebar);
      sidebar.visible = false;
      await settle();
      expect([shown, view(element, sidebar)]).toEqual([
        { ...OPEN, backdrop: 1 },
        { ...CLOSED, backdrop: 0 }
      ]);
    });

    it('should show and hide through the visible setter with a two-way binding', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent);
      await setMobile(true);

      sidebar.visible = true;
      await settle();
      const shown = view(element, sidebar);
      sidebar.visible = false;
      await settle();
      expect([shown, view(element, sidebar)]).toEqual([
        { ...OPEN, backdrop: 1 },
        { ...CLOSED, backdrop: 0 }
      ]);
    });

    it('should open an overlaid sidebar through a two-way binding', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.overlaid.set(true));
      host.visible.set(true);
      await settle();
      expect({ ...view(element, sidebar), v: host.visible() }).toEqual({ ...OPEN, backdrop: 0, v: true });
    });

    it('should start an overlaid sidebar open through a two-way binding', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => {
        h.overlaid.set(true);
        h.visible.set(true);
      });
      expect({ ...view(element, sidebar), v: host.visible(), emissions: host.emissions }).toEqual({
        ...OPEN,
        backdrop: 0,
        v: true,
        emissions: []
      });
    });

    it('should open an overlaid sidebar through the sidebar service', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.overlaid.set(true));
      await act({ visible: true, sidebar });
      expect(view(element, sidebar)).toEqual({ ...OPEN, backdrop: 0 });
    });

    it('should emit once per toggle and setter, and never at start, for a page write or for narrow', async () => {
      const { host } = await mount(ControlledSidebarComponent);
      const atStart = [...host.emissions];
      await act({ toggle: 'visible', id: 's1' });
      const afterToggle = [...host.emissions];
      host.visible.set(false);
      await settle();
      const afterPage = [...host.emissions];
      host.narrow.set(true);
      await settle();
      const afterNarrow = [...host.emissions];
      sidebarRefs()[0].componentInstance.visible = true;
      await settle();
      expect([atStart, afterToggle, afterPage, afterNarrow, host.emissions]).toEqual([
        [],
        [true],
        [true],
        [true],
        [true, true]
      ]);
    });

    it('should stay open when a one-way visible input is written false again', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => (h.twoWay = false));
      await act({ toggle: 'visible', id: 's1' });
      host.visible.set(false);
      await settle();
      expect(view(element, sidebar)).toEqual({ ...OPEN, backdrop: 0 });
    });
  });

  describe('visibleChange', () => {
    const toggle = () => act({ toggle: 'visible', id: 's1' });

    const mountOneWay = (start: boolean) =>
      mount(ControlledSidebarComponent, (h) => {
        h.twoWay = false;
        h.visible.set(start);
      });

    it.each([false, true])('should not emit the late page echoes of two own toggles from %s', async (start) => {
      const { host, sidebar } = await mountOneWay(start);
      const before = host.emissions.length;
      await toggle();
      await toggle();
      host.visible.set(!start);
      await settle();
      const replayed = sidebar.visible;
      host.visible.set(start);
      await settle();
      expect({ emissions: host.emissions.slice(before), replayed, visible: sidebar.visible }).toEqual({
        emissions: [!start, start],
        replayed: !start,
        visible: start
      });
    });

    it.each([false, true])('should not emit the late page echoes of three own toggles from %s', async (start) => {
      const { host, sidebar } = await mountOneWay(start);
      const before = host.emissions.length;
      await toggle();
      await toggle();
      await toggle();
      for (const echo of [!start, start, !start]) {
        host.visible.set(echo);
        await settle();
      }
      expect({ emissions: host.emissions.slice(before), visible: sidebar.visible }).toEqual({
        emissions: [!start, start, !start],
        visible: !start
      });
    });

    it.each([false, true])(
      'should end at the last page write when late echoes arrive out of order from %s',
      async (start) => {
        const { host, sidebar } = await mountOneWay(start);
        const before = host.emissions.length;
        await toggle();
        await toggle();
        for (const echo of [start, !start]) {
          host.visible.set(echo);
          await settle();
        }
        expect({ emissions: host.emissions.slice(before), visible: sidebar.visible }).toEqual({
          emissions: [!start, start],
          visible: !start
        });
      }
    );

    it.each([false, true])('should not emit when the page writes [visible] from %s', async (start) => {
      const { host, sidebar } = await mount(ControlledSidebarComponent, (h) => h.visible.set(start));
      const before = host.emissions.length;
      await toggle();
      host.visible.set(start);
      await settle();
      const back = sidebar.visible;
      host.visible.set(!start);
      await settle();
      expect({ emissions: host.emissions.slice(before), back, visible: sidebar.visible }).toEqual({
        emissions: [!start],
        back: start,
        visible: !start
      });
    });

    it.each([false, true])(
      'should emit both own changes under a [visible] the page never writes from %s',
      async (start) => {
        const { host } = await mountOneWay(start);
        const before = host.emissions.length;
        await toggle();
        await toggle();
        expect(host.emissions.slice(before)).toEqual([!start, start]);
      }
    );

    it.each([false, true])('should emit an own toggle after the page changed the sidebar from %s', async (start) => {
      const { host, sidebar } = await mountOneWay(start);
      const before = host.emissions.length;
      await toggle();
      await toggle();
      host.visible.set(!start);
      await settle();
      const changedByPage = sidebar.visible;
      await toggle();
      expect({ emissions: host.emissions.slice(before), changedByPage, visible: sidebar.visible }).toEqual({
        emissions: [!start, start, start],
        changedByPage: !start,
        visible: start
      });
    });

    it.each([false, true])(
      'should emit an own toggle that follows a page write in the same pass from %s',
      async (start) => {
        const { host, sidebar } = await mount(NeighbourSidebarComponent, (h) => h.visible.set(start));
        const before = host.emissions.length;
        host.visible.set(!start);
        host.trigger.set(1);
        await settle();
        expect({ emissions: host.emissions.slice(before), visible: sidebar.visible }).toEqual({
          emissions: [start],
          visible: start
        });
      }
    );

    it.each([false, true])(
      'should not emit when a toggle and a page write in one turn end at the value the page has from %s',
      async (start) => {
        const { host, sidebar } = await mountOneWay(start);
        await toggle();
        const before = host.emissions.length;
        service.toggle({ toggle: 'visible', id: 's1' });
        host.visible.set(!start);
        await settle();
        expect({ emissions: host.emissions.slice(before), visible: sidebar.visible }).toEqual({
          emissions: [],
          visible: !start
        });
      }
    );

    it.each([false, true])(
      'should emit the final value once for three own toggles in one turn from %s',
      async (start) => {
        const { host, sidebar } = await mountOneWay(start);
        const before = host.emissions.length;
        service.toggle({ toggle: 'visible', id: 's1' });
        service.toggle({ toggle: 'visible', id: 's1' });
        service.toggle({ toggle: 'visible', id: 's1' });
        await settle();
        expect({ emissions: host.emissions.slice(before), visible: sidebar.visible }).toEqual({
          emissions: [!start],
          visible: !start
        });
      }
    );

    it.each([false, true])('should not emit two own toggles in one turn from %s', async (start) => {
      const { host, sidebar } = await mountOneWay(start);
      const before = host.emissions.length;
      service.toggle({ toggle: 'visible', id: 's1' });
      service.toggle({ toggle: 'visible', id: 's1' });
      await settle();
      expect({ emissions: host.emissions.slice(before), visible: sidebar.visible }).toEqual({
        emissions: [],
        visible: start
      });
    });

    it.each([false, true])('should not emit an own write of the current value %s', async (start) => {
      const { host, sidebar } = await mount(ControlledSidebarComponent, (h) => h.visible.set(start));
      const before = host.emissions.length;
      await act({ visible: start, id: 's1' });
      sidebar.visible = start;
      await settle();
      expect(host.emissions.slice(before)).toEqual([]);
    });

    it.each([false, true])('should emit each own write on desktop once from %s', async (start) => {
      const { host, sidebar } = await mount(ControlledSidebarComponent, (h) => h.visible.set(start));
      const log: Record<string, boolean[]> = {};
      const step = async (name: string, run: () => void) => {
        const before = host.emissions.length;
        run();
        await settle();
        log[name] = host.emissions.slice(before);
      };
      await step('setter', () => (sidebar.visible = !start));
      await step('sidebarState', () => (sidebar.sidebarState = { visible: start }));
      await step('state.set', () => sidebar.state.set({ visible: !start }));
      await step('state.update', () => sidebar.state.update((state) => ({ ...state, visible: start })));
      await step('service', () => service.toggle({ visible: !start, sidebar }));
      expect(log).toEqual({
        setter: [!start],
        sidebarState: [start],
        'state.set': [!start],
        'state.update': [start],
        service: [!start]
      });
    });

    it('should emit each own change on mobile once', async () => {
      const { host } = await mount(ControlledSidebarComponent, (h) => h.visible.set(true));
      const log: Record<string, boolean[]> = {};
      const step = async (name: string, run: () => void) => {
        const before = host.emissions.length;
        run();
        await settle();
        log[name] = host.emissions.slice(before);
      };
      await step('to mobile', () => layout.next(true));
      await step('toggler on mobile', () => service.toggle({ toggle: 'visible', id: 's1' }));
      await step('backdrop click', () => backdrops()[0]?.click());
      await step('to desktop', () => layout.next(false));
      expect(log).toEqual({
        'to mobile': [false],
        'toggler on mobile': [true],
        'backdrop click': [false],
        'to desktop': [true]
      });
    });

    it.each([true, false])('should not emit at start on desktop with [visible] %s', async (visible) => {
      const { host, sidebar } = await mount(ControlledSidebarComponent, (h) => h.visible.set(visible));
      expect({ emissions: host.emissions, visible: sidebar.visible }).toEqual({ emissions: [], visible });
    });

    it('should not emit at start on mobile when the page keeps the sidebar closed', async () => {
      const { host, sidebar } = await mount(ControlledSidebarComponent, undefined, new BehaviorSubject(true));
      expect({ emissions: host.emissions, visible: sidebar.visible }).toEqual({ emissions: [], visible: false });
    });

    it.each([true, false])(
      'should not emit for a sidebar created later inside @if with [visible] %s',
      async (visible) => {
        const { host } = await mount(LateSidebarComponent, (h) => h.visible.set(visible));
        host.shown.set(true);
        await settle();
        expect({ emissions: host.emissions, visibles: visibles() }).toEqual({
          emissions: [],
          visibles: [false, visible]
        });
      }
    );

    it.each([true, false])(
      'should keep a preference %s that the page loads into [visible] after start',
      async (preference) => {
        const { host, sidebar } = await mount(PreferenceSidebarComponent, (h) => h.preference.set(!preference));
        host.preference.set(preference);
        await settle();
        expect({ saved: host.saved, visible: sidebar.visible }).toEqual({ saved: [], visible: preference });
      }
    );

    it.each([
      { attribute: 'visible', type: MirroredSidebarComponent as Type<{ open: boolean }>, open: false, visible: true },
      {
        attribute: 'visible="false"',
        type: MirroredClosedSidebarComponent as Type<{ open: boolean }>,
        open: true,
        visible: false
      }
    ])('should not report the start value of a static $attribute attribute', async ({ type, open, visible }) => {
      const { host, sidebar } = await mount(type);
      expect({ open: host.open, visible: sidebar.visible }).toEqual({ open, visible });
    });

    it('should render the page field that a mobile start closes through a two-way binding', async () => {
      const { host } = await mount(TwoWayFieldSidebarComponent, undefined, new BehaviorSubject(true));
      const text = (fixture.nativeElement as HTMLElement).querySelector('#open')?.textContent?.trim();
      expect({ open: host.open, text }).toEqual({ open: false, text: 'false' });
    });
  });

  describe('actions', () => {
    it('should apply narrow and unfoldable values from the sidebar service to the classes and the state', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent);
      const facts = () => [
        element.classList.contains('sidebar-narrow'),
        sidebar.narrow,
        sidebar.sidebarState.narrow,
        element.classList.contains('sidebar-narrow-unfoldable'),
        sidebar.unfoldable(),
        sidebar.sidebarState.unfoldable
      ];
      await act({ narrow: true, id: 's1' });
      const narrowed = facts();
      await act({ unfoldable: true, sidebar });
      const unfolded = facts();
      await act({ narrow: false, unfoldable: false, sidebar });
      expect([narrowed, unfolded, facts()]).toEqual([
        [true, true, true, false, false, false],
        [false, true, true, true, true, true],
        [false, false, false, false, false, false]
      ]);
    });

    it("should toggle visible and unfoldable with 'toggle' values", async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent);
      const facts = () => [
        element.classList.contains('show'),
        sidebar.visible,
        element.classList.contains('sidebar-narrow-unfoldable'),
        sidebar.unfoldable()
      ];
      await act({ visible: 'toggle', unfoldable: 'toggle', sidebar });
      const once = facts();
      await act({ visible: 'toggle', unfoldable: 'toggle', sidebar });
      expect([once, facts()]).toEqual([
        [true, true, true, true],
        [false, false, false, false]
      ]);
    });

    it('should toggle unfoldable from the value set on its signal', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent);
      sidebar.unfoldable.set(true);
      await settle();
      await act({ toggle: 'unfoldable', sidebar });
      expect(element.classList.contains('sidebar-narrow-unfoldable')).toBe(false);
    });

    it('should toggle unfoldable from the value set on its signal over the input', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.unfoldable.set(true));
      sidebar.unfoldable.set(false);
      await settle();
      await act({ toggle: 'unfoldable', sidebar });
      expect(element.classList.contains('sidebar-narrow-unfoldable')).toBe(true);
    });

    it('should apply state.update as an action', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent);
      await setMobile(true);
      sidebar.state.update((state) => ({ ...state, visible: true }));
      await settle();
      expect(view(element, sidebar)).toEqual({ ...OPEN, backdrop: 1 });
    });

    it('should ignore an empty state.set', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.visible.set(true));
      const before = { ...view(element, sidebar), keys: Object.keys(sidebar.sidebarState).sort() };
      sidebar.state.set({});
      await settle();
      expect({ ...view(element, sidebar), keys: Object.keys(sidebar.sidebarState).sort() }).toEqual(before);
    });

    it('should leave the action passed to sidebarState unchanged', async () => {
      const { sidebar } = await mount(ControlledSidebarComponent);
      const actions: ISidebarAction[] = [
        { toggle: 'visible' },
        { toggle: 'unfoldable' },
        { visible: 'toggle', unfoldable: 'toggle' }
      ];
      const copies = actions.map((action) => ({ ...action }));
      for (const action of actions) {
        sidebar.sidebarState = action;
        await settle();
      }
      expect(actions).toEqual(copies);
    });

    it('should ignore mobile in an action', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent);
      await act({ mobile: true, visible: true, sidebar });
      const desktop = { ...view(element, sidebar), fixed: element.classList.contains('sidebar-fixed') };
      await act({ visible: false, sidebar });
      await setMobile(true);
      await act({ toggle: 'visible', sidebar });
      await act({ mobile: false, sidebar });
      expect([desktop, { ...view(element, sidebar), fixed: element.classList.contains('sidebar-fixed') }]).toEqual([
        { ...OPEN, backdrop: 0, fixed: true },
        { ...OPEN, backdrop: 1, fixed: false }
      ]);
    });

    it('should run a page effect that calls the sidebar service once', async () => {
      TestBed.configureTestingModule({ providers: [provideLayout(new Subject<boolean>())] });
      const actions: ISidebarAction[] = [
        { toggle: 'visible', id: 's1' },
        { toggle: 'unfoldable', id: 's1' },
        { visible: 'toggle', id: 's1' }
      ];
      const results: [number, unknown][] = [];
      for (const action of actions) {
        const page = TestBed.createComponent(EffectHostComponent);
        await page.whenStable();
        page.componentInstance.action.set(action);
        const error = await page.whenStable().then(
          () => undefined,
          (caught: unknown) => caught
        );
        results.push([page.componentInstance.runs, error]);
        page.destroy();
      }
      expect(results).toEqual([
        [1, undefined],
        [1, undefined],
        [1, undefined]
      ]);
    });
  });

  describe('breakpoint', () => {
    it('should come back closed after mobile when it was closed before', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.visible.set(true));
      await act({ toggle: 'visible', id: 's1' });
      await setMobile(true);
      await setMobile(false);
      expect({ ...view(element, sidebar), v: host.visible() }).toEqual({ ...CLOSED, backdrop: 0, v: false });
    });

    it('should come back closed after mobile when a sidebar started visible was closed before', async () => {
      const { sidebar, element } = await mount(VisibleSidebarComponent);
      await act({ toggle: 'visible', id: 's1' });
      await setMobile(true);
      await setMobile(false);
      expect(view(element, sidebar)).toEqual({ ...CLOSED, backdrop: 0 });
    });

    it('should come back open after mobile when it was opened after start', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent);
      await act({ toggle: 'visible', id: 's1' });
      await setMobile(true);
      const onMobile = view(element, sidebar);
      await setMobile(false);
      expect([onMobile, { ...view(element, sidebar), v: host.visible() }]).toEqual([
        { ...CLOSED, backdrop: 0 },
        { ...OPEN, backdrop: 0, v: true }
      ]);
    });

    it('should come back closed after mobile when overlaid and opened by a toggle', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.overlaid.set(true));
      await act({ toggle: 'visible', id: 's1' });
      await setMobile(true);
      await setMobile(false);
      expect(view(element, sidebar)).toEqual({ ...CLOSED, backdrop: 0 });
    });

    it('should come back closed after mobile when overlaid and started visible', async () => {
      const { sidebar, element } = await mount(VisibleOverlaidSidebarComponent);
      const start = view(element, sidebar);
      await setMobile(true);
      await setMobile(false);
      expect([start, view(element, sidebar)]).toEqual([
        { ...OPEN, backdrop: 0 },
        { ...CLOSED, backdrop: 0 }
      ]);
    });

    it('should come back closed after mobile when overlaid was turned on while open', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.visible.set(true));
      host.overlaid.set(true);
      await settle();
      await setMobile(true);
      await setMobile(false);
      expect({ ...view(element, sidebar), v: host.visible() }).toEqual({ ...CLOSED, backdrop: 0, v: false });
    });

    it('should come back open after mobile when overlaid only on entering mobile', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.overlaid.set(true));
      await act({ toggle: 'visible', id: 's1' });
      await setMobile(true);
      host.overlaid.set(false);
      await settle();
      await setMobile(false);
      expect(view(element, sidebar)).toEqual({ ...OPEN, backdrop: 0 });
    });

    it('should come back open after mobile when started open and overlaid only on entering mobile', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => {
        h.overlaid.set(true);
        h.visible.set(true);
      });
      await setMobile(true);
      host.overlaid.set(false);
      await settle();
      await setMobile(false);
      expect(view(element, sidebar)).toEqual({ ...OPEN, backdrop: 0 });
    });

    it('should restore its visibility from before mobile after the page changed a one-way input on mobile', async () => {
      const { host, sidebar, element } = await mount(ControlledSidebarComponent, (h) => {
        h.twoWay = false;
        h.visible.set(true);
      });
      await setMobile(true);
      host.visible.set(false);
      await settle();
      const onMobile = view(element, sidebar);
      await setMobile(false);
      expect([onMobile, view(element, sidebar)]).toEqual([
        { ...CLOSED, backdrop: 0 },
        { ...OPEN, backdrop: 0 }
      ]);
    });

    it('should start hidden on mobile and keep its inputs in the state', async () => {
      const source = new BehaviorSubject(true);
      const { host, sidebar, element } = await mount(
        ControlledSidebarComponent,
        (h) => {
          h.visible.set(true);
          h.narrow.set(true);
        },
        source
      );
      const onMobile = {
        ...view(element, sidebar),
        v: host.visible(),
        emissions: [...host.emissions],
        narrow: sidebar.sidebarState.narrow,
        mobile: sidebar.sidebarState.mobile,
        fixed: element.classList.contains('sidebar-fixed')
      };
      source.next(false);
      await settle();
      expect([onMobile, { ...view(element, sidebar), v: host.visible(), emissions: host.emissions }]).toEqual([
        { ...CLOSED, backdrop: 0, v: false, emissions: [false], narrow: true, mobile: true, fixed: false },
        { ...OPEN, backdrop: 0, v: true, emissions: [false, true] }
      ]);
    });

    it('should keep unfoldable through the breakpoint and toggle it from its signal on mobile', async () => {
      const { sidebar, element } = await mount(ControlledSidebarComponent, (h) => h.unfoldable.set(true));
      const facts = () => [element.classList.contains('sidebar-narrow-unfoldable'), sidebar.sidebarState.unfoldable];
      await setMobile(true);
      const onMobile = facts();
      await act({ toggle: 'unfoldable', sidebar });
      const toggled = facts();
      await act({ toggle: 'unfoldable', sidebar });
      const toggledBack = facts();
      await setMobile(false);
      expect([onMobile, toggled, toggledBack, facts()]).toEqual([
        [true, true],
        [false, false],
        [true, true],
        [true, true]
      ]);
    });

    it('should not send breakpoint changes through the sidebar service', async () => {
      await mount(ControlledSidebarComponent);
      const actions: ISidebarAction[] = [];
      const subscription = service.sidebarState$.subscribe((action) => actions.push(action));
      actions.length = 0;
      await setMobile(true);
      await setMobile(false);
      subscription.unsubscribe();
      expect(actions).toEqual([]);
    });
  });

  describe('backdrop', () => {
    it('should remove the backdrop through the visible setter, also after it was set false and true in one turn', async () => {
      const { sidebar } = await mount(ControlledSidebarComponent, (h) => (h.twoWay = false));
      await setMobile(true);
      await act({ toggle: 'visible', sidebar });
      sidebar.visible = false;
      sidebar.visible = true;
      await settle();
      const reopened = backdrops().length;
      sidebar.visible = false;
      await settle();
      expect([reopened, backdrops().length]).toEqual([1, 0]);
    });

    it('should keep the backdrop of an open sidebar when a closed sidebar appears or flips in one turn', async () => {
      const { host } = await mount(SidebarGroupComponent);
      await setMobile(true);
      await act({ toggle: 'visible', id: 'a' });
      host.shown.set(true);
      await settle();
      layout.next(true);
      await settle();
      const appeared = backdrops().length;
      const late = sidebarRefs()[2].componentInstance as SidebarComponent;
      late.visible = true;
      late.visible = false;
      await settle();
      expect([appeared, backdrops().length]).toEqual([1, 1]);
    });

    it('should keep the backdrop until the last open sidebar closes', async () => {
      await mount(SidebarGroupComponent);
      await setMobile(true);
      await act({ toggle: 'visible', id: 'a' });
      await act({ toggle: 'visible', id: 'b' });
      await act({ toggle: 'visible', id: 'a' });
      const one = backdrops().length;
      await act({ toggle: 'visible', id: 'b' });
      expect([one, backdrops().length]).toEqual([1, 0]);
    });

    it('should close every open sidebar on a backdrop click', async () => {
      await mount(SidebarGroupComponent);
      await setMobile(true);
      await act({ toggle: 'visible', id: 'a' });
      await act({ toggle: 'visible', id: 'b' });
      backdrops()[0].click();
      await settle();
      expect([...visibles(), backdrops().length]).toEqual([false, false, 0]);
    });

    for (const [closing, opening] of [
      ['b', 'a'],
      ['a', 'b']
    ]) {
      it(`should keep the backdrop when ${closing} closes and ${opening} opens in one turn`, async () => {
        await mount(SidebarGroupComponent);
        await setMobile(true);
        await act({ toggle: 'visible', id: closing });
        service.toggle({ visible: false, id: closing });
        service.toggle({ visible: true, id: opening });
        await settle();
        const swapped = [...visibles(), backdrops().length, backdrops()[0]?.classList.contains('show')];
        backdrops()[0]?.click();
        await settle();
        expect([swapped, [...visibles(), backdrops().length]]).toEqual([
          [opening === 'a', opening === 'b', 1, true],
          [false, false, 0]
        ]);
      });
    }

    it('should stay open on a click on a backdrop of another type and release only its own backdrop', async () => {
      const { sidebar } = await mount(ControlledSidebarComponent);
      await setMobile(true);
      await act({ toggle: 'visible', sidebar });
      const own = backdrops()[0];
      const backdropService = TestBed.inject(BackdropService);
      const other = backdropService.setBackdrop('offcanvas');
      other.click();
      await settle();
      const open = sidebar.visible;
      await act({ toggle: 'visible', sidebar });
      const connected = [own.isConnected, other.isConnected];
      backdropService.clearBackdrop(other);
      await settle();
      expect([open, connected, other.isConnected]).toEqual([true, [false, true], false]);
    });

    it('should report a click on its backdrop through backdropClick$', async () => {
      const { sidebar } = await mount(ControlledSidebarComponent);
      await setMobile(true);
      await act({ toggle: 'visible', sidebar });
      const clicks: boolean[] = [];
      const subscription = TestBed.inject(BackdropService).backdropClick$.subscribe((clicked) => clicks.push(clicked));
      backdrops()[0].click();
      await settle();
      subscription.unsubscribe();
      expect([clicks, sidebar.visible]).toEqual([[true], false]);
    });

    it('should fade the backdrop in and remove it on close', async () => {
      const { sidebar } = await mount(ControlledSidebarComponent);
      await setMobile(true);
      service.toggle({ toggle: 'visible', sidebar });
      await fixture.whenStable();
      const created = backdrops()[0]?.classList.contains('fade');
      await nextTask();
      const shown = backdrops()[0]?.classList.contains('show');
      await act({ toggle: 'visible', sidebar });
      expect([created, shown, backdrops().length]).toEqual([true, true, 0]);
    });
  });
});

@Component({
  template: `
    <c-modal [visible]="leadingModal()" (visibleChange)="leadingModal.set($event)">
      <button id="in-leading-modal">In leading modal</button>
    </c-modal>
    <c-offcanvas style="position: fixed" [visible]="leadingOffcanvas()" (visibleChange)="leadingOffcanvas.set($event)">
      <button id="in-leading-offcanvas">In leading offcanvas</button>
    </c-offcanvas>
    <button id="page">Page</button>
    <button id="opener" cSidebarToggle="s1">Open</button>
    @if (shown()) {
      <c-sidebar id="s1" [overlaid]="overlaid()" [visible]="visible()" (visibleChange)="onVisibleChange($event)">
        <button id="inside">Inside</button>
        <button id="close" cSidebarToggle="s1">Close</button>
        <c-modal [role]="modalRole()" [visible]="modal()" (visibleChange)="modal.set($event)">
          <button id="in-modal">In modal</button>
        </c-modal>
        <c-offcanvas [visible]="offcanvas()" (visibleChange)="offcanvas.set($event)">
          <button id="in-offcanvas">In offcanvas</button>
        </c-offcanvas>
      </c-sidebar>
    }
    <c-modal [visible]="pageModal()" (visibleChange)="pageModal.set($event)">
      <button id="in-page-modal">In page modal</button>
    </c-modal>
  `,
  imports: [SidebarComponent, SidebarToggleDirective, ModalComponent, OffcanvasComponent]
})
class OverlaySidebarComponent {
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly leadingModal = signal(false);
  readonly leadingOffcanvas = signal(false);
  readonly modal = signal(false);
  readonly modalRole = signal('dialog');
  readonly offcanvas = signal(false);
  readonly overlaid = signal(false);
  readonly pageCoveredOnClose: boolean[] = [];
  readonly pageModal = signal(false);
  readonly shown = signal(true);
  readonly visible = signal(false);

  onVisibleChange(visible: boolean): void {
    if (!visible) {
      this.pageCoveredOnClose.push(covered(this.#element.nativeElement.querySelector('#page')));
    }
  }
}

@Component({
  template: `
    <c-sidebar id="static" aria-label="Static name" />
    <c-sidebar id="attribute" [attr.aria-label]="name" />
    <c-sidebar id="input" [aria-label]="name" />
    <c-sidebar id="empty" aria-label="" />
  `,
  imports: [SidebarComponent]
})
class NamedSidebarsComponent {
  readonly name = 'Bound name';
}

describe('SidebarComponent over the page', () => {
  let layout: BehaviorSubject<boolean>;
  let fixture: ComponentFixture<OverlaySidebarComponent>;
  let host: OverlaySidebarComponent;
  let sidebar: SidebarComponent;
  let element: HTMLElement;

  const settle = async (target: ComponentFixture<unknown> = fixture) => {
    await target.whenStable();
    await nextTask();
  };

  const query = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;

  const anchors = () => document.querySelectorAll('.cdk-focus-trap-anchor[tabindex="0"]').length;

  const dialog = () => ({
    role: element.getAttribute('role'),
    modal: element.getAttribute('aria-modal'),
    tabindex: element.getAttribute('tabindex'),
    name: element.getAttribute('aria-label')
  });

  const escape = (target: HTMLElement) => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };

  const mount = async (mobile = true) => {
    layout = new BehaviorSubject(mobile);
    TestBed.configureTestingModule({ providers: [provideLayout(layout)] });
    fixture = TestBed.createComponent(OverlaySidebarComponent);
    await settle();
    host = fixture.componentInstance;
    const sidebarRef = fixture.debugElement.query(By.directive(SidebarComponent));
    sidebar = sidebarRef.componentInstance;
    element = sidebarRef.nativeElement;
  };

  const openByPointer = async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    query('#opener').click();
    await settle();
  };

  it('should be a named modal dialog only while it is open over the page', async () => {
    await mount();
    const closedOnMobile = dialog();
    await openByPointer();
    const openOnMobile = dialog();
    layout.next(false);
    host.visible.set(true);
    await settle();
    const visibleOnDesktop = dialog();
    host.overlaid.set(true);
    await settle();
    const overlaidOnDesktop = dialog();
    const none = { role: null, modal: null, tabindex: null, name: null };
    expect({ closedOnMobile, openOnMobile, visibleOnDesktop, overlaidOnDesktop }).toEqual({
      closedOnMobile: none,
      openOnMobile: { role: 'dialog', modal: 'true', tabindex: '-1', name: 'Sidebar' },
      visibleOnDesktop: none,
      overlaidOnDesktop: none
    });
  });

  it('should move focus to the sidebar after it opens over the page', async () => {
    await mount();
    await openByPointer();
    expect(document.activeElement).toBe(element);
  });

  it('should trap focus only while it is open over the page', async () => {
    await mount();
    await openByPointer();
    const open = anchors();
    sidebar.visible = false;
    await settle();
    expect([open, anchors()]).toEqual([2, 0]);
  });

  it('should remove the focus trap when it is destroyed open', async () => {
    await mount();
    await openByPointer();
    const root = fixture.nativeElement as HTMLElement;
    const around = () => root.querySelectorAll(':scope > .cdk-focus-trap-anchor').length;
    const open = around();
    fixture.destroy();
    expect([open, around()]).toEqual([2, 0]);
  });

  it('should close on Escape from inside the panel and prevent its default', async () => {
    await mount();
    await openByPointer();
    const event = escape(query('#inside'));
    await settle();
    expect([sidebar.visible, event.defaultPrevented]).toEqual([false, true]);
  });

  it('should stay open on Escape that another listener handled first', async () => {
    await mount();
    await openByPointer();
    query('#inside').addEventListener('keydown', (event) => event.preventDefault());
    escape(query('#inside'));
    await settle();
    expect(sidebar.visible).toBe(true);
  });

  it.each([
    ['a modal', '#in-modal', 'dialog', (h: OverlaySidebarComponent) => h.modal],
    ['an alert dialog modal', '#in-modal', 'alertdialog', (h: OverlaySidebarComponent) => h.modal],
    ['an offcanvas', '#in-offcanvas', 'dialog', (h: OverlaySidebarComponent) => h.offcanvas]
  ])('should leave Escape in %s inside the panel to that dialog', async (_, target, role, nested) => {
    await mount();
    host.modalRole.set(role);
    await openByPointer();
    nested(host).set(true);
    await settle();
    escape(query(target));
    await settle();
    expect({ nested: nested(host)(), sidebar: sidebar.visible }).toEqual({ nested: false, sidebar: true });
  });

  it('should stay open on Escape on desktop', async () => {
    await mount(false);
    host.visible.set(true);
    await settle();
    escape(query('#inside'));
    await settle();
    expect(sidebar.visible).toBe(true);
  });

  it('should return focus to the toggler that opened it, also when the click left focus on the body', async () => {
    await mount();
    await openByPointer();
    escape(query('#inside'));
    await settle();
    expect(document.activeElement).toBe(query('#opener'));
  });

  it.each([
    ['a backdrop click', () => backdrops()[0].click()],
    ['the hide action of a nav link', () => TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar })],
    ['the visible setter', () => (sidebar.visible = false)]
  ])('should return focus to the toggler after %s', async (_, close) => {
    await mount();
    await openByPointer();
    close();
    await settle();
    expect([sidebar.visible, document.activeElement]).toEqual([false, query('#opener')]);
  });

  it('should return focus to the element focused before when no trigger opened it', async () => {
    await mount();
    query('#page').focus();
    TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar });
    await settle();
    escape(query('#inside'));
    await settle();
    expect([sidebar.visible, document.activeElement]).toEqual([false, query('#page')]);
  });

  it('should prefer the trigger over the element focused before', async () => {
    await mount();
    query('#page').focus();
    query('#opener').click();
    await settle();
    escape(query('#inside'));
    await settle();
    expect([sidebar.visible, document.activeElement]).toEqual([false, query('#opener')]);
  });

  it('should not return focus to a toggler inside the panel', async () => {
    await mount();
    await openByPointer();
    query('#close').click();
    await settle();
    expect([sidebar.visible, document.activeElement]).toEqual([false, query('#opener')]);
  });

  it('should keep focus in the panel when it moves into the layout', async () => {
    await mount(false);
    host.visible.set(true);
    await settle();
    layout.next(true);
    await settle();
    await openByPointer();
    query('#inside').focus();
    layout.next(false);
    await settle();
    expect([sidebar.visible, document.activeElement, anchors()]).toEqual([true, query('#inside'), 0]);
  });

  it('should return focus to the toggler when it is destroyed open', async () => {
    await mount();
    await openByPointer();
    host.shown.set(false);
    await settle();
    expect(document.activeElement).toBe(query('#opener'));
  });

  it('should return focus to a trigger passed through sidebarState', async () => {
    await mount();
    (document.activeElement as HTMLElement | null)?.blur();
    sidebar.sidebarState = { visible: true, trigger: query('#opener') };
    await settle();
    escape(query('#inside'));
    await settle();
    expect([sidebar.visible, document.activeElement]).toEqual([false, query('#opener')]);
  });

  it('should ignore an Escape replayed after hydration', async () => {
    await mount();
    await openByPointer();
    replay(query('#inside'), new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await settle();
    expect(sidebar.visible).toBe(true);
  });

  it('should name the dialog from aria-label or [aria-label] only while it is open over the page', async () => {
    layout = new BehaviorSubject(true);
    TestBed.configureTestingModule({ providers: [provideLayout(layout)] });
    const named = TestBed.createComponent(NamedSidebarsComponent);
    await settle(named);
    const ids = ['static', 'attribute', 'input', 'empty'];
    const names = () => ids.map((id) => named.nativeElement.querySelector(`#${id}`).getAttribute('aria-label'));
    const closed = names();
    for (const id of ids) {
      TestBed.inject(SidebarService).toggle({ toggle: 'visible', id });
    }
    await settle(named);
    expect({ closed, open: names() }).toEqual({
      closed: [null, null, null, null],
      open: ['Static name', 'Sidebar', 'Bound name', 'Sidebar']
    });
  });

  describe('page inert', () => {
    const openByPage = async () => {
      query('#opener').focus();
      host.visible.set(true);
      await settle();
    };

    const focusCalls = (target: HTMLElement) => {
      const calls: boolean[] = [];
      const focus = target.focus;
      vi.spyOn(target, 'focus').mockImplementation((options) => {
        calls.push(covered(target));
        focus.call(target, options);
      });
      return calls;
    };

    it('should make the rest of the page inert while it is open over the page', async () => {
      await mount();
      await openByPointer();
      const open = ['#page', '#opener', '#inside'].map((selector) => covered(query(selector)));
      escape(query('#inside'));
      await settle();
      expect([open, [covered(query('#page')), covered(query('#opener'))]]).toEqual([
        [true, true, false],
        [false, false]
      ]);
    });

    it.each([
      ['visible', false],
      ['overlaid', true]
    ])('should leave the page live when it is %s on desktop', async (_, overlaid) => {
      await mount(false);
      host.overlaid.set(overlaid);
      await openByPointer();
      expect([sidebar.visible, covered(query('#page')), covered(query('#opener'))]).toEqual([true, false, false]);
    });

    it.each([
      ['Escape in the panel', openByPointer, () => escape(query('#inside'))],
      ['a backdrop click', openByPointer, () => backdrops()[0].click()],
      [
        'the hide action of a nav link',
        openByPointer,
        () => TestBed.inject(SidebarService).toggle({ toggle: 'visible', sidebar })
      ],
      ['the page setting [visible] to false', openByPage, () => host.visible.set(false)],
      ['its destruction', openByPointer, () => host.shown.set(false)]
    ])('should give the page back before focus returns to the toggler after %s', async (_, open, close) => {
      await mount();
      await open();
      const before = covered(query('#page'));
      const calls = focusCalls(query('#opener'));
      close();
      await settle();
      expect({ before, calls, after: covered(query('#page')) }).toEqual({ before: true, calls: [false], after: false });
    });

    it('should give the page back without returning focus when it moves into the layout', async () => {
      await mount(false);
      host.visible.set(true);
      await settle();
      layout.next(true);
      await settle();
      await openByPointer();
      const before = covered(query('#page'));
      const calls = focusCalls(query('#opener'));
      query('#inside').focus();
      layout.next(false);
      await settle();
      expect({
        before,
        calls,
        after: covered(query('#page')),
        focusInPanel: document.activeElement === query('#inside')
      }).toEqual({ before: true, calls: [], after: false, focusInPanel: true });
    });

    it.each([
      ['Escape', () => escape(query('#inside'))],
      ['a backdrop click', () => backdrops()[0].click()]
    ])('should give the page back before it reports closing on %s', async (_, close) => {
      await mount();
      await openByPointer();
      const before = covered(query('#page'));
      close();
      await settle();
      expect({ before, onClose: host.pageCoveredOnClose }).toEqual({ before: true, onClose: [false] });
    });

    it('should keep the trap anchors and the backdrop live on top and cover the anchors under a modal', async () => {
      await mount();
      await openByPointer();
      const root = fixture.nativeElement as HTMLElement;
      const layers = () => ({
        anchors: Array.from(root.querySelectorAll(':scope > .cdk-focus-trap-anchor'), covered),
        backdrop: covered(backdrops()[0]),
        page: covered(query('#page'))
      });
      const onTop = layers();
      host.modal.set(true);
      await settle();
      const underModal = layers();
      host.modal.set(false);
      await settle();
      expect({ onTop, underModal, afterModal: layers() }).toEqual({
        onTop: { anchors: [false, false], backdrop: false, page: true },
        underModal: { anchors: [true, true], backdrop: false, page: true },
        afterModal: { anchors: [false, false], backdrop: false, page: true }
      });
    });

    it('should hide the panel from assistive technology under a modal opened next to it', async () => {
      await mount();
      await openByPointer();
      const state = () => ({
        anchors: Array.from(element.parentElement!.querySelectorAll(':scope > .cdk-focus-trap-anchor'), covered),
        hidden: element.getAttribute('aria-hidden'),
        inside: covered(query('#inside')),
        page: covered(query('#page'))
      });
      host.pageModal.set(true);
      await settle();
      const underModal = state();
      host.pageModal.set(false);
      await settle();
      expect({ underModal, afterModal: state() }).toEqual({
        underModal: { anchors: [true, true], hidden: 'true', inside: true, page: true },
        afterModal: { anchors: [false, false], hidden: null, inside: false, page: true }
      });
    });

    it('should stay under an open modal declared before it', async () => {
      await mount();
      await openByPointer();
      host.leadingModal.set(true);
      await settle();
      expect({ inside: covered(query('#inside')), inModal: covered(query('#in-leading-modal')) }).toEqual({
        inside: true,
        inModal: false
      });
    });

    it('should stay under an open offcanvas declared before it', async () => {
      await mount();
      await openByPointer();
      host.leadingOffcanvas.set(true);
      await settle();
      expect({ inside: covered(query('#inside')), inOffcanvas: covered(query('#in-leading-offcanvas')) }).toEqual({
        inside: true,
        inOffcanvas: false
      });
    });

    it('should leave the page live when the opened drawer has a hidden ancestor', async () => {
      await mount();
      element.parentElement!.style.display = 'none';
      await openByPointer();
      expect({ visible: sidebar.visible, page: covered(query('#page')) }).toEqual({ visible: true, page: false });
    });

    it('should keep its own inert when it closes on mobile under a modal opened next to it', async () => {
      await mount(false);
      host.visible.set(true);
      await settle();
      const writes: boolean[] = [];
      let inert = element.inert;
      Object.defineProperty(element, 'inert', {
        configurable: true,
        get: () => inert,
        set: (value: boolean) => {
          inert = value;
          writes.push(value);
        }
      });
      host.pageModal.set(true);
      await settle();
      const insideUnderModal = covered(query('#inside'));
      layout.next(true);
      await settle();
      host.pageModal.set(false);
      await settle();
      expect({
        insideUnderModal,
        inert: element.inert,
        hidden: element.getAttribute('aria-hidden'),
        writes
      }).toEqual({ insideUnderModal: true, inert: true, hidden: null, writes: [true] });
    });
  });
});
