import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expect } from 'vitest';

import { CarouselIndicatorsComponent } from './carousel-indicators.component';
import { CarouselService } from '../carousel.service';
import { TemplateIdDirective } from '../../shared';

@Component({
  imports: [CarouselIndicatorsComponent, TemplateIdDirective],
  template: `
    <c-carousel-indicators>
      <ng-template cTemplateId="carouselIndicatorsTemplate" let-items>
        @for (item of items; track $index) {
          <button type="button" [attr.aria-label]="'Pokaż ' + ($index + 1)"></button>
        }
      </ng-template>
    </c-carousel-indicators>
  `
})
class TestHostComponent {}

describe('CarouselIndicatorsComponent', () => {
  let component: CarouselIndicatorsComponent;
  let fixture: ComponentFixture<CarouselIndicatorsComponent>;
  let service: CarouselService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarouselIndicatorsComponent],
      providers: [CarouselService]
    }).compileComponents();

    fixture = TestBed.createComponent(CarouselIndicatorsComponent);
    await fixture.whenStable();

    service = TestBed.inject(CarouselService);
    component = fixture.componentInstance;
    service.setItems([
      { index: 0, interval: () => 5000 } as any,
      { index: 1, interval: () => 5000 } as any,
      { index: 2, interval: () => 5000 } as any,
      { index: 3, interval: () => 5000 } as any
    ]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set active index', () => {
    service.setIndex({ active: 1 });
    expect(component.active()).toBe(1);
  });

  it('should call onClick', () => {
    component.onClick(2);
    expect(component.active()).toBe(2);
  });
});

describe('CarouselIndicatorsComponent with a page template', () => {
  it('should render the page indicators instead of the named defaults', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [CarouselService]
    }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();
    const service = TestBed.inject(CarouselService);
    service.setItems([{ index: 0 } as any, { index: 1 } as any, { index: 2 } as any]);
    service.setIndex({ active: 1 });
    await fixture.whenStable();

    const labels = () =>
      Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button')).map((button) =>
        button.getAttribute('aria-label')
      );
    expect(labels()).toEqual(['Pokaż 1', 'Pokaż 2', 'Pokaż 3']);

    service.setItems([{} as any, {} as any, {} as any, {} as any]);
    await fixture.whenStable();
    expect(labels()).toEqual(['Pokaż 1', 'Pokaż 2', 'Pokaż 3', 'Pokaż 4']);
  });
});
