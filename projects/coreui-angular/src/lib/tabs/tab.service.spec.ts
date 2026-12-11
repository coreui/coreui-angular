import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { TabService } from './tab.service';
import { TabsModule } from './tabs.module';
import { TabContentComponent } from './tab-content/tab-content.component';

describe('TabService', () => {
  let service: TabService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TabService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

@Component({
  template: `
    <a [cTabContent]="tabContent" [tabPaneIdx]="0" href>A</a>
    <a [cTabContent]="tabContent" [tabPaneIdx]="1" href>B</a>
    <c-tab-content #tabContent="cTabContent">
      <c-tab-pane>Pane A</c-tab-pane>
      <c-tab-pane>Pane B</c-tab-pane>
    </c-tab-content>
  `,
  imports: [TabsModule]
})
class ModuleTabsComponent {}

describe('TabService with TabsModule', () => {
  let fixture: ComponentFixture<ModuleTabsComponent>;
  let tabs: HTMLElement[];

  const settle = async () => {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(ModuleTabsComponent);
    await settle();
    tabs = Array.from(fixture.nativeElement.querySelectorAll('a'));
  });

  it('should tell an app subscriber about a tab clicked in a component that imports TabsModule', async () => {
    const tabContent = fixture.debugElement.query(By.directive(TabContentComponent));
    const activeIdx: number[] = [];
    const subscription = TestBed.inject(TabService).activeTabPaneIdx$.subscribe((state) => {
      if (state.tabContent === tabContent.componentInstance) {
        activeIdx.push(state.activeIdx);
      }
    });

    tabs[1].click();
    await settle();
    subscription.unsubscribe();

    expect(activeIdx).toContain(1);
    expect(tabContent.injector.get(TabService)).toBe(TestBed.inject(TabService));
  });
});
