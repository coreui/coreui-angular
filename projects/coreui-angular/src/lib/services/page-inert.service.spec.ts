import { createOverlayRef } from '@angular/cdk/overlay';
import { DOCUMENT, Injector, PLATFORM_ID, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AnnouncerService } from './announcer.service';
import { PageInertService } from './page-inert.service';

const STACK = `
  <main id="page"><button id="trigger">Open</button></main>
  <div id="drawer"><a id="drawer-link" href="#">Link</a></div>
  <div id="modal"><button id="modal-close">Close</button></div>
`;

let document: Document;
let existing: Element[];
let owners: object[];

const render = (markup: string) => document.body.insertAdjacentHTML('beforeend', markup);

const byId = (id: string) => {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`#${id} is not in the document`);
  }
  return element;
};

const owner = () => {
  const created = {};
  owners.push(created);
  return created;
};

const covered = (element: Element) => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if ((node as HTMLElement).inert === true) {
      return true;
    }
  }
  return false;
};

const coveredIds = (...ids: string[]) => ids.filter((id) => covered(byId(id)));

const inertIds = () =>
  [...document.body.querySelectorAll('*')]
    .filter((element) => (element as HTMLElement).inert === true)
    .map((element) => element.id);

const inertWrites = (element: HTMLElement) => {
  let inert = element.inert;
  const writes: boolean[] = [];
  Object.defineProperty(element, 'inert', {
    configurable: true,
    get: () => inert,
    set: (value: boolean) => {
      writes.push(value);
      inert = value;
    }
  });
  return writes;
};

const setUp = (providers: Provider[] = []) => {
  TestBed.configureTestingModule({ providers });
  document = TestBed.inject(DOCUMENT);
  existing = [...document.body.children];
  owners = [];
  return TestBed.inject(PageInertService);
};

const tearDown = (service: PageInertService) => {
  for (const created of owners) {
    service.close(created);
    service.unlayer(created);
  }
  for (const child of [...document.body.children]) {
    if (!existing.includes(child)) {
      child.remove();
    }
  }
};

