import { Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DropdownService } from './dropdown.service';
import { DropdownModule } from './dropdown.module';
import { DropdownComponent } from './dropdown/dropdown.component';
import { DropdownItemDirective } from './dropdown-item/dropdown-item.directive';

describe('DropdownService', () => {
  let service: DropdownService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DropdownService]
    });
    service = TestBed.inject(DropdownService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

@Component({
  template: `
    <c-dropdown>
      <button cDropdownToggle>Toggle</button>
      <ul cDropdownMenu>
        <li><button cDropdownItem>Item</button></li>
      </ul>
    </c-dropdown>
  `,
  imports: [DropdownModule]
})
class ModuleDropdownComponent {
  readonly dropdownService = inject(DropdownService);
}

describe('DropdownService with DropdownModule', () => {
  let fixture: ComponentFixture<ModuleDropdownComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ModuleDropdownComponent);
    await fixture.whenStable();
  });

  it('should give a component that imports DropdownModule the root service', () => {
    expect(fixture.componentInstance.dropdownService).toBe(TestBed.inject(DropdownService));
  });

  it('should give the parts of c-dropdown the service of their dropdown', () => {
    const dropdown: DropdownComponent = fixture.debugElement.query(By.directive(DropdownComponent)).componentInstance;
    const item = fixture.debugElement.query(By.directive(DropdownItemDirective));
    expect(item.injector.get(DropdownService)).toBe(dropdown.dropdownService);
    expect(dropdown.dropdownService).not.toBe(TestBed.inject(DropdownService));
  });
});
