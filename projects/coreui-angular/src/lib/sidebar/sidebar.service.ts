import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

import { SidebarComponent } from './sidebar/sidebar.component';

export interface ISidebarAction {
  unfoldable?: boolean | 'toggle';
  visible?: boolean | 'toggle';
  toggle?: 'visible' | 'unfoldable';
  narrow?: boolean;
  mobile?: boolean;
  sidebar?: SidebarComponent;
  id?: string;
  /**
   * Element that gets focus back when the drawer closes. `cSidebarToggle` and `cSidebarToggler` pass their host.
   * @since 5.7.47
   */
  trigger?: HTMLElement;
}

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  readonly #actions = new Subject<ISidebarAction>();
  #lastAction: ISidebarAction = {};

  readonly sidebarState$ = new Observable<ISidebarAction>((subscriber) => {
    this.#actions.subscribe(subscriber);
    subscriber.next(this.#lastAction);
  });

  toggle(action: ISidebarAction): void {
    const { trigger, ...replayed } = action;
    this.#lastAction = replayed;
    this.#actions.next(action);
  }

  /** @internal */
  release(sidebar: SidebarComponent): void {
    if (this.#lastAction.sidebar === sidebar) {
      this.#lastAction = {};
    }
  }
}
