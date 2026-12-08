import { TestBed } from '@angular/core/testing';

import { SidebarService } from './sidebar.service';

describe('SidebarService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SidebarService = TestBed.inject(SidebarService);
    expect(service).toBeTruthy();
  });

  it('should deliver an action sent while the last one is replayed to a new subscriber', () => {
    const service = TestBed.inject(SidebarService);
    const ids: (string | undefined)[] = [];
    service.toggle({ id: 'a' });

    service.sidebarState$.subscribe((action) => {
      ids.push(action.id);
      if (action.id === 'a') {
        service.toggle({ id: 'b' });
      }
    });

    expect(ids).toEqual(['a', 'b']);
  });
});
