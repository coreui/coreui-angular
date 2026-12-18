import { Component, DebugElement, ElementRef, inject, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { IconDirective } from './icon.directive';
import { IconSetService } from '../icon-set';
import { cilList } from '@coreui/icons';

@Component({
  template: '<svg cIcon name="cilList" size="lg" class="test" title="Test"></svg>',
  imports: [IconDirective],
  providers: [IconSetService]
})
class TestComponent {
  readonly iconSet = inject(IconSetService);

  constructor() {
    this.iconSet.icons = { cilList };
  }

  // @ViewChild(IconDirective, { read: IconDirective }) public iconRef!: IconDirective;
  readonly iconRef = viewChild(IconDirective);
}

class MockElementRef extends ElementRef {}

describe('IconDirective', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let svgEl: DebugElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [IconSetService, { provide: ElementRef, useClass: MockElementRef }],
      imports: [IconDirective, TestComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
    svgEl = fixture.debugElement.query(By.css('svg'));
  });
  it('should create an instance', () => {
    expect(component.iconRef()).toBeInstanceOf(IconDirective);
  });

  it('service should exist', () => {
    expect(component.iconSet).toBeTruthy();
  });

  it('icon component should render', async () => {
    await fixture.whenStable();
    expect(component.iconRef()).toBeDefined();
    expect(component.iconRef()?.code()).toBe(component.iconSet.icons['cilList']);
  });

  it('icon classes should be applied', () => {
    expect(svgEl.nativeElement).toBeTruthy();
    expect(svgEl.nativeElement.classList.contains('icon')).toBe(true);
    expect(svgEl.nativeElement.classList.contains('icon-lg')).toBe(true);
    expect(svgEl.nativeElement.classList.contains('test')).toBe(true);
  });

  it('icon attributes should be applied', () => {
    expect(svgEl.nativeElement.hasAttribute('aria-hidden')).toBe(false);
    expect(svgEl.nativeElement.getAttribute('aria-label')).toBe('Test');
    expect(svgEl.nativeElement.getAttribute('pointer-events')).toBe('none');
    expect(svgEl.nativeElement.getAttribute('role')).toBe('img');
    expect(svgEl.nativeElement.getAttribute('title')).toBe('Test');
    expect(svgEl.nativeElement.getAttribute('viewBox')).toBeDefined();
    expect(svgEl.nativeElement.getAttribute('xmlns')).toBe('http://www.w3.org/2000/svg');
  });
});

@Component({
  template: '<svg cIcon name="cilList" [title]="title"></svg>',
  imports: [IconDirective],
  providers: [IconSetService]
})
class TitleXssTestComponent {
  iconSet = inject(IconSetService);
  title = '</title><img src=x onerror="window.__xss=1">';

  constructor() {
    this.iconSet.icons = { cilList };
  }
}

describe('IconDirective title XSS', () => {
  let fixture: ComponentFixture<TitleXssTestComponent>;
  let svgEl: DebugElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [IconSetService],
      imports: [IconDirective, TitleXssTestComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TitleXssTestComponent);
    await fixture.whenStable();
    svgEl = fixture.debugElement.query(By.css('svg'));
  });

  it('escapes the title and does not inject markup', () => {
    expect(svgEl.nativeElement.querySelector('img')).toBeNull();
    const title = svgEl.nativeElement.querySelector('title');
    expect(title).toBeTruthy();
    expect(title.textContent).toBe('</title><img src=x onerror="window.__xss=1">');
  });
});

@Component({
  template: '',
  imports: [IconDirective],
  providers: [IconSetService]
})
class AccessibleNameTestComponent {
  readonly iconSet = inject(IconSetService);
  readonly title = signal<string | undefined>(undefined);

  constructor() {
    this.iconSet.icons = { cilList };
  }
}

describe('IconDirective accessible name', () => {
  const render = async (template: string) => {
    TestBed.configureTestingModule({ imports: [AccessibleNameTestComponent] });
    TestBed.overrideComponent(AccessibleNameTestComponent, { set: { template } });
    const fixture = TestBed.createComponent(AccessibleNameTestComponent);
    await fixture.whenStable();
    return { fixture, svg: fixture.nativeElement.querySelector('svg') as SVGElement };
  };

  it('hides the svg from assistive technologies without a name', async () => {
    const { svg } = await render('<svg cIcon name="cilList"></svg>');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.hasAttribute('aria-label')).toBe(false);
  });

  it('exposes the svg named by its title', async () => {
    const { svg } = await render('<svg cIcon name="cilList" title="Flag"></svg>');
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Flag');
    expect(svg.querySelector('title')?.textContent).toBe('Flag');
  });

  it.each(['aria-label', 'aria-labelledby'])('exposes the svg named by %s', async (attribute) => {
    const { svg } = await render(`<svg cIcon name="cilList" ${attribute}="Flag"></svg>`);
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
    expect(svg.getAttribute(attribute)).toBe('Flag');
  });

  it('keeps aria-label of the svg over the title', async () => {
    const { svg } = await render('<svg cIcon name="cilList" title="Flag" aria-label="Banner"></svg>');
    expect(svg.getAttribute('aria-label')).toBe('Banner');
    expect(svg.querySelector('title')?.textContent).toBe('Flag');
  });

  it('keeps aria-hidden of the svg', async () => {
    const { svg } = await render('<svg cIcon name="cilList" aria-hidden="false"></svg>');
    expect(svg.getAttribute('aria-hidden')).toBe('false');
  });

  it('keeps aria-hidden of the svg named by its title', async () => {
    const { svg } = await render('<svg cIcon name="cilList" title="Flag" aria-hidden="true"></svg>');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps a bound aria-hidden of the svg named by its title', async () => {
    const { svg } = await render(`<svg cIcon name="cilList" title="Flag" [attr.aria-hidden]="'true'"></svg>`);
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps a bound aria-label of the svg', async () => {
    const { svg } = await render(`<svg cIcon name="cilList" aria-hidden="false" [attr.aria-label]="'Banner'"></svg>`);
    expect(svg.getAttribute('aria-hidden')).toBe('false');
    expect(svg.getAttribute('aria-label')).toBe('Banner');
  });

  it.each(['aria-label', 'aria-labelledby'])('exposes the svg named by a bound %s', async (attribute) => {
    const { svg } = await render(`<svg cIcon name="cilList" [attr.${attribute}]="'Flag'"></svg>`);
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
    expect(svg.getAttribute(attribute)).toBe('Flag');
  });

  it('keeps a bound aria-label of the svg when the title changes', async () => {
    const { fixture, svg } = await render(`<svg cIcon name="cilList" [title]="title()" [attr.aria-label]="'Banner'"></svg>`);
    expect(svg.getAttribute('aria-label')).toBe('Banner');
    fixture.componentInstance.title.set('Flag');
    await fixture.whenStable();
    expect(svg.getAttribute('aria-label')).toBe('Banner');
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
  });

  it('updates aria-hidden and aria-label when the title changes', async () => {
    const { fixture, svg } = await render('<svg cIcon name="cilList" [title]="title()"></svg>');
    fixture.componentInstance.title.set('Flag');
    await fixture.whenStable();
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
    expect(svg.getAttribute('aria-label')).toBe('Flag');
    fixture.componentInstance.title.set(undefined);
    await fixture.whenStable();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.hasAttribute('aria-label')).toBe(false);
    expect(svg.querySelector('title')).toBeNull();
  });
});