describe('PageInertService', () => {
  let service: PageInertService;

  beforeEach(() => {
    service = setUp();
  });

  afterEach(() => tearDown(service));

  describe('top overlay', () => {
    it.each([
      ['modal', 'drawer'],
      ['drawer', 'modal']
    ])('keeps the overlay of the highest rank live when the %s opens first', (...order) => {
      render(`
        <main id="page"><button id="trigger">Open</button></main>
        <div id="modal"><button id="modal-close">Close</button></div>
        <div id="drawer"><a id="drawer-link" href="#">Link</a></div>
      `);
      const ranks: Record<string, number> = { drawer: 1, modal: 3 };
      for (const id of order) {
        service.open(owner(), byId(id), ranks[id]);
      }
      expect(coveredIds('trigger', 'drawer-link', 'modal-close')).toEqual(['trigger', 'drawer-link']);
    });

    it.each([
      ['first', 'second'],
      ['second', 'first']
    ])('keeps the later overlay in the document live on a rank tie when the %s opens first', (...order) => {
      render(`
        <main id="page"><button id="trigger">Open</button></main>
        <div id="first"><button id="first-close">Close</button></div>
        <div id="second"><button id="second-close">Close</button></div>
      `);
      for (const id of order) {
        service.open(owner(), byId(id), 3);
      }
      expect(coveredIds('trigger', 'first-close', 'second-close')).toEqual(['trigger', 'first-close']);
    });

    it('gives the page to the next overlay when the top one closes', () => {
      render(STACK);
      const modal = owner();
      service.open(owner(), byId('drawer'), 1);
      service.open(modal, byId('modal'), 3);
      service.close(modal);
      expect(coveredIds('trigger', 'drawer-link', 'modal-close')).toEqual(['trigger', 'modal-close']);
    });

    it('skips an open overlay whose host left the document', () => {
      render(STACK);
      service.open(owner(), byId('modal'), 3);
      byId('modal').remove();
      service.open(owner(), byId('drawer'), 1);
      expect(coveredIds('trigger', 'drawer-link')).toEqual(['trigger']);
    });

    it('skips an open overlay with a hidden ancestor', () => {
      render(`
        <main id="page"><button id="trigger">Open</button></main>
        <div style="display: none"><section><div id="drawer"><a id="drawer-link" href="#">Link</a></div></section></div>
        <div id="modal"><button id="modal-close">Close</button></div>
      `);

      service.open(owner(), byId('drawer'), 1);
      expect(coveredIds('trigger', 'drawer-link', 'modal-close')).toEqual([]);

      service.open(owner(), byId('modal'), 3);
      expect(coveredIds('trigger', 'drawer-link', 'modal-close')).toEqual(['trigger', 'drawer-link']);
    });

    it('counts an open overlay whose own host is still hidden', () => {
      render(STACK);
      byId('drawer').style.display = 'none';

      service.open(owner(), byId('drawer'), 1);
      expect(coveredIds('trigger', 'drawer-link', 'modal-close')).toEqual(['trigger', 'modal-close']);
    });
  });

  describe('inert it did not set', () => {
    it('never writes inert it did not set and restores the page as it was', () => {
      render(`
        <div id="app">
          <main id="page"><p id="text">Text</p></main>
          <aside id="own"></aside>
          <aside id="attribute" inert></aside>
          <div id="closed"><button id="closed-close">Close</button></div>
          <div id="modal"><button id="modal-close">Close</button></div>
        </div>
      `);
      byId('own').inert = true;
      byId('closed').inert = true;
      service.bindsInert(byId('closed'));
      const before = inertIds();
      const writes = ['own', 'attribute', 'closed'].map((id) => inertWrites(byId(id)));
      const modal = owner();

      service.open(modal, byId('modal'), 3);
      expect(coveredIds('text', 'modal-close')).toEqual(['text']);
      expect(byId('closed').hasAttribute('aria-hidden')).toBe(false);

      service.close(modal);
      expect(inertIds()).toEqual(before);
      expect(writes).toEqual([[], [], []]);
    });
  });

  describe('kept layers', () => {
    it('keeps the trap anchors next to the top overlay live and covers the other ones', () => {
      render(`
        <div id="modal"><button id="modal-close">Close</button></div>
        <main id="page"><div class="cdk-focus-trap-anchor" id="page-anchor"></div><button>Open</button></main>
        <div class="cdk-focus-trap-anchor" id="far"></div>
        <div class="cdk-focus-trap-anchor" id="drawer-start"></div>
        <div id="drawer"><a id="drawer-link" href="#">Link</a></div>
        <div class="cdk-focus-trap-anchor" id="drawer-end"></div>
      `);
      const anchors = ['page-anchor', 'far', 'drawer-start', 'drawer-end'];

      service.open(owner(), byId('drawer'), 1);
      expect(coveredIds(...anchors)).toEqual(['page-anchor', 'far']);

      service.open(owner(), byId('modal'), 3);
      expect(coveredIds(...anchors)).toEqual(anchors);
    });

    it('covers the trap anchor of another element next to the top overlay', () => {
      render(`
        <main id="page"><button id="trigger">Open</button></main>
        <div class="cdk-focus-trap-anchor" id="drawer-start"></div>
        <div id="drawer"><a id="drawer-link" href="#">Link</a></div>
        <div class="cdk-focus-trap-anchor" id="drawer-end"></div>
        <div id="modal"><button id="modal-close">Close</button></div>
      `);

      service.open(owner(), byId('drawer'), 1);
      service.open(owner(), byId('modal'), 3);
      expect(coveredIds('drawer-start', 'drawer-end', 'modal-close')).toEqual(['drawer-start', 'drawer-end']);
    });

    it('keeps backdrops at the body level live', () => {
      render(`
        <main id="page"><div class="modal-backdrop" id="page-backdrop"></div><button id="trigger">Open</button></main>
        <div id="modal"><button id="modal-close">Close</button></div>
        <div class="modal-backdrop fade show" id="modal-backdrop"></div>
        <div class="offcanvas-backdrop fade show" id="offcanvas-backdrop"></div>
        <div class="sidebar-backdrop fade show" id="sidebar-backdrop"></div>
      `);
      service.open(owner(), byId('modal'), 3);
      expect(
        coveredIds('page-backdrop', 'trigger', 'modal-backdrop', 'offcanvas-backdrop', 'sidebar-backdrop')
      ).toEqual(['page-backdrop', 'trigger']);
    });

    it('keeps live regions at the body level live', () => {
      render(`
        <main id="page"><div aria-live="polite" id="page-status"></div><button id="trigger">Open</button></main>
        <div id="modal"><button id="modal-close">Close</button></div>
        <div aria-live="assertive" id="live"></div>
        <div data-coreui-live-announcer id="announcer"></div>
      `);
      service.open(owner(), byId('modal'), 3);
      expect(coveredIds('page-status', 'trigger', 'live', 'announcer')).toEqual(['page-status', 'trigger']);
    });

    it('keeps top layer elements, toasters, tooltips and popovers live, but not a static toaster', () => {
      render(`
        <main id="page">
          <button id="trigger">Open</button>
          <div popover id="menu"></div>
          <c-toaster class="toaster toast-container position-absolute top-0 end-0" id="toaster"></c-toaster>
          <c-toaster class="toaster toast-container position-static" id="static-toaster"></c-toaster>
        </main>
        <div id="modal"><button id="modal-close">Close</button></div>
        <c-tooltip class="tooltip fade bs-tooltip-auto" id="tooltip"></c-tooltip>
        <c-popover class="popover fade bs-popover-auto" id="popover"></c-popover>
      `);
      service.open(owner(), byId('modal'), 3);
      expect(coveredIds('trigger', 'menu', 'toaster', 'static-toaster', 'tooltip', 'popover')).toEqual([
        'trigger',
        'static-toaster'
      ]);
    });

    it('leaves the announcer region and a popover live while the page is inert', () => {
      onTestFinished(TestBed.inject(AnnouncerService).announce('Saved'));
      render(`
        <main id="page"><button id="trigger">Open</button><div popover id="menu"></div></main>
        <div id="modal"><button id="modal-close">Close</button></div>
      `);
      service.open(owner(), byId('modal'), 3);

      const announcer = document.body.querySelector(':scope > [data-coreui-live-announcer]');
      expect(announcer).not.toBeNull();
      expect(covered(announcer as Element)).toBe(false);
      expect(coveredIds('trigger', 'menu', 'modal-close')).toEqual(['trigger']);
    });
  });

  describe('CDK overlay container', () => {
    it('keeps an overlay live that opens over the top overlay in a container from before', () => {
      render(STACK);
      const injector = TestBed.inject(Injector);
      createOverlayRef(injector).dispose();
      expect(document.querySelector('.cdk-overlay-container')).not.toBeNull();

      service.open(owner(), byId('modal'), 3);
      const overlay = createOverlayRef(injector);
      onTestFinished(() => overlay.dispose());

      expect(covered(overlay.hostElement)).toBe(false);
      expect(covered(byId('trigger'))).toBe(true);
    });

    it('covers an open overlay outside the top layer, not its container, and gives it back', () => {
      render(`${STACK}<div class="cdk-overlay-container" id="container"><div id="under"></div></div>`);
      const modal = owner();

      service.open(modal, byId('modal'), 3);
      expect(coveredIds('container', 'under')).toEqual(['under']);

      service.close(modal);
      expect(covered(byId('under'))).toBe(false);
    });
  });

  describe('updates', () => {
    it('updates the page before open and close return', () => {
      render(STACK);
      const modal = owner();
      service.open(modal, byId('modal'), 3);
      expect(covered(byId('trigger'))).toBe(true);
      service.close(modal);
      expect(covered(byId('trigger'))).toBe(false);
    });

    it('recomputes the page when an overlay under the top one closes', () => {
      render(`
        <div id="app">
          <main id="page"><button id="trigger">Open</button></main>
          <div id="modal"><button id="modal-close">Close</button></div>
        </div>
        <div id="drawer"><a id="drawer-link" href="#">Link</a></div>
      `);
      const drawer = owner();
      service.open(drawer, byId('drawer'), 1);
      service.open(owner(), byId('modal'), 3);
      byId('app').insertAdjacentHTML('beforeend', '<p id="late">Late</p>');

      service.close(drawer);
      expect(coveredIds('late', 'trigger', 'drawer-link', 'modal-close')).toEqual(['late', 'trigger', 'drawer-link']);
    });

    it('does not write inert again on elements that stay inert', () => {
      render(`${STACK}<aside id="aside"></aside>`);
      const drawer = owner();
      const modal = owner();
      service.open(drawer, byId('drawer'), 1);
      const writes = ['page', 'aside'].map((id) => inertWrites(byId(id)));

      service.open(modal, byId('modal'), 3);
      expect(writes).toEqual([[], []]);
      service.close(modal);
      expect(writes).toEqual([[], []]);
      service.close(drawer);
      expect(writes).toEqual([[false], [false]]);
    });
  });

  describe('covered registered hosts', () => {
    it('hides a covered registered host with aria-hidden and shows it again on top', () => {
      render(STACK);
      service.bindsInert(byId('drawer'));
      const writes = inertWrites(byId('drawer'));
      const modal = owner();

      service.open(owner(), byId('drawer'), 1);
      expect(byId('drawer').hasAttribute('aria-hidden')).toBe(false);

      service.open(modal, byId('modal'), 3);
      expect(byId('drawer').getAttribute('aria-hidden')).toBe('true');
      expect(coveredIds('drawer-link', 'modal-close')).toEqual(['drawer-link']);

      service.close(modal);
      expect(byId('drawer').hasAttribute('aria-hidden')).toBe(false);
      expect(coveredIds('drawer-link')).toEqual([]);
      expect(writes).toEqual([]);
    });

    it('hides a registered host that opens under the top overlay while its own inert is still on', () => {
      render(STACK);
      const drawer = byId('drawer');
      service.bindsInert(drawer);
      drawer.inert = true;

      service.open(owner(), byId('modal'), 3);
      service.open(owner(), drawer, 1);
      drawer.inert = false;
      expect(drawer.getAttribute('aria-hidden')).toBe('true');
      expect(coveredIds('drawer-link', 'modal-close')).toEqual(['drawer-link']);
    });

    it('removes aria-hidden from a covered registered host on close', () => {
      render(`${STACK}<div id="panel"><button id="panel-close">Close</button></div>`);
      service.bindsInert(byId('panel'));
      const modal = owner();

      service.open(modal, byId('modal'), 3);
      expect(byId('panel').getAttribute('aria-hidden')).toBe('true');

      service.close(modal);
      expect(byId('panel').hasAttribute('aria-hidden')).toBe(false);
    });

    it('leaves a registered host that holds the top overlay without aria-hidden', () => {
      render(`
        <main id="page"><button id="trigger">Open</button></main>
        <div id="panel"><p id="panel-text">Text</p><div id="modal"><button id="modal-close">Close</button></div></div>
      `);
      service.bindsInert(byId('panel'));
      service.open(owner(), byId('modal'), 3);
      expect(byId('panel').hasAttribute('aria-hidden')).toBe(false);
      expect(coveredIds('trigger', 'panel-text', 'modal-close')).toEqual(['trigger', 'panel-text']);
    });

    it.each(['true', 'false'])('keeps aria-hidden="%s" that the page set on a covered registered host', (value) => {
      render(`${STACK}<div id="widget" aria-hidden="${value}"><button>Go</button></div>`);
      service.bindsInert(byId('widget'));
      const modal = owner();
      const drawer = owner();

      service.open(modal, byId('modal'), 3);
      service.open(drawer, byId('drawer'), 1);
      expect(byId('widget').getAttribute('aria-hidden')).toBe(value);

      service.close(drawer);
      service.close(modal);
      expect(byId('widget').getAttribute('aria-hidden')).toBe(value);
    });
  });

  describe('non-modal layers', () => {
    const LAYERED = `
      <main id="page"><button id="trigger">Open</button></main>
      <div id="panel"><button id="panel-close">Close</button></div>
      <div id="top"><button id="top-close">Close</button></div>
    `;

    it.each([1, 2])('keeps a layer of rank 2 live under a top overlay of rank %i', (rank) => {
      render(LAYERED);
      service.bindsInert(byId('panel'));
      service.layer(owner(), byId('panel'), 2);
      service.open(owner(), byId('top'), rank);
      expect(coveredIds('trigger', 'panel-close', 'top-close')).toEqual(['trigger']);
      expect(byId('panel').hasAttribute('aria-hidden')).toBe(false);
    });

    it('covers a layer of rank 2 under a top overlay of rank 3', () => {
      render(LAYERED);
      service.bindsInert(byId('panel'));
      service.layer(owner(), byId('panel'), 2);
      service.open(owner(), byId('top'), 3);
      expect(coveredIds('trigger', 'panel-close', 'top-close')).toEqual(['trigger', 'panel-close']);
      expect(byId('panel').getAttribute('aria-hidden')).toBe('true');
    });

    it('recomputes the page when a layer comes and goes under an open overlay', () => {
      render(LAYERED);
      service.bindsInert(byId('panel'));
      const panel = owner();
      service.open(owner(), byId('top'), 1);
      expect(covered(byId('panel-close'))).toBe(true);

      service.layer(panel, byId('panel'), 2);
      expect(covered(byId('panel-close'))).toBe(false);

      service.unlayer(panel);
      expect(covered(byId('panel-close'))).toBe(true);
    });
  });
});

describe('PageInertService on the server', () => {
  let service: PageInertService;

  beforeEach(() => {
    service = setUp([{ provide: PLATFORM_ID, useValue: 'server' }]);
  });

  afterEach(() => tearDown(service));

  it('writes nothing without a browser', () => {
    render(`
      <main id="page"><button id="trigger">Open</button></main>
      <div id="panel"><button id="panel-close">Close</button></div>
      <div id="modal"><button id="modal-close">Close</button></div>
    `);
    service.bindsInert(byId('panel'));
    service.layer(owner(), byId('panel'), 2);
    service.open(owner(), byId('modal'), 3);
    expect(inertIds()).toEqual([]);
    expect(document.body.querySelector('[aria-hidden]')).toBeNull();
  });
});
