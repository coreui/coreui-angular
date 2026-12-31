import { Component, PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { skip, take } from 'rxjs';
import { expect, onTestFinished, vi } from 'vitest';

import { Triggers } from '../../coreui.types';
import { replay } from '../../../testing/replayed-event';
import { IntersectionService } from '../../services';
import { CarouselComponent } from './carousel.component';
import { CarouselConfig } from '../carousel.config';
import { CarouselService } from '../carousel.service';
import { CarouselControlComponent } from '../carousel-control/carousel-control.component';
import { CarouselIndicatorsComponent } from '../carousel-indicators/carousel-indicators.component';
import { CarouselInnerComponent } from '../carousel-inner/carousel-inner.component';
import { CarouselItemComponent } from '../carousel-item/carousel-item.component';

describe('CarouselComponent', () => {
  let component: CarouselComponent;
  let fixture: ComponentFixture<CarouselComponent>;
  let service: CarouselService;

  beforeEach(async () => {
    // Mock IntersectionObserver
    (globalThis as any).IntersectionObserver = class IntersectionObserver {
      constructor() {
        // Mock implementation
      }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      takeRecords = vi.fn(() => []);
      root = null;
      rootMargin = '';
      thresholds = [];
    };

    await TestBed.configureTestingModule({
      imports: [CarouselComponent],
      providers: [CarouselService]
    }).compileComponents();
    fixture = TestBed.createComponent(CarouselComponent);
    await fixture.whenStable();

    service = TestBed.inject(CarouselService);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css classes', async () => {
    expect(fixture.nativeElement.classList.contains('carousel')).toBe(true);
    expect(fixture.nativeElement.classList.contains('slide')).toBe(true);
    fixture.componentRef.setInput('transition', 'crossfade');
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains('carousel-fade')).toBe(true);
  });

  it('should have default values', () => {
    expect(component.activeIndex()).toBe(0);
    expect(component.animate()).toBe(true);
    expect(component.direction()).toBe('next');
    expect(component.interval()).toBe(-1);
    expect(component.pause()).toEqual(['hover', 'focusin']);
  });

  it('should call timer functions', async () => {
    const spySet = vi.spyOn(component, 'setTimer');
    const spyReset = vi.spyOn(component, 'resetTimer');
    fixture.nativeElement.dispatchEvent(new Event('mouseenter'));
    await fixture.whenStable();
    expect(spyReset).toHaveBeenCalled();
    expect(spySet).not.toHaveBeenCalled();

    fixture.nativeElement.dispatchEvent(new Event('mouseleave'));
    await fixture.whenStable();
    expect(spySet).toHaveBeenCalled();
  });
});

@Component({
  template: `
    <div [attr.dir]="dir()">
      <c-carousel
        [activeIndex]="activeIndex()"
        [animate]="animate()"
        [direction]="direction()"
        [interval]="interval()"
        [pause]="pause()"
        [touch]="touch()"
        [wrap]="wrap()"
        (itemChange)="onItemChange($event)"
      >
        <c-carousel-indicators />
        <c-carousel-inner>
          <c-carousel-item [interval]="itemIntervals()[0]">A</c-carousel-item>
          <c-carousel-item [interval]="itemIntervals()[1]">B</c-carousel-item>
          <c-carousel-item [interval]="itemIntervals()[2]">C</c-carousel-item>
        </c-carousel-inner>
      </c-carousel>
    </div>
  `,
  imports: [CarouselComponent, CarouselIndicatorsComponent, CarouselInnerComponent, CarouselItemComponent]
})
class CarouselHostComponent {
  readonly activeIndex = signal(0);
  readonly animate = signal(true);
  readonly dir = signal<string | null>(null);
  readonly direction = signal<'next' | 'prev'>('next');
  readonly interval = signal(-1);
  readonly itemIntervals = signal([-1, -1, -1]);
  readonly pause = signal<Triggers | Triggers[] | false>('hover');
  readonly touch = signal(true);
  readonly wrap = signal(true);
  readonly echo = signal(false);
  changes: number[] = [];

  onItemChange(index: number): void {
    this.changes.push(index);
    if (this.echo()) {
      this.activeIndex.set(index);
    }
  }
}

@Component({
  template: `
    <c-carousel>
      <c-carousel-inner>
        <c-carousel-item>A</c-carousel-item>
        <c-carousel-item>B</c-carousel-item>
      </c-carousel-inner>
    </c-carousel>
  `,
  imports: [CarouselComponent, CarouselInnerComponent, CarouselItemComponent],
  providers: [{ provide: CarouselConfig, useValue: Object.assign(new CarouselConfig(), { interval: 3000 }) }]
})
class CarouselConfigHostComponent {}

@Component({
  template: `
    <c-carousel (itemChange)="changes.push($event)">
      <c-carousel-inner>
        <c-carousel-item>A</c-carousel-item>
        <c-carousel-item>B</c-carousel-item>
      </c-carousel-inner>
    </c-carousel>
  `,
  imports: [CarouselComponent, CarouselInnerComponent, CarouselItemComponent],
  providers: [{ provide: CarouselConfig, useValue: Object.assign(new CarouselConfig(), { activeIndex: 1 }) }]
})
class CarouselConfigStartHostComponent {
  changes: number[] = [];
}

@Component({
  template: `
    <c-carousel [activeIndex]="start()" [interval]="interval()" [wrap]="wrap()" (itemChange)="onItemChange($event)">
      <c-carousel-indicators />
      <c-carousel-inner>
        @for (slide of slides(); track slide) {
          <c-carousel-item>{{ slide }}</c-carousel-item>
        }
      </c-carousel-inner>
      <c-carousel-control caption="Next" direction="next" />
    </c-carousel>
    <p>{{ status() }}</p>
  `,
  imports: [
    CarouselComponent,
    CarouselControlComponent,
    CarouselIndicatorsComponent,
    CarouselInnerComponent,
    CarouselItemComponent
  ]
})
class CarouselLateItemsHostComponent {
  readonly slides = signal<string[]>([]);
  readonly start = signal(2);
  readonly interval = signal(-1);
  readonly wrap = signal(true);
  readonly status = signal('Loading');
  readonly echo = signal(false);
  changes: number[] = [];

  onItemChange(index: number): void {
    this.changes.push(index);
    if (this.echo()) {
      this.start.set(index);
    }
  }
}

