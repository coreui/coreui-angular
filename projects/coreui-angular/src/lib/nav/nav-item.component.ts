import { booleanAttribute, Component, input, numberAttribute } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { NavLinkDirective } from './nav-link.directive';

@Component({
  selector: 'c-nav-item',
  templateUrl: './nav-item.component.html',
  styleUrls: ['./nav-item.component.scss'],
  imports: [NavLinkDirective, NgTemplateOutlet],
  host: { class: 'nav-item' }
})
export class NavItemComponent {
  /**
   * Active state of the nav link rendered for `href`.
   * @returns boolean | undefined
   * @default undefined
   */
  readonly active = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

  /**
   * Disabled attribute of the nav link rendered for `href`.
   * @returns boolean
   * @default false
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Nav link href. When set, renders the nav link. Else the item projects its content as is.
   * @returns string
   */
  readonly href = input<string>();

  /**
   * Tab index of the nav link rendered for `href`.
   * @returns number | undefined
   */
  readonly tabindex = input(undefined, { transform: numberAttribute });
}
