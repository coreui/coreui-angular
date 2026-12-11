import { Component, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

import { BreadcrumbRouterService } from './breadcrumb-router.service';
import { provideRouter } from '@angular/router';
import { BreadcrumbModule } from '../breadcrumb.module';
import { BreadcrumbRouterComponent } from './breadcrumb-router.component';
import { IBreadcrumbItem } from '../breadcrumb-item/breadcrumb-item';

describe('AppBreadcrumbService', () => {
  let service: BreadcrumbRouterService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])]
    });
    service = TestBed.inject(BreadcrumbRouterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

@Injectable()
class AppBreadcrumbRouterService {
  readonly breadcrumbs$ = of<IBreadcrumbItem[]>([{ label: 'App breadcrumb', url: '/app' }]);
}

@Component({
  template: '<c-breadcrumb-router />',
  imports: [BreadcrumbModule]
})
class ModuleBreadcrumbComponent {}

describe('BreadcrumbRouterService with BreadcrumbModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: BreadcrumbRouterService, useClass: AppBreadcrumbRouterService }]
    });
  });

  it('should render the app service in a component that imports BreadcrumbModule', async () => {
    const fixture = TestBed.createComponent(ModuleBreadcrumbComponent);
    await fixture.whenStable();
    const breadcrumbRouter = fixture.debugElement.query(By.directive(BreadcrumbRouterComponent));
    expect(fixture.nativeElement.textContent).toContain('App breadcrumb');
    expect(breadcrumbRouter.injector.get(BreadcrumbRouterService)).toBe(TestBed.inject(BreadcrumbRouterService));
  });
});
