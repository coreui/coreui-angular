import { Component, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { CarouselConfig } from './carousel.config';
import { CarouselModule } from './carousel.module';
import { CarouselComponent } from './carousel/carousel.component';

describe('CarouselConfig', () => {
  it('should create an instance', () => {
    expect(new CarouselConfig()).toBeTruthy();
  });
});

@Injectable()
class AppCarouselConfig extends CarouselConfig {
  override animate = false;
  override direction: 'next' | 'prev' = 'prev';
}

@Injectable()
class ComponentCarouselConfig extends CarouselConfig {
  override animate = false;
}

const carouselTemplate = `
  <c-carousel>
    <c-carousel-inner>
      <c-carousel-item>A</c-carousel-item>
    </c-carousel-inner>
  </c-carousel>
`;

@Component({
  template: carouselTemplate,
  imports: [CarouselModule]
})
class ModuleCarouselComponent {}

@Component({
  selector: 'c-component-config-carousel',
  template: carouselTemplate,
  imports: [CarouselModule],
  providers: [{ provide: CarouselConfig, useClass: ComponentCarouselConfig }]
})
class ComponentConfigCarouselComponent {}

describe('CarouselConfig with CarouselModule', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
        takeRecords = vi.fn(() => []);
      }
    );
    TestBed.configureTestingModule({
      providers: [{ provide: CarouselConfig, useClass: AppCarouselConfig }]
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should apply the app config in a component that imports CarouselModule', async () => {
    const fixture = TestBed.createComponent(ModuleCarouselComponent);
    await fixture.whenStable();
    const carousel = fixture.debugElement.query(By.directive(CarouselComponent));
    expect(carousel.componentInstance.direction()).toBe('prev');
    expect(carousel.componentInstance.animate()).toBe(false);
    expect(carousel.injector.get(CarouselConfig)).toBe(TestBed.inject(CarouselConfig));
  });

  it('should prefer the config the component provides over the app config', async () => {
    const fixture = TestBed.createComponent(ComponentConfigCarouselComponent);
    await fixture.whenStable();
    const carousel: CarouselComponent = fixture.debugElement.query(By.directive(CarouselComponent)).componentInstance;
    expect(carousel.direction()).toBe('next');
    expect(carousel.animate()).toBe(false);
  });
});