describe('CarouselComponent with items', () => {
  let fixture: ComponentFixture<CarouselHostComponent>;
  let carousel: HTMLElement;
  let service: CarouselService;
  let items: CarouselItemComponent[];
  let intersect: IntersectionObserverCallback;
  let observers: {
    callback: IntersectionObserverCallback;
    options?: IntersectionObserverInit;
    observe: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }[];

  const render = async (setup: (host: CarouselHostComponent) => void = () => undefined) => {
    fixture = TestBed.createComponent(CarouselHostComponent);
    setup(fixture.componentInstance);
    await fixture.whenStable();
    const carouselRef = fixture.debugElement.query(By.directive(CarouselComponent));
    carousel = carouselRef.nativeElement;
    service = carouselRef.injector.get(CarouselService);
    items = fixture.debugElement.queryAll(By.directive(CarouselItemComponent)).map((item) => item.componentInstance);
    fixture.componentInstance.changes = [];
  };

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const touch = (
    type: string,
    clientX: number,
    touches = type === 'touchend' ? [] : [clientX],
    target: HTMLElement = carousel
  ) => {
    const event = Object.assign(new Event(type, { bubbles: true }), {
      touches: touches.map((x) => ({ clientX: x })),
      changedTouches: [{ clientX }]
    });
    target.dispatchEvent(event);
  };

  const swipe = async (from: number, to: number) => {
    touch('touchstart', from);
    touch('touchmove', to);
    touch('touchend', to);
    await fixture.whenStable();
  };

  const tap = async (x: number) => {
    touch('touchstart', x);
    touch('touchend', x);
    await fixture.whenStable();
  };

  beforeEach(() => {
    observers = [];
    (globalThis as any).IntersectionObserver = class IntersectionObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(
        public callback: IntersectionObserverCallback,
        public options?: IntersectionObserverInit
      ) {
        intersect = callback;
        observers.push(this);
      }
    };
  });

  it('should move to the next item after the interval', async () => {
    await render((host) => host.interval.set(20));
    await vi.waitFor(() => expect(fixture.componentInstance.changes).toContain(1), { timeout: 3000 });
    const active = fixture.componentInstance.changes.at(-1) ?? -1;
    expect(items.map((item) => item.active())).toEqual(items.map((_, index) => index === active));
  });

  it('should stop cycling on the last item without wrap', async () => {
    await render((host) => {
      host.activeIndex.set(1);
      host.interval.set(20);
      host.wrap.set(false);
    });
    await vi.waitFor(() => expect(items[2].active()).toBe(true), { timeout: 3000 });
    await wait(80);
    expect(items.map((item) => item.active())).toEqual([false, false, true]);
    expect(fixture.componentInstance.changes).not.toContain(0);
  });

  it('should pause cycling out of the viewport and resume in it', async () => {
    await render((host) => host.interval.set(20));
    const carouselComponent: CarouselComponent = fixture.debugElement.query(
      By.directive(CarouselComponent)
    ).componentInstance;
    intersect([{ isIntersecting: false }] as IntersectionObserverEntry[], {} as IntersectionObserver);
    expect(carouselComponent.visible).toBe(false);
    const paused = fixture.componentInstance.changes.length;
    await wait(80);
    expect(fixture.componentInstance.changes.length).toBe(paused);

    intersect([{ isIntersecting: true }] as IntersectionObserverEntry[], {} as IntersectionObserver);
    expect(carouselComponent.visible).toBe(true);
    await vi.waitFor(() => expect(fixture.componentInstance.changes.length).toBeGreaterThan(paused), {
      timeout: 3000
    });
  });

  it('should observe the carousel with one IntersectionObserver and the default options', async () => {
    await render();
    expect(observers.map(({ options }) => options)).toEqual([{ root: null, rootMargin: '0px', threshold: 0.2 }]);
    expect(observers.map(({ observe }) => observe.mock.calls)).toEqual([[[carousel]]]);
  });

  it('should disconnect its IntersectionObserver once destroyed', async () => {
    await render();
    expect(observers.length).toBeGreaterThan(0);
    expect(observers.some(({ disconnect }) => disconnect.mock.calls.length > 0)).toBe(false);

    fixture.destroy();
    expect(observers.every(({ disconnect }) => disconnect.mock.calls.length > 0)).toBe(true);
  });

  it('should leave no carousel element in the IntersectionService and not use its old API', async () => {
    const intersectionService = TestBed.inject(IntersectionService);
    const createIntersectionObserver = vi.spyOn(intersectionService, 'createIntersectionObserver');
    const unobserve = vi.spyOn(intersectionService, 'unobserve');
    await render();
    for (const { callback } of observers) {
      callback([{ isIntersecting: true }] as IntersectionObserverEntry[], {} as IntersectionObserver);
    }
    fixture.destroy();

    let replayed: { hostElement?: unknown } | undefined;
    intersectionService.intersecting$.pipe(take(1)).subscribe((value) => (replayed = value));
    expect(replayed?.hostElement).toBeUndefined();
    expect(intersectionService.hostElementRefs.size).toBe(0);
    expect(createIntersectionObserver).not.toHaveBeenCalled();
    expect(unobserve).not.toHaveBeenCalled();
  });

  it('should create no IntersectionObserver on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    await render();
    expect(observers).toEqual([]);
  });

  const cycles = async () => {
    fixture.componentInstance.changes = [];
    await vi.waitFor(() => expect(fixture.componentInstance.changes.length).toBeGreaterThan(0), { timeout: 3000 });
  };

  const stays = async () => {
    fixture.componentInstance.changes = [];
    await wait(80);
    expect(fixture.componentInstance.changes).toEqual([]);
  };

  const hover = async (type: 'mouseenter' | 'mouseleave') => {
    carousel.dispatchEvent(new Event(type));
    await fixture.whenStable();
  };

  const focusHost = async (type: 'focusin' | 'focusout') => {
    carousel.setAttribute('tabindex', '-1');
    if (type === 'focusin') {
      carousel.focus();
    } else {
      carousel.blur();
    }
    await fixture.whenStable();
  };

  const indicator = (): HTMLElement => carousel.querySelector('.carousel-indicators button')!;

  const focusInside = async (type: 'focusin' | 'focusout') => {
    if (type === 'focusin') {
      indicator().focus();
    } else {
      indicator().blur();
    }
    await fixture.whenStable();
  };

  const pointerFocusInside = async () => {
    const button = indicator();
    const matches = button.matches.bind(button);
    vi.spyOn(button, 'matches').mockImplementation((selector) => selector !== ':focus-visible' && matches(selector));
    button.focus();
    await fixture.whenStable();
  };

  const reportViewport = async (isIntersecting: boolean) => {
    intersect([{ isIntersecting }] as IntersectionObserverEntry[], {} as IntersectionObserver);
    await fixture.whenStable();
  };

  const changeInterval = async (interval: number) => {
    fixture.componentInstance.interval.set(interval);
    await fixture.whenStable();
  };

  it('should follow pause switched after the first render', async () => {
    await render((host) => host.interval.set(20));
    fixture.componentInstance.pause.set(false);
    await fixture.whenStable();
    await hover('mouseenter');
    await cycles();

    await render((host) => {
      host.interval.set(20);
      host.pause.set(false);
    });
    fixture.componentInstance.pause.set('hover');
    await fixture.whenStable();
    await hover('mouseenter');
    await stays();
  });

  it('should resume when a pause change no longer covers the pointer over the carousel', async () => {
    await render((host) => host.interval.set(20));
    await hover('mouseenter');
    fixture.componentInstance.pause.set(false);
    await fixture.whenStable();
    await cycles();
  });

  it('should stay paused when a pause change still covers the pointer over the carousel', async () => {
    await render((host) => host.interval.set(20));
    await hover('mouseenter');
    fixture.componentInstance.pause.set(['hover', 'focusin']);
    await fixture.whenStable();
    await stays();
  });

  it('should pause when a pause change covers the pointer already over the carousel', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(false);
    });
    await hover('mouseenter');
    await cycles();
    fixture.componentInstance.pause.set('hover');
    await fixture.whenStable();
    await stays();
  });

  it('should stay paused until every listed trigger clears', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await hover('mouseenter');
    await focusInside('focusin');
    await hover('mouseleave');
    await stays();
    await focusInside('focusout');
    await cycles();

    await hover('mouseenter');
    await focusInside('focusin');
    await focusInside('focusout');
    await stays();
    await hover('mouseleave');
    await cycles();
  });

  it('should not pause on the events of triggers missing from pause', async () => {
    await render((host) => host.interval.set(20));
    await focusHost('focusin');
    await focusInside('focusin');
    await cycles();

    await render((host) => {
      host.interval.set(20);
      host.pause.set('focus');
    });
    await hover('mouseenter');
    await cycles();

    await render((host) => {
      host.interval.set(20);
      host.pause.set('click');
    });
    await focusHost('focusin');
    await focusInside('focusin');
    await hover('mouseenter');
    await cycles();
  });

  it('should not restart cycling on blur with pause click', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set('click');
    });
    await focusInside('focusin');
    await reportViewport(false);
    await focusInside('focusout');
    await stays();
  });

  it('should pause while the carousel host has keyboard focus with pause focus', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set('focus');
    });
    await focusHost('focusin');
    await stays();

    await focusHost('focusout');
    await cycles();
  });

  it('should pause while focus is inside with pause focus', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set('focus');
    });
    await focusInside('focusin');
    await stays();

    await focusInside('focusout');
    await cycles();
  });

  it('should pause while focus is inside with pause focusin', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set('focusin');
    });
    await hover('mouseenter');
    await cycles();

    await focusInside('focusin');
    await stays();

    await focusInside('focusout');
    await cycles();
  });

  it('should accept pause triggers separated by spaces', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set('hover focusin' as Triggers);
    });
    await focusInside('focusin');
    await stays();
    await focusInside('focusout');
    await cycles();
    await hover('mouseenter');
    await stays();
  });

  it('should not pause on a focus that is not keyboard focus', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await pointerFocusInside();
    await cycles();
    await hover('mouseenter');
    await stays();
    service.state = { activeItemIndex: service.direction('next') };
    await cycles();
    await hover('mouseleave');
    await cycles();
    await hover('mouseenter');
    await stays();
  });

  it('should apply the pause again on each pointer or focus change after a slide change', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await focusInside('focusin');
    await stays();
    service.state = { activeItemIndex: service.direction('next') };
    await cycles();
    expect(carousel.querySelector('c-carousel-inner')?.getAttribute('aria-live')).toBe('polite');
    await hover('mouseenter');
    await stays();
    await hover('mouseleave');
    await stays();
    await focusInside('focusout');
    await cycles();
  });

  it('should count a key press inside as keyboard focus', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await pointerFocusInside();
    await cycles();
    for (const chord of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
      indicator().dispatchEvent(new KeyboardEvent('keydown', { key: '=', bubbles: true, ...chord }));
      await fixture.whenStable();
      await cycles();
    }
    indicator().dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
    await fixture.whenStable();
    await stays();

    for (const pause of ['hover', false] as const) {
      fixture.componentInstance.pause.set(pause);
      await fixture.whenStable();
      indicator().dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
      await fixture.whenStable();
      await cycles();
    }
  });

  it('should not count a key press that moved the focus out of the carousel', async () => {
    await render((host) => {
      host.interval.set(5000);
      host.pause.set(['hover', 'focusin']);
    });
    await focusInside('focusin');
    expect(ariaLive()).toBe('polite');
    const outside = document.createElement('button');
    document.body.append(outside);
    onTestFinished(() => outside.remove());
    const moveOut = () => outside.focus();
    document.addEventListener('keydown', moveOut, true);
    onTestFinished(() => document.removeEventListener('keydown', moveOut, true));
    indicator().dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
    await fixture.whenStable();
    expect(ariaLive()).toBe('off');
  });

  it('should read the target of a focusin replayed after hydration', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await focusInside('focusin');
    await stays();
    replay(indicator(), new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();
    await stays();
  });

  it('should drop the keyboard focus pause on a focus that is not keyboard focus', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await focusInside('focusin');
    await stays();
    carousel
      .querySelectorAll('.carousel-indicators button')[1]
      .dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();
    await cycles();
  });

  it('should keep the keyboard focus pause while the focus moves inside the carousel', async () => {
    await render((host) => {
      host.interval.set(5000);
      host.pause.set(['hover', 'focusin']);
    });
    await focusInside('focusin');
    expect(ariaLive()).toBe('polite');
    const next = carousel.querySelectorAll<HTMLElement>('.carousel-indicators button')[1];
    indicator().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: next }));
    await fixture.whenStable();
    expect(ariaLive()).toBe('polite');
    indicator().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    await fixture.whenStable();
    expect(ariaLive()).toBe('off');

    await focusInside('focusout');
    await focusInside('focusin');
    expect(ariaLive()).toBe('polite');
    indicator().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    await fixture.whenStable();
    expect(ariaLive()).toBe('off');
  });

  it('should keep the keyboard focus pause on a press that does not move the focus', async () => {
    await render((host) => host.pause.set(['hover', 'focusin']));
    await focusInside('focusin');
    await changeInterval(20);
    await stays();
    const press = (target: HTMLElement, detail: number) => {
      const init = { bubbles: true, cancelable: true, detail, pointerId: 1, pointerType: 'mouse' };
      target.dispatchEvent(new PointerEvent('pointerdown', { ...init, buttons: 1 }));
      target.dispatchEvent(new MouseEvent('mousedown', { ...init, buttons: 1 }));
      target.dispatchEvent(new PointerEvent('pointerup', init));
      target.dispatchEvent(new MouseEvent('mouseup', init));
      target.dispatchEvent(new PointerEvent('click', { ...init, buttons: 1, detail: 1 }));
    };
    press(indicator(), 0);
    await fixture.whenStable();
    await stays();
    expect(ariaLive()).toBe('polite');
    fixture.componentInstance.changes = [];
    press(carousel.querySelectorAll<HTMLElement>('.carousel-indicators button')[1], 1);
    await vi.waitFor(() => expect(fixture.componentInstance.changes[0]).toBe(1), { timeout: 3000 });
    await fixture.whenStable();
    expect(ariaLive()).toBe('polite');
  });

  it('should pause on keyboard focus inside an open shadow root in a slide', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    const widget = document.createElement('div');
    widget.attachShadow({ mode: 'open' }).innerHTML = '<button>inner</button>';
    const matches = widget.matches.bind(widget);
    vi.spyOn(widget, 'matches').mockImplementation((selector) => selector !== ':focus-visible' && matches(selector));
    carousel.querySelector('c-carousel-item')!.append(widget);
    widget.shadowRoot!.querySelector('button')!.focus();
    await fixture.whenStable();
    await stays();
  });

  it('should follow pause switched while the keyboard focus is inside', async () => {
    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await focusInside('focusin');
    await stays();
    fixture.componentInstance.pause.set(false);
    await fixture.whenStable();
    await cycles();
    fixture.componentInstance.pause.set(['hover', 'focusin']);
    await fixture.whenStable();
    await stays();
  });

  it('should not start cycling on a viewport report while paused', async () => {
    await render((host) => host.interval.set(20));
    await hover('mouseenter');
    await reportViewport(true);
    await stays();
  });

  it('should not start cycling on an interval change while paused', async () => {
    await render((host) => host.interval.set(20));
    await hover('mouseenter');
    await changeInterval(30);
    await stays();
    await hover('mouseleave');
    await cycles();
  });

  it('should restart cycling on a slide change while paused', async () => {
    await render((host) => host.interval.set(20));
    await hover('mouseenter');
    await stays();
    service.state = { activeItemIndex: service.direction('next') };
    await cycles();

    await render((host) => {
      host.interval.set(20);
      host.pause.set(['hover', 'focusin']);
    });
    await focusInside('focusin');
    await stays();
    service.state = { activeItemIndex: service.direction('next') };
    await cycles();
  });

  it('should stay on the end item without wrap after a leave, a viewport report or an interval change', async () => {
    for (const direction of ['next', 'prev'] as const) {
      const end = direction === 'next' ? 2 : 0;
      const atEnd = async () => {
        await render((host) => {
          host.activeIndex.set(1);
          host.direction.set(direction);
          host.interval.set(20);
          host.wrap.set(false);
        });
        await vi.waitFor(() => expect(items[end].active()).toBe(true), { timeout: 3000 });
        await stays();
      };
      await atEnd();
      await hover('mouseenter');
      await hover('mouseleave');
      await stays();

      await atEnd();
      await reportViewport(true);
      await stays();

      await atEnd();
      await changeInterval(30);
      await stays();
    }
  });

  it('should not start cycling out of the viewport on a leave or an interval change', async () => {
    await render((host) => host.interval.set(20));
    await hover('mouseenter');
    await reportViewport(false);
    await hover('mouseleave');
    await stays();
    await changeInterval(30);
    await stays();
    await reportViewport(true);
    await cycles();
  });

  it('should stop cycling at once when the interval is switched off', async () => {
    for (const off of [-1, 0]) {
      await render((host) => host.interval.set(20));
      await cycles();
      await changeInterval(off);
      await stays();
    }
  });

  const ariaLive = () => carousel.querySelector('c-carousel-inner')?.getAttribute('aria-live');

  it('should set aria-live from the autoplay setting', async () => {
    for (const [interval, itemIntervals, expected] of [
      [-1, [-1, -1, -1], 'polite'],
      [0, [-1, -1, -1], 'polite'],
      [-1, [0, 0, 0], 'polite'],
      [5000, [-1, -1, -1], 'off'],
      [-1, [-1, 5000, -1], 'off'],
      [0, [-1, 5000, -1], 'off']
    ] as const) {
      await render((host) => {
        host.interval.set(interval);
        host.itemIntervals.set([...itemIntervals]);
      });
      expect(ariaLive()).toBe(expected);
    }
  });

  it('should follow an interval change in aria-live at once', async () => {
    await render((host) => host.interval.set(0));
    expect(ariaLive()).toBe('polite');
    await changeInterval(5000);
    expect(ariaLive()).toBe('off');
    await changeInterval(-1);
    expect(ariaLive()).toBe('polite');
    fixture.componentInstance.itemIntervals.set([-1, 5000, -1]);
    await fixture.whenStable();
    expect(ariaLive()).toBe('off');
    fixture.componentInstance.itemIntervals.set([-1, -1, -1]);
    await fixture.whenStable();
    expect(ariaLive()).toBe('polite');
  });

  it('should set aria-live polite while autoplay is paused by focus', async () => {
    await render((host) => {
      host.interval.set(5000);
      host.pause.set(['hover', 'focusin']);
    });
    expect(ariaLive()).toBe('off');
    await focusInside('focusin');
    expect(ariaLive()).toBe('polite');
    await focusInside('focusout');
    expect(ariaLive()).toBe('off');

    await hover('mouseenter');
    expect(ariaLive()).toBe('off');
    await hover('mouseleave');

    await focusInside('focusin');
    fixture.componentInstance.pause.set(false);
    await fixture.whenStable();
    expect(ariaLive()).toBe('off');
    fixture.componentInstance.pause.set('focus');
    await fixture.whenStable();
    expect(ariaLive()).toBe('polite');
    await focusInside('focusout');

    fixture.componentInstance.pause.set('hover');
    await fixture.whenStable();
    await focusInside('focusin');
    expect(ariaLive()).toBe('off');
    await focusInside('focusout');

    fixture.componentInstance.pause.set(['hover', 'focusin']);
    await fixture.whenStable();
    await pointerFocusInside();
    expect(ariaLive()).toBe('off');
  });

  it('should set aria-live polite while the focus pauses a carousel whose items alone have an interval', async () => {
    await render((host) => {
      host.itemIntervals.set([-1, 5000, -1]);
      host.pause.set(['hover', 'focusin']);
    });
    expect(ariaLive()).toBe('off');
    await focusInside('focusin');
    expect(ariaLive()).toBe('polite');
  });

  it('should set aria-live polite while focus is inside a carousel with the default pause', async () => {
    const configFixture = TestBed.createComponent(CarouselConfigHostComponent);
    await configFixture.whenStable();
    const inner: HTMLElement = configFixture.nativeElement.querySelector('c-carousel-inner');
    expect(inner.getAttribute('aria-live')).toBe('off');
    const item: HTMLElement = configFixture.nativeElement.querySelector('c-carousel-item');
    item.setAttribute('tabindex', '-1');
    item.focus();
    await configFixture.whenStable();
    expect(inner.getAttribute('aria-live')).toBe('polite');
  });

  it('should set aria-live off for an interval from CarouselConfig', async () => {
    const configFixture = TestBed.createComponent(CarouselConfigHostComponent);
    await configFixture.whenStable();
    expect(configFixture.nativeElement.querySelector('c-carousel-inner').getAttribute('aria-live')).toBe('off');
  });

  it('should follow the carousel interval in CarouselInnerComponent.interval', async () => {
    await render((host) => host.interval.set(5000));
    const inner: CarouselInnerComponent = fixture.debugElement.query(
      By.directive(CarouselInnerComponent)
    ).componentInstance;
    expect(inner.interval()).toBe(5000);
    await changeInterval(6000);
    expect(inner.interval()).toBe(6000);
  });

  it('should cycle with item intervals while the carousel interval is off', async () => {
    for (const off of [-1, 0]) {
      await render((host) => {
        host.interval.set(off);
        host.itemIntervals.set([20, 20, 20]);
      });
      await cycles();
    }
  });

  it('should take the delay from the active item, else from the carousel', async () => {
    await render((host) => {
      host.interval.set(10000);
      host.itemIntervals.set([-1, 20, -1]);
    });
    await stays();
    service.state = { activeItemIndex: 1 };
    await cycles();

    await render((host) => {
      host.interval.set(20);
      host.itemIntervals.set([0, 0, 0]);
    });
    await cycles();
  });

  it('should cycle on from the end item with wrap', async () => {
    for (const [direction, end, next] of [
      ['next', 2, 0],
      ['prev', 0, 2]
    ] as const) {
      await render((host) => {
        host.activeIndex.set(end);
        host.direction.set(direction);
        host.interval.set(20);
      });
      await vi.waitFor(() => expect(fixture.componentInstance.changes).toContain(next), { timeout: 3000 });
    }
  });

  it('should follow a direction change without starting under pause', async () => {
    for (const [from, to, end] of [
      ['next', 'prev', 2],
      ['prev', 'next', 0]
    ] as const) {
      await render((host) => {
        host.activeIndex.set(1);
        host.direction.set(from);
        host.interval.set(20);
        host.wrap.set(false);
      });
      await vi.waitFor(() => expect(items[end].active()).toBe(true), { timeout: 3000 });
      await stays();
      fixture.componentInstance.direction.set(to);
      await fixture.whenStable();
      await vi.waitFor(() => expect(fixture.componentInstance.changes).toContain(1), { timeout: 3000 });
    }

    await render((host) => host.interval.set(20));
    await hover('mouseenter');
    fixture.componentInstance.direction.set('prev');
    await fixture.whenStable();
    await stays();
  });

  it('should follow the visible setter', async () => {
    await render((host) => host.interval.set(20));
    const carouselComponent: CarouselComponent = fixture.debugElement.query(
      By.directive(CarouselComponent)
    ).componentInstance;
    carouselComponent.visible = false;
    await fixture.whenStable();
    await stays();
    carouselComponent.visible = true;
    await fixture.whenStable();
    await cycles();
  });

  const transitions = () =>
    fixture.debugElement
      .queryAll(By.directive(CarouselItemComponent))
      .map((item) => (item.nativeElement as HTMLElement).style.transition);

  it('should allow item transitions 500 ms after the first activation', async () => {
    await render();
    expect(transitions()).toEqual(['1ms', '1ms', '1ms']);
    await wait(250);
    expect(transitions()).toEqual(['1ms', '1ms', '1ms']);
    service.state = { activeItemIndex: 1 };
    await wait(350);
    expect(transitions()).toEqual(['', '', '']);
  });

  it('should start no item transition timer on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
    onTestFinished(() => setTimeoutSpy.mockRestore());
    await render();
    expect(setTimeoutSpy.mock.calls.filter(([, delay]) => delay === 500)).toEqual([]);
  });

  it('should follow animate switched after the first render', async () => {
    const innerAnimate = () =>
      (
        fixture.debugElement.query(By.directive(CarouselInnerComponent)).componentInstance as CarouselInnerComponent
      ).animate();
    await render();
    await wait(600);
    fixture.componentInstance.animate.set(false);
    await fixture.whenStable();
    expect(transitions()).toEqual(['1ms', '1ms', '1ms']);
    expect(innerAnimate()).toBe(false);

    await render((host) => host.animate.set(false));
    await wait(600);
    expect(transitions()).toEqual(['1ms', '1ms', '1ms']);
    fixture.componentInstance.animate.set(true);
    await fixture.whenStable();
    expect(transitions()).toEqual(['', '', '']);
    expect(innerAnimate()).toBe(true);
  });

  it('should swipe to the next and the previous item past 30% of its width', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    await swipe(300, 200);
    expect(fixture.componentInstance.changes).toEqual([]);

    await swipe(300, 100);
    await swipe(100, 300);
    expect(fixture.componentInstance.changes).toEqual([1, 0]);
  });

  it('should measure each swipe from its own start after a tap', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    await tap(50);
    await swipe(300, 100);
    await swipe(100, 300);
    await swipe(100, 300);
    expect(fixture.componentInstance.changes).toEqual([1, 0, 2]);
  });

  it('should not repeat a swipe on a later tap', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    await tap(50);
    await swipe(300, 100);
    const swiped = [...fixture.componentInstance.changes];
    await tap(200);
    expect(fixture.componentInstance.changes).toEqual(swiped);
  });

  it('should ignore a touchend without its own touchstart', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    await swipe(300, 100);
    touch('touchend', 30);
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([1]);

    await wait(5);
    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([1, 2]);
  });

  it('should keep swiping after touch events without touch lists', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    carousel.dispatchEvent(new Event('touchstart', { bubbles: true }));
    carousel.dispatchEvent(new Event('touchend', { bubbles: true }));
    await fixture.whenStable();
    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([1]);
  });

  it('should ignore a gesture once a second finger touches the carousel', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    touch('touchstart', 60);
    touch('touchstart', 260, [60, 260]);
    touch('touchend', 260, [60]);
    touch('touchend', 60);
    await fixture.whenStable();

    touch('touchstart', 300);
    touch('touchstart', 300, [300, 300]);
    touch('touchmove', 100, [100, 100]);
    touch('touchend', 100, [100]);
    touch('touchend', 100);
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([]);
  });

  it('should drop a gesture once a second finger moves with it, also from outside the carousel', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    for (const [from, to] of [
      [300, 100],
      [100, 300]
    ]) {
      touch('touchstart', from);
      touch('touchmove', to, [to, 600]);
      touch('touchend', to, [600]);
      await fixture.whenStable();
      expect(fixture.componentInstance.changes).toEqual([]);
    }

    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([1]);
  });

  it('should end a gesture on touchcancel', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    for (const [from, to] of [
      [300, 100],
      [100, 300]
    ]) {
      touch('touchstart', from);
      touch('touchcancel', to, []);
      touch('touchend', to);
      await fixture.whenStable();
      expect(fixture.componentInstance.changes).toEqual([]);
    }

    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([1]);
  });

  it('should ignore a swipe while an item animates or with touch off', async () => {
    await render();
    service.animating.set(true);
    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([]);

    await render((host) => host.touch.set(false));
    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([]);
  });

  it('should follow touch switched off and on after the first render', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });
    fixture.componentInstance.touch.set(false);
    await fixture.whenStable();
    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([]);

    fixture.componentInstance.touch.set(true);
    await fixture.whenStable();
    await swipe(300, 100);
    expect(fixture.componentInstance.changes).toEqual([1]);

    await render((host) => host.touch.set(false));
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });
    fixture.componentInstance.touch.set(true);
    await fixture.whenStable();
    await swipe(100, 300);
    expect(fixture.componentInstance.changes).toEqual([2]);

    fixture.componentInstance.touch.set(false);
    await fixture.whenStable();
    await swipe(100, 300);
    expect(fixture.componentInstance.changes).toEqual([2]);
  });

  it('should read touch when the gesture ends', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

    touch('touchstart', 300);
    fixture.componentInstance.touch.set(false);
    await fixture.whenStable();
    touch('touchmove', 100);
    touch('touchend', 100);
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([]);

    touch('touchstart', 100);
    fixture.componentInstance.touch.set(true);
    await fixture.whenStable();
    touch('touchmove', 300);
    touch('touchend', 300);
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([2]);
  });

  it('should stop swiping once destroyed', async () => {
    await render();
    Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });
    fixture.destroy();

    touch('touchstart', 300);
    touch('touchmove', 100);
    touch('touchend', 100);
    expect(service.state.activeItemIndex).toBe(0);
  });

  it('should listen to touch events passively', async () => {
    const addEventListener = vi.spyOn(EventTarget.prototype, 'addEventListener');
    onTestFinished(() => addEventListener.mockRestore());
    await render();

    touch('touchstart', 300);
    const listeners = addEventListener.mock.calls.filter(
      ([type], index) => addEventListener.mock.contexts[index] === carousel && type.startsWith('touch')
    );
    touch('touchend', 300);

    expect(listeners.map(([type]) => type).sort()).toEqual(['touchcancel', 'touchend', 'touchmove', 'touchstart']);
    expect(listeners.every(([, , options]) => typeof options === 'object' && options?.passive === true)).toBe(true);
  });

  for (const dir of ['ltr', 'rtl']) {
    it(`should go to the next item on a swipe to the left and back on a swipe to the right in ${dir}`, async () => {
      document.documentElement.dir = dir;
      onTestFinished(() => document.documentElement.removeAttribute('dir'));
      await render((host) => host.dir.set(dir));
      Object.defineProperty(carousel, 'clientWidth', { configurable: true, value: 400 });

      await swipe(300, 100);
      await swipe(100, 300);
      expect(fixture.componentInstance.changes).toEqual([1, 0]);
    });
  }

  it('should go to the item of a clicked indicator', async () => {
    await render();
    const indicators = (): HTMLButtonElement[] =>
      Array.from(fixture.nativeElement.querySelectorAll('.carousel-indicators button'));
    expect(indicators().length).toBe(3);

    indicators()[0].click();
    expect(fixture.componentInstance.changes).toEqual([]);

    indicators()[2].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([2]);
    expect(indicators()[2].getAttribute('aria-current')).toBe('true');

    service.animating.set(true);
    indicators()[1].click();
    expect(fixture.componentInstance.changes).toEqual([2]);
  });

  const setActiveIndex = async (index: number) => {
    fixture.componentInstance.activeIndex.set(index);
    await fixture.whenStable();
  };

  it('should go to the item of an activeIndex set after the start, forward or back from the shown item', async () => {
    await render();
    await setActiveIndex(2);
    expect(fixture.componentInstance.changes).toEqual([2]);
    expect(service.state.direction).toBe('next');

    await setActiveIndex(1);
    expect(fixture.componentInstance.changes).toEqual([2, 1]);
    expect(service.state.direction).toBe('prev');
    expect(items.map((item) => item.active())).toEqual([false, true, false]);
  });

  it('should keep the item the user picked after an activeIndex change, until activeIndex changes again', async () => {
    await render();
    await setActiveIndex(2);
    carousel.querySelectorAll<HTMLButtonElement>('.carousel-indicators button')[0].click();
    await fixture.whenStable();

    service.animating.set(true);
    await fixture.whenStable();
    service.animating.set(false);
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([2, 0]);

    await setActiveIndex(1);
    expect(fixture.componentInstance.changes).toEqual([2, 0, 1]);
    expect(service.state.direction).toBe('next');
  });

  it('should keep the direction of a backward move when the page writes itemChange back into activeIndex', async () => {
    await render((host) => {
      host.activeIndex.set(2);
      host.echo.set(true);
    });
    carousel.querySelectorAll<HTMLButtonElement>('.carousel-indicators button')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([0]);
    expect(service.state.direction).toBe('prev');
  });

  it('should go to an activeIndex set during an animation once it ends, with the last value', async () => {
    await render();
    service.animating.set(true);
    await setActiveIndex(1);
    await setActiveIndex(2);
    expect(fixture.componentInstance.changes).toEqual([]);

    service.animating.set(false);
    await fixture.whenStable();
    expect(fixture.componentInstance.changes).toEqual([2]);
  });

  it('should start on the first item for a start activeIndex out of range or not an integer', async () => {
    for (const start of [3, -1, Number.NaN, 1.5]) {
      await render((host) => host.activeIndex.set(start));
      expect(items.map((item) => item.active())).toEqual([true, false, false]);
      expect(carousel.querySelector('.carousel-indicators button')?.getAttribute('aria-current')).toBe('true');
    }
  });

  const renderLate = async (start: number) => {
    const lateFixture = TestBed.createComponent(CarouselLateItemsHostComponent);
    lateFixture.componentInstance.start.set(start);
    await lateFixture.whenStable();
    const active = () =>
      lateFixture.debugElement
        .queryAll(By.directive(CarouselItemComponent))
        .map((item) => (item.componentInstance as CarouselItemComponent).active());
    const current = () =>
      Array.from(lateFixture.nativeElement.querySelectorAll('.carousel-indicators button')).map((indicator) =>
        (indicator as HTMLElement).getAttribute('aria-current')
      );
    const visible = () =>
      Array.from<HTMLElement>(lateFixture.nativeElement.querySelectorAll('c-carousel-item')).map(
        (item) => !item.classList.contains('d-none')
      );
    const setSlides = async (slides: string[]) => {
      lateFixture.componentInstance.slides.set(slides);
      await lateFixture.whenStable();
    };
    return { lateFixture, active, current, visible, setSlides };
  };

  it('should show the start item of items that register later, with indicators and one itemChange', async () => {
    const { lateFixture, active, current, setSlides } = await renderLate(2);
    expect(lateFixture.componentInstance.changes).toEqual([]);
    await setSlides(['A', 'B', 'C']);
    expect(active()).toEqual([false, false, true]);
    expect(current()).toEqual([null, null, 'true']);
    expect(lateFixture.componentInstance.changes).toEqual([2]);
  });

  it('should keep the start item when the page updates before the items register', async () => {
    const { lateFixture, active, setSlides } = await renderLate(2);
    lateFixture.componentInstance.status.set('Still loading');
    await lateFixture.whenStable();
    await setSlides(['A', 'B', 'C']);
    expect(active()).toEqual([false, false, true]);
  });

  it('should start on the last activeIndex set before the items register', async () => {
    const { lateFixture, active, setSlides } = await renderLate(2);
    lateFixture.componentInstance.start.set(1);
    await lateFixture.whenStable();
    await setSlides(['A', 'B', 'C']);
    expect(active()).toEqual([false, true, false]);
    expect(lateFixture.componentInstance.changes).toEqual([1]);
  });

  it('should start on the first item for a bad activeIndex set before the items register', async () => {
    for (const index of [7, -1, Number.NaN]) {
      const { lateFixture, active, setSlides } = await renderLate(2);
      lateFixture.componentInstance.start.set(index);
      await lateFixture.whenStable();
      await setSlides(['A', 'B', 'C']);
      expect(active()).toEqual([true, false, false]);
    }
  });

  it('should start on an activeIndex set together with the first items', async () => {
    const { lateFixture, active } = await renderLate(2);
    lateFixture.componentInstance.start.set(1);
    lateFixture.componentInstance.slides.set(['A', 'B', 'C']);
    await lateFixture.whenStable();
    expect(active()).toEqual([false, true, false]);
    expect(lateFixture.componentInstance.changes).toEqual([1]);
  });

  it('should emit no itemChange from autoplay, a control or a swipe before the items register', async () => {
    const { lateFixture, active, setSlides } = await renderLate(2);
    lateFixture.componentInstance.interval.set(20);
    await lateFixture.whenStable();
    const lateCarousel: HTMLElement = lateFixture.nativeElement.querySelector('c-carousel');
    const control: HTMLElement = lateFixture.nativeElement.querySelector('.carousel-control-next');
    Object.defineProperty(lateCarousel, 'clientWidth', { configurable: true, value: 400 });
    control.click();
    control.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    touch('touchstart', 300, [300], lateCarousel);
    touch('touchmove', 100, [100], lateCarousel);
    touch('touchend', 100, [], lateCarousel);
    await wait(80);
    await lateFixture.whenStable();
    expect(lateFixture.componentInstance.changes).toEqual([]);

    await setSlides(['A', 'B', 'C']);
    expect(active()).toEqual([false, false, true]);
    await vi.waitFor(() => expect(lateFixture.componentInstance.changes.slice(0, 2)).toEqual([2, 0]), {
      timeout: 3000
    });
  });

  it('should run no autoplay timer without items', async () => {
    const { lateFixture, setSlides } = await renderRunning(0);
    const carouselComponent = lateFixture.debugElement.query(By.directive(CarouselComponent)).componentInstance;
    lateFixture.componentInstance.interval.set(20);
    await lateFixture.whenStable();
    await setSlides([]);
    expect((carouselComponent as unknown as { timerId?: number }).timerId).toBeUndefined();
  });

  it('should show the first item of items that register later for a start activeIndex out of range', async () => {
    const { active, setSlides } = await renderLate(5);
    await setSlides(['A', 'B', 'C']);
    expect(active()).toEqual([true, false, false]);
  });

  it('should show the first item when the items empty and fill again', async () => {
    const { active, setSlides } = await renderLate(2);
    await setSlides(['A', 'B', 'C']);
    await setSlides([]);
    await setSlides(['D', 'E']);
    expect(active()).toEqual([true, false]);
  });

  it('should start an emptied carousel on an activeIndex set while it is empty', async () => {
    const { lateFixture, active, setSlides } = await renderLate(0);
    await setSlides(['A', 'B', 'C']);
    await setSlides([]);
    lateFixture.componentInstance.start.set(1);
    await lateFixture.whenStable();
    await setSlides(['D', 'E']);
    expect(active()).toEqual([false, true]);
  });

  it('should keep the shown item when an item is added to a running carousel', async () => {
    const { lateFixture, active, setSlides } = await renderLate(2);
    await setSlides(['A', 'B', 'C']);
    lateFixture.nativeElement.querySelector('.carousel-control-next').click();
    await lateFixture.whenStable();
    expect(active()).toEqual([true, false, false]);

    await setSlides(['A', 'B', 'C', 'D']);
    expect(active()).toEqual([true, false, false, false]);
  });

  const renderRunning = async (start: number) => {
    const late = await renderLate(start);
    await late.setSlides(['A', 'B', 'C']);
    late.lateFixture.componentInstance.changes = [];
    return late;
  };

  it('should show more indicators without an itemChange or a timer restart when an item is added after the shown one', async () => {
    const { lateFixture, active, current, setSlides } = await renderRunning(1);
    const setTimer = vi.spyOn(
      lateFixture.debugElement.query(By.directive(CarouselComponent)).componentInstance as CarouselComponent,
      'setTimer'
    );
    await setSlides(['A', 'B', 'C', 'D']);
    expect(active()).toEqual([false, true, false, false]);
    expect(current()).toEqual([null, 'true', null, null]);
    expect(lateFixture.componentInstance.changes).toEqual([]);
    expect(setTimer).not.toHaveBeenCalled();
  });

  it('should keep the shown item and emit its new index when an item is added before it', async () => {
    const { lateFixture, active, current, setSlides } = await renderRunning(1);
    await setSlides(['Z', 'A', 'B', 'C']);
    expect(active()).toEqual([false, false, true, false]);
    expect(current()).toEqual([null, null, 'true', null]);
    expect(lateFixture.componentInstance.changes).toEqual([2]);
  });

  it('should keep the shown item and emit its new index when an item before it is removed', async () => {
    const { lateFixture, active, current, setSlides } = await renderRunning(2);
    await setSlides(['A', 'B', 'C', 'D']);
    await setSlides(['B', 'C', 'D']);
    expect(active()).toEqual([false, true, false]);
    expect(current()).toEqual([null, 'true', null]);
    expect(lateFixture.componentInstance.changes).toEqual([1]);
  });

  it('should show the item that takes the index of a removed shown item', async () => {
    const { lateFixture, active, current, visible, setSlides } = await renderRunning(1);
    await setSlides(['A', 'C']);
    expect(active()).toEqual([false, true]);
    await vi.waitFor(() => expect(visible()).toEqual([false, true]));
    expect(current()).toEqual([null, 'true']);
    expect(lateFixture.componentInstance.changes).toEqual([1]);
  });

  it('should show the new last item when the shown last item is removed', async () => {
    const { lateFixture, active, current, setSlides } = await renderRunning(2);
    await setSlides(['A', 'B']);
    expect(active()).toEqual([false, true]);
    expect(current()).toEqual([null, 'true']);
    expect(lateFixture.componentInstance.changes).toEqual([1]);
  });

  it('should show the item of the same index when all items are replaced', async () => {
    const { lateFixture, active, current, visible, setSlides } = await renderRunning(1);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      await setSlides(['D', 'E', 'F']);
      expect(warn.mock.calls).toEqual([[expect.stringContaining('NG0956')]]);
    } finally {
      warn.mockRestore();
    }
    expect(active()).toEqual([false, true, false]);
    await vi.waitFor(() => expect(visible()).toEqual([false, true, false]));
    expect(current()).toEqual([null, 'true', null]);
    expect(lateFixture.componentInstance.changes).toEqual([1]);
  });

  it('should keep a hover or keyboard focus pause when the page changes the items', async () => {
    for (const pauseBy of ['hover', 'focus']) {
      for (const [slides, index] of [
        [['Z', 'A', 'B', 'C'], 2],
        [['A', 'C'], 1]
      ] as const) {
        const { lateFixture, active, setSlides } = await renderRunning(1);
        if (pauseBy === 'hover') {
          lateFixture.nativeElement.querySelector('c-carousel').dispatchEvent(new Event('mouseenter'));
        } else {
          lateFixture.nativeElement.querySelector('.carousel-control-next').focus();
        }
        lateFixture.componentInstance.interval.set(20);
        await lateFixture.whenStable();
        await setSlides([...slides]);
        const shown = active();
        await wait(80);
        expect(active()).toEqual(shown);
        expect(lateFixture.componentInstance.changes).toEqual([index]);
      }
    }
  });

  it('should keep a hover or keyboard focus pause when items register later or fill an emptied carousel', async () => {
    for (const pauseBy of ['hover', 'focus']) {
      const { lateFixture, active, setSlides } = await renderLate(0);
      if (pauseBy === 'hover') {
        lateFixture.nativeElement.querySelector('c-carousel').dispatchEvent(new Event('mouseenter'));
      } else {
        lateFixture.nativeElement.querySelector('.carousel-control-next').focus();
      }
      lateFixture.componentInstance.interval.set(20);
      await lateFixture.whenStable();
      await setSlides(['A', 'B', 'C']);
      await wait(80);
      expect(active()).toEqual([true, false, false]);
      expect(lateFixture.componentInstance.changes).toEqual([0]);

      await setSlides([]);
      await setSlides(['D', 'E']);
      await wait(80);
      expect(active()).toEqual([true, false]);
      expect(lateFixture.componentInstance.changes).toEqual([0, -1, 0]);
    }
  });

  it('should restart the timer when the page moves or replaces the shown item without a pause', async () => {
    for (const slides of [
      ['Z', 'A', 'B', 'C'],
      ['A', 'C']
    ]) {
      const { lateFixture, setSlides } = await renderRunning(1);
      const setTimer = vi.spyOn(
        lateFixture.debugElement.query(By.directive(CarouselComponent)).componentInstance as CarouselComponent,
        'setTimer'
      );
      await setSlides(slides);
      expect(setTimer).toHaveBeenCalledOnce();
    }
  });

  it('should publish no index when the page updates with the same items', async () => {
    const { lateFixture } = await renderRunning(1);
    const service = lateFixture.debugElement.query(By.directive(CarouselComponent)).injector.get(CarouselService);
    const setItems = vi.spyOn(service, 'setItems');
    const published: unknown[] = [];
    const subscription = service.carouselIndex$.pipe(skip(1)).subscribe((value) => published.push(value));
    onTestFinished(() => subscription.unsubscribe());
    lateFixture.componentInstance.status.set('Updated');
    await lateFixture.whenStable();
    expect(setItems).toHaveBeenCalled();
    expect(published).toEqual([]);
  });

  it('should keep the shown item when the page writes itemChange of a list change back into activeIndex', async () => {
    const { lateFixture, active, setSlides } = await renderRunning(1);
    lateFixture.componentInstance.echo.set(true);
    lateFixture.nativeElement.querySelector('.carousel-indicators button').click();
    await lateFixture.whenStable();
    await setSlides(['Z', 'A', 'B', 'C']);
    await lateFixture.whenStable();
    expect(lateFixture.componentInstance.start()).toBe(1);
    expect(active()).toEqual([false, true, false, false]);
    expect(lateFixture.componentInstance.changes).toEqual([0, 1]);
    expect(
      lateFixture.debugElement.query(By.directive(CarouselComponent)).injector.get(CarouselService).state.direction
    ).toBe('prev');
  });

  it('should stop on the new last item without wrap when the page shortens the list under a pause', async () => {
    const { lateFixture, active, setSlides } = await renderLate(0);
    lateFixture.componentInstance.wrap.set(false);
    await setSlides(['A', 'B', 'C', 'D']);
    const next: HTMLElement = lateFixture.nativeElement.querySelector('.carousel-control-next');
    next.focus();
    lateFixture.componentInstance.interval.set(200);
    await lateFixture.whenStable();
    next.click();
    await lateFixture.whenStable();
    await setSlides(['A', 'B']);
    await wait(300);
    expect(active()).toEqual([false, true]);
    expect(lateFixture.componentInstance.changes).toEqual([0, 1]);
  });

  it('should start on the activeIndex of CarouselConfig and stay there', async () => {
    const configFixture = TestBed.createComponent(CarouselConfigStartHostComponent);
    await configFixture.whenStable();
    await wait(20);
    const configItems: CarouselItemComponent[] = configFixture.debugElement
      .queryAll(By.directive(CarouselItemComponent))
      .map((item) => item.componentInstance);
    expect(configItems.map((item) => item.active())).toEqual([false, true]);
    expect(configFixture.componentInstance.changes).not.toContain(0);
  });

  it('should ignore an activeIndex that is current, out of range or not an integer', async () => {
    await render();
    for (const index of [3, 0, -1, Number.NaN, 1.5]) {
      await setActiveIndex(index);
    }
    expect(fixture.componentInstance.changes).toEqual([]);

    await setActiveIndex(1);
    expect(fixture.componentInstance.changes).toEqual([1]);
  });

  it('should name the default indicators by slide number', async () => {
    await render();
    const indicators: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.carousel-indicators button')
    );
    expect(indicators.map((indicator) => indicator.getAttribute('aria-label'))).toEqual([
      'Slide 1',
      'Slide 2',
      'Slide 3'
    ]);
  });

  it('should mark the carousel animating during the item transition and settle the classes after it', async () => {
    await render();
    const [first, second] = fixture.debugElement
      .queryAll(By.directive(CarouselItemComponent))
      .map((item) => item.nativeElement as HTMLElement);

    service.state = { direction: 'next', activeItemIndex: 1 };
    await fixture.whenStable();
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await fixture.whenStable();
    expect(second.classList.contains('carousel-item-next')).toBe(true);
    expect(second.classList.contains('carousel-item-start')).toBe(true);

    second.dispatchEvent(new Event('transitionstart'));
    expect(service.animating()).toBe(true);

    second.dispatchEvent(new Event('transitionend'));
    first.dispatchEvent(new Event('transitionend'));
    await fixture.whenStable();
    expect(service.animating()).toBe(false);
    expect(second.className).toBe('carousel-item active');
    expect(first.classList.contains('active')).toBe(false);
    expect(first.classList.contains('d-none')).toBe(true);
  });

  const itemTransition = (transition: string) => {
    const style = document.createElement('style');
    style.textContent = `c-carousel-item { transition: ${transition}; }`;
    document.head.append(style);
    onTestFinished(() => style.remove());
  };

  const nextFrame = async () => {
    await fixture.whenStable();
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await fixture.whenStable();
  };

  const renderSettled = async () => {
    await render();
    await nextFrame();
    const elements = fixture.debugElement
      .queryAll(By.directive(CarouselItemComponent))
      .map((item) => item.nativeElement as HTMLElement);
    elements[0].dispatchEvent(new Event('transitionend'));
    await wait(600);
    return elements;
  };

  it('should finish the item change at once when the items have no transition', async () => {
    itemTransition('none');
    const [first, second, third] = await renderSettled();
    expect(first.className).toBe('carousel-item active');

    service.state = { direction: 'next', activeItemIndex: 1 };
    await nextFrame();
    expect([first.className, second.className]).toEqual(['carousel-item d-none', 'carousel-item active']);

    service.state = { direction: 'next', activeItemIndex: 2 };
    await nextFrame();
    expect([first.className, second.className, third.className]).toEqual([
      'carousel-item d-none',
      'carousel-item d-none',
      'carousel-item active'
    ]);

    service.state = { direction: 'prev', activeItemIndex: 1 };
    await nextFrame();
    expect([first.className, second.className, third.className]).toEqual([
      'carousel-item d-none',
      'carousel-item active',
      'carousel-item d-none'
    ]);
  });

  it('should leave the transitions of the item content to the content', async () => {
    itemTransition('transform 0.6s ease-in-out');
    const [first, second] = await renderSettled();

    service.state = { direction: 'next', activeItemIndex: 1 };
    await nextFrame();
    const content = document.createElement('span');
    second.append(content);
    content.dispatchEvent(new Event('transitionstart', { bubbles: true }));
    expect(service.animating()).toBe(false);
    second.dispatchEvent(new Event('transitionrun'));
    second.dispatchEvent(new Event('transitionstart'));
    content.dispatchEvent(new Event('transitionend', { bubbles: true }));
    content.dispatchEvent(new Event('transitioncancel', { bubbles: true }));
    await fixture.whenStable();
    expect(service.animating()).toBe(true);
    expect(second.className).toBe('carousel-item carousel-item-next carousel-item-start');

    first.dispatchEvent(new Event('transitionend'));
    expect(service.animating()).toBe(true);
    second.dispatchEvent(new Event('transitionend'));
    await fixture.whenStable();
    expect(service.animating()).toBe(false);
    expect([first.className, second.className]).toEqual(['carousel-item d-none', 'carousel-item active']);

    first.dispatchEvent(new Event('transitionstart'));
    expect(service.animating()).toBe(false);
  });

  it('should finish the item change when the item transitions are cancelled', async () => {
    itemTransition('transform 0.6s ease-in-out');
    const [first, second, third] = await renderSettled();

    service.state = { direction: 'next', activeItemIndex: 1 };
    await nextFrame();
    first.dispatchEvent(new Event('transitionrun'));
    second.dispatchEvent(new Event('transitionrun'));
    second.dispatchEvent(new Event('transitionstart'));
    first.dispatchEvent(new Event('transitioncancel'));
    expect(service.animating()).toBe(true);
    second.dispatchEvent(new Event('transitioncancel'));
    await fixture.whenStable();
    expect(service.animating()).toBe(false);
    expect([first.className, second.className]).toEqual(['carousel-item d-none', 'carousel-item active']);

    service.state = { direction: 'next', activeItemIndex: 2 };
    await nextFrame();
    expect(third.className).toBe('carousel-item carousel-item-next carousel-item-start');
  });

  it('should wait for the transition that replaced a cancelled one', async () => {
    itemTransition('transform 0.6s ease-in-out');
    const [first, second] = await renderSettled();

    service.state = { direction: 'next', activeItemIndex: 1 };
    await nextFrame();
    first.dispatchEvent(new Event('transitionrun'));
    second.dispatchEvent(new Event('transitionrun'));
    second.dispatchEvent(new Event('transitionstart'));
    first.getAnimations = () => [{ animationName: 'spin' }] as unknown as Animation[];
    second.getAnimations = () => [{ transitionProperty: 'transform' }] as unknown as Animation[];
    first.dispatchEvent(new Event('transitioncancel'));
    second.dispatchEvent(new Event('transitioncancel'));
    await fixture.whenStable();
    expect(service.animating()).toBe(true);
    expect([first.className, second.className]).toEqual([
      'carousel-item d-none',
      'carousel-item carousel-item-next carousel-item-start'
    ]);

    second.dispatchEvent(new Event('transitionend'));
    await fixture.whenStable();
    expect(service.animating()).toBe(false);
    expect(second.className).toBe('carousel-item active');
  });

  it('should ignore the cancel of a transition from the previous change of the item', async () => {
    itemTransition('transform 0.6s ease-in-out');
    const [first] = await renderSettled();

    service.state = { direction: 'next', activeItemIndex: 1 };
    await nextFrame();
    first.dispatchEvent(new Event('transitionrun'));
    first.dispatchEvent(new Event('transitionend'));
    await fixture.whenStable();

    service.state = { direction: 'prev', activeItemIndex: 0 };
    await fixture.whenStable();
    const content = document.createElement('span');
    first.append(content);
    content.dispatchEvent(new Event('transitionrun', { bubbles: true }));
    first.getAnimations = () => [];
    first.dispatchEvent(new Event('transitioncancel'));
    await nextFrame();
    expect(first.className).toBe('carousel-item carousel-item-prev carousel-item-end');
  });

  it('should wait for transitionend when the items have a transition', async () => {
    itemTransition('transform 0.6s ease-in-out');
    const [first, second] = await renderSettled();
    expect(first.className).toBe('carousel-item active');

    service.state = { direction: 'next', activeItemIndex: 1 };
    await nextFrame();
    expect(second.className).toBe('carousel-item carousel-item-next carousel-item-start');
    expect(first.className).toBe('carousel-item active carousel-item-start');

    second.dispatchEvent(new Event('transitionend'));
    first.dispatchEvent(new Event('transitionend'));
    await fixture.whenStable();
    expect([first.className, second.className]).toEqual(['carousel-item d-none', 'carousel-item active']);
  });
});
