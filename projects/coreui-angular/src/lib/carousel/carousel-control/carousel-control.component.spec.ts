/// <reference types="vitest/globals" />
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarouselControlComponent } from './carousel-control.component';
import { CarouselService, ICarouselIndex } from '../carousel.service';
import { Component, ComponentRef, DebugElement } from '@angular/core';
import { provideRouter, RouterLink } from '@angular/router';
import { take } from 'rxjs/operators';
import { replay } from '../../../testing/replayed-event';

const press = (target: Element, type: 'keydown' | 'keyup', key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent(type, { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
};

@Component({
  imports: [CarouselControlComponent, RouterLink],
  template: `
    <c-carousel-control id="linked" [routerLink] />
    <c-carousel-control id="opted-out" tabindex="-1" />
    <c-carousel-control id="bound" [attr.tabindex]="-1" />
    <c-carousel-control id="with-content"><span id="content" tabindex="0">Next</span></c-carousel-control>
  `
})
class TestHostComponent {}

describe('CarouselControlComponent', () => {
  let component: CarouselControlComponent;
  let componentRef: ComponentRef<CarouselControlComponent>;
  let fixture: ComponentFixture<CarouselControlComponent>;
  let service: CarouselService;
  let debugElement: DebugElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarouselControlComponent],
      providers: [CarouselService]
    }).compileComponents();

    fixture = TestBed.createComponent(CarouselControlComponent);
    await fixture.whenStable();

    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
    service = TestBed.inject(CarouselService);
    debugElement = fixture.debugElement;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have css class="carousel-control-next"', () => {
    expect(fixture.nativeElement.classList.contains('carousel-control-next')).toBe(true);
  });

  it('should have role="button"', () => {
    expect(fixture.nativeElement.getAttribute('role')).toBe('button');
  });

  it('should have caption="Next"', () => {
    expect(component.caption()).toBe('Next');
  });

  it('should have caption to be undefined', () => {
    componentRef.setInput('caption', 'Test');
    expect(component.caption()).toBe('Test');
  });

  it('should have direction="next"', () => {
    expect(component.direction()).toBe('next');
  });

  it('should have carouselControlIconClass="carousel-control-next-icon"', () => {
    expect(component.carouselControlIconClass()).toBe('carousel-control-next-icon');
  });

  it('should play on click', async () => {
    componentRef.setInput('direction', 'prev');
    component.onClick(new MouseEvent('click'));
    await fixture.whenStable();
    expect(component.caption()).toBe('Previous');
  });

  it('should play on arrow keyup', async () => {
    const emitted: ICarouselIndex[] = [];
    service.carouselIndex$.pipe(take(2)).subscribe((index) => emitted.push(index));

    debugElement.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowLeft' }));
    await fixture.whenStable();
    debugElement.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight' }));
    await fixture.whenStable();
    expect(emitted).toEqual([{}, { active: 0 }]);
  });
});

describe('CarouselControlComponent keyboard', () => {
  let fixture: ComponentFixture<CarouselControlComponent>;
  let service: CarouselService;
  let host: HTMLElement;

  const active = () => service.state.activeItemIndex;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarouselControlComponent],
      providers: [CarouselService]
    }).compileComponents();

    fixture = TestBed.createComponent(CarouselControlComponent);
    service = TestBed.inject(CarouselService);
    service.setItems([{}, {}, {}]);
    service.state = { activeItemIndex: 0 };
    await fixture.whenStable();
    host = fixture.nativeElement;
  });

  it('should be in the tab order', () => {
    expect(host.getAttribute('tabindex')).toBe('0');
  });

  it('should play on every Enter keydown, held keys included', () => {
    expect(press(host, 'keydown', 'Enter').defaultPrevented).toBe(true);
    expect(active()).toBe(1);
    expect(press(host, 'keydown', 'Enter', { repeat: true }).defaultPrevented).toBe(true);
    expect(active()).toBe(2);
    press(host, 'keyup', 'Enter');
    expect(active()).toBe(2);
  });

  it('should play on Space keyup and keep the page from scrolling on keydown', () => {
    expect(press(host, 'keydown', ' ').defaultPrevented).toBe(true);
    expect(press(host, 'keydown', ' ', { repeat: true }).defaultPrevented).toBe(true);
    expect(active()).toBe(0);
    press(host, 'keyup', ' ');
    expect(active()).toBe(1);
  });

  it('should play on Space keyup only after its own Space keydown, until focus leaves', () => {
    press(host, 'keyup', ' ');
    expect(active()).toBe(0);
    host.focus();
    press(host, 'keydown', ' ');
    host.blur();
    press(host, 'keyup', ' ');
    expect(active()).toBe(0);
  });

  it('should not play from the keyboard while the items animate, like on click', () => {
    service.animating.set(true);
    press(host, 'keydown', 'Enter');
    press(host, 'keydown', ' ');
    press(host, 'keyup', ' ');
    host.click();
    expect(active()).toBe(0);
  });

  it('should ignore Enter and Space replayed after hydration', () => {
    replay(host, new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    replay(host, new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    replay(host, new KeyboardEvent('keyup', { key: ' ', bubbles: true, cancelable: true }));
    expect(active()).toBe(0);
  });
});

describe('CarouselControlComponent in a page', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let service: CarouselService;

  const control = (id: string): HTMLElement => fixture.nativeElement.querySelector(`#${id}`);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [CarouselService, provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    service = TestBed.inject(CarouselService);
    service.setItems([{}, {}, {}]);
    service.state = { activeItemIndex: 0 };
    await fixture.whenStable();
  });

  it('should stay in the tab order next to an empty routerLink', () => {
    expect(control('linked').getAttribute('tabindex')).toBe('0');
  });

  it('should keep the tabindex of the page', () => {
    expect(control('opted-out').getAttribute('tabindex')).toBe('-1');
    expect(control('bound').getAttribute('tabindex')).toBe('-1');
  });

  it('should leave Enter and Space of its content to the content', () => {
    const content = control('content');
    const events = [
      press(content, 'keydown', 'Enter'),
      press(content, 'keyup', 'Enter'),
      press(content, 'keydown', ' '),
      press(content, 'keyup', ' ')
    ];
    expect(events.map((event) => event.defaultPrevented)).toEqual([false, false, false, false]);
    expect(service.state.activeItemIndex).toBe(0);
  });
});
