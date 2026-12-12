import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnouncerService } from './announcer.service';

describe('AnnouncerService', () => {
  let service: AnnouncerService;

  const regions = (host: Element) => host.querySelector(':scope > [data-coreui-live-announcer]');
  const polite = (host: Element) => regions(host)?.querySelector('[aria-live="polite"]');

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    TestBed.configureTestingModule({});
    service = TestBed.inject(AnnouncerService);
  });

  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
    document
      .querySelectorAll('[data-coreui-live-announcer], [aria-modal], dialog')
      .forEach((element) => element.remove());
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('creates a visually hidden pair of log regions in body on the first message', () => {
    expect(regions(document.body)).toBeNull();
    service.announce('Saved');
    const announcer = regions(document.body) as HTMLElement;
    expect(announcer).not.toBeNull();
    expect(announcer.style.position).toBe('absolute');
    expect(announcer.style.width).toBe('1px');
    const logs = [...announcer.querySelectorAll('[role="log"]')];
    expect(logs.map((log) => log.getAttribute('aria-live'))).toEqual(['assertive', 'polite']);
    expect(logs.every((log) => log.getAttribute('aria-relevant') === 'additions')).toBe(true);
  });

  it('adds the first message of a new region after 100 ms', () => {
    service.announce('Saved');
    vi.advanceTimersByTime(99);
    expect(polite(document.body)?.textContent).toBe('');
    vi.advanceTimersByTime(1);
    expect(polite(document.body)?.textContent).toBe('Saved');
  });

  it('removes the message after its timeout, and reads the same text again as a new node', () => {
    service.announce('Saved', { timeout: 1000 });
    service.announce('Saved', { timeout: 1000 });
    vi.advanceTimersByTime(100);
    expect(polite(document.body)?.children.length).toBe(2);
    vi.advanceTimersByTime(1000);
    expect(polite(document.body)?.children.length).toBe(0);
  });

  it('keeps the message with a timeout of 0', () => {
    service.announce('Saved', { timeout: 0 });
    vi.advanceTimersByTime(10000);
    expect(polite(document.body)?.children.length).toBe(1);
  });

  it('puts assertive messages in the assertive region', () => {
    service.announce('Error', { priority: 'assertive' });
    vi.advanceTimersByTime(100);
    expect(regions(document.body)?.querySelector('[aria-live="assertive"]')?.textContent).toBe('Error');
  });

  it('cancels a message before it is added', () => {
    const cancel = service.announce('Saved');
    cancel();
    vi.advanceTimersByTime(100);
    expect(polite(document.body)?.textContent).toBe('');
  });

  it('announces inside the open aria-modal around the context', () => {
    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    const context = document.createElement('span');
    modal.append(context);
    document.body.append(modal);

    service.announce('Removed', { context });
    vi.advanceTimersByTime(100);
    expect(polite(modal)?.textContent).toBe('Removed');
    expect(polite(document.body)?.textContent ?? '').toBe('');
  });

  it('announces inside the aria-modal that holds focus, without a context', () => {
    const modal = document.createElement('div');
    const later = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    later.setAttribute('aria-modal', 'true');
    const button = document.createElement('button');
    modal.append(button);
    document.body.append(modal, later);
    button.focus();

    service.announce('Saved');
    vi.advanceTimersByTime(100);
    expect(polite(modal)?.textContent).toBe('Saved');
    expect(regions(later)).toBeNull();
  });

  it('announces inside the last open modal when neither focus nor context is in one', () => {
    const first = document.createElement('div');
    const last = document.createElement('div');
    first.setAttribute('aria-modal', 'true');
    last.setAttribute('aria-modal', 'true');
    document.body.append(first, last);

    service.announce('Saved');
    vi.advanceTimersByTime(100);
    expect(polite(last)?.textContent).toBe('Saved');
    expect(regions(first)).toBeNull();
  });

  it('announces inside the aria-modal around a context in a shadow root', () => {
    const modal = document.createElement('div');
    const later = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    later.setAttribute('aria-modal', 'true');
    const shadowHost = document.createElement('div');
    const context = document.createElement('span');
    shadowHost.attachShadow({ mode: 'open' }).append(context);
    modal.append(shadowHost);
    document.body.append(modal, later);

    service.announce('Removed', { context });
    vi.advanceTimersByTime(100);
    expect(polite(modal)?.textContent).toBe('Removed');
    expect(regions(later)).toBeNull();
  });

  it('announces in the page when the page has a form named host', () => {
    const form = document.createElement('form');
    form.name = 'host';
    Object.defineProperty(form, 'parentElement', {
      get() {
        throw new Error('the dialog lookup walked into the form');
      }
    });
    document.body.append(form);
    onTestFinished(() => form.remove());

    service.announce('Saved');
    vi.advanceTimersByTime(100);
    expect(polite(document.body)?.textContent).toBe('Saved');
  });

  it('announces in the page for a context in a detached link', () => {
    const link = document.createElement('a');
    link.href = 'https://example.com';
    const context = document.createElement('span');
    link.append(context);

    service.announce('Saved', { context });
    vi.advanceTimersByTime(100);
    expect(polite(document.body)?.textContent).toBe('Saved');
  });

  it('does nothing for an empty message', () => {
    service.announce('');
    expect(regions(document.body)).toBeNull();
  });

  it('drops a page message whose region left the document before it was read', () => {
    service.announce('Saved');
    regions(document.body)?.remove();
    vi.advanceTimersByTime(100);
    expect(regions(document.body)).toBeNull();
  });

  it('waits for a region created after the message was queued', () => {
    service.announce('Saved');
    vi.advanceTimersByTime(50);
    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    const button = document.createElement('button');
    modal.append(button);
    document.body.append(modal);
    button.focus();

    vi.advanceTimersByTime(50);
    expect(polite(modal)?.textContent).toBe('');
    expect(polite(document.body)?.textContent).toBe('');
    vi.advanceTimersByTime(100);
    expect(polite(modal)?.textContent).toBe('Saved');
  });

  it('waits 100 ms before using a region it did not create', () => {
    const announcer = document.createElement('div');
    announcer.setAttribute('data-coreui-live-announcer', '');
    const region = document.createElement('div');
    region.setAttribute('aria-live', 'polite');
    announcer.append(region);
    document.body.prepend(announcer);

    service.announce('Saved');
    vi.advanceTimersByTime(99);
    expect(region.textContent).toBe('');
    vi.advanceTimersByTime(1);
    expect(region.textContent).toBe('Saved');
  });

  it('announces inside a modal dialog and removes its region when the dialog closes', () => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    Object.defineProperty(dialog, 'matches', {
      value: (selector: string) => selector === ':modal' || Element.prototype.matches.call(dialog, selector)
    });
    const button = document.createElement('button');
    dialog.append(button);
    document.body.append(dialog);
    button.focus();

    service.announce('Saved');
    vi.advanceTimersByTime(100);
    expect(polite(dialog)?.textContent).toBe('Saved');

    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
    expect(regions(dialog)).toBeNull();
  });

  it('leaves out an open dialog that is not modal', () => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    const button = document.createElement('button');
    dialog.append(button);
    document.body.append(dialog);
    button.focus();

    service.announce('Saved');
    vi.advanceTimersByTime(100);
    expect(polite(document.body)?.textContent).toBe('Saved');
    expect(regions(dialog)).toBeNull();
  });

  it('leaves out an open dialog where :modal is not supported', () => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    Object.defineProperty(dialog, 'matches', {
      value: (selector: string) => {
        if (selector === ':modal') {
          throw new SyntaxError(selector);
        }
        return Element.prototype.matches.call(dialog, selector);
      }
    });
    document.body.append(dialog);

    service.announce('Saved', { context: dialog });
    vi.advanceTimersByTime(100);
    expect(polite(document.body)?.textContent).toBe('Saved');
  });
});

describe('AnnouncerService on the server', () => {
  it('does nothing without a browser', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const service = TestBed.inject(AnnouncerService);
    const cancel = service.announce('Saved');
    expect(document.querySelector('[data-coreui-live-announcer]')).toBeNull();
    expect(() => cancel()).not.toThrow();
  });
});
