import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  OnChanges,
  OnDestroy,
  OnInit,
  Renderer2,
  signal,
  SimpleChanges,
  untracked,
  viewChild
} from '@angular/core';
import {
  ActivatedRoute,
  containsTree,
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterModule,
  UrlTree
} from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { SidebarService } from '../sidebar.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { INavData, INavLinkProps } from './sidebar-nav';
import { SidebarNavHelper } from './sidebar-nav.service';
import { SidebarNavGroupService } from './sidebar-nav-group.service';
import { NavGroupService } from '../../nav';
import { CollapseDirective } from '../../collapse';
import { HtmlAttributesDirective } from '../../shared';
import { isReplayedEvent } from '../../shared/event.utils';
import { SidebarNavIconPipe } from './sidebar-nav-icon.pipe';
import { SidebarNavBadgePipe } from './sidebar-nav-badge.pipe';
import { SidebarNavLinkComponent } from './sidebar-nav-link.component';
import { SidebarNavLabelComponent } from './sidebar-nav-label.component';
import { SidebarNavTitleComponent } from './sidebar-nav-title.component';
import { SidebarNavDividerComponent } from './sidebar-nav-divider.component';
import { SidebarNavItemClassPipe } from './sidebar-nav-item-class.pipe';
import { IconDirective } from '@coreui/icons-angular';

@Component({
  selector: 'c-sidebar-nav-group',
  templateUrl: './sidebar-nav-group.component.html',
  styleUrls: ['./sidebar-nav-group.component.scss'],
  providers: [SidebarNavHelper],
  imports: [
    CollapseDirective,
    HtmlAttributesDirective,
    IconDirective,
    NgTemplateOutlet,
    SidebarNavIconPipe,
    SidebarNavBadgePipe,
    forwardRef(() => SidebarNavComponent)
  ],
  host: {
    '[class]': 'hostClasses()'
  }
})
export class SidebarNavGroupComponent implements OnInit, OnDestroy {
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute, { optional: true });
  readonly #hostElement = inject(ElementRef);
  readonly #sidebarNavGroupService = inject(SidebarNavGroupService);
  public readonly helper = inject(SidebarNavHelper);

  constructor() {
    const router = this.#router;

    this.navigationEndObservable = router.events.pipe(
      filter((event: any) => event instanceof NavigationEnd)
    ) as Observable<NavigationEnd>;
  }

  /**
   * The nav data item rendered as a sidebar nav group.
   * @returns INavData
   */
  readonly item = input<INavData>();

  /**
   * Determines when an inactive `c-sidebar-nav-group` closes.
   * - `path`: on an active route change only
   * - `close`: on an active route change, and when a click opens another group at its level.
   *   The click leaves a group matching the active route open.
   * - `none`: never, the group stays open — it stops reacting to the route altogether,
   *   so a matching route neither opens it on init nor on a later navigation.
   *
   * A route matches a group when it falls under the `url` of the group (a root `url` only on the root route), or when
   * a link inside the group is active by its own `routerLinkActiveOptions`; disabled and external links do not count.
   */
  readonly dropdownMode = input<'path' | 'none' | 'close'>('path');

  /**
   * Sets the group's initial expanded state.
   * @returns boolean
   */
  readonly show = input<boolean>();

  /**
   * Renders the group's nested nav in compact mode.
   * @returns boolean
   */
  readonly compact = input<boolean, unknown>(undefined, { transform: booleanAttribute });

  readonly hostClasses = computed(() => {
    return {
      'nav-group': true,
      show: this.open()
    };
  });

  navigationEndObservable: Observable<NavigationEnd>;
  navSubscription!: Subscription;
  navGroupSubscription!: Subscription;

  readonly open = signal<boolean | undefined>(undefined);
  readonly navItems = computed(() => [...(this.item()?.children ?? [])]);
  readonly display = signal<string | null>(null);
  private readonly toggleRef = viewChild<ElementRef<HTMLElement>>('toggle');
  private readonly itemsRef = viewChild('items', { read: ElementRef });
  #itemMatched = false;

  readonly #itemEffect = effect(() => {
    const item = this.item();
    untracked(() => {
      if (!item || this.#itemMatched) {
        return;
      }
      this.#itemMatched = true;
      if (
        this.#router.lastSuccessfulNavigation() &&
        this.dropdownMode() !== 'none' &&
        this.samePath(this.#router.routerState.snapshot.url)
      ) {
        this.openGroup(true);
      }
    });
  });

  ngOnInit(): void {
    this.navSubscription = this.navigationEndObservable.subscribe((event: NavigationEnd) => {
      if (this.dropdownMode() !== 'none') {
        const samePath = this.samePath(event.urlAfterRedirects);
        this.openGroup(samePath);
      }
    });

    this.navGroupSubscription = this.#sidebarNavGroupService.sidebarNavGroupState$.subscribe((next) => {
      if (this.dropdownMode() === 'close' && next.sidebarNavGroup && next.sidebarNavGroup !== this) {
        if (this.samePath(this.#router.routerState.snapshot.url)) {
          if (this.open() !== false) {
            return;
          }
        }
        this.openGroup(false);
      }
    });
  }

  samePath(url: string): boolean {
    return this.#matches(this.item(), this.#router.parseUrl(url));
  }

  #matches(item: INavData | undefined, route: UrlTree): boolean {
    const groupTree = item?.url?.length ? this.#urlTree(item.url) : null;
    if (
      groupTree &&
      containsTree(route, groupTree, {
        paths: groupTree.root.hasChildren() ? 'subset' : 'exact',
        queryParams: 'ignored',
        matrixParams: 'ignored',
        fragment: 'ignored'
      })
    ) {
      return true;
    }
    return (item?.children ?? []).some((child) => {
      const itemType = this.helper.itemType(child);
      return itemType === 'group'
        ? this.#matches(child, route)
        : itemType === 'link' && this.#linkMatches(child, route);
    });
  }

  #linkMatches(item: INavData, route: UrlTree): boolean {
    if (item.url == null || this.helper.isDisabledLink(item) || this.helper.isExternalLink(item)) {
      return false;
    }
    const tree = this.#urlTree(item.url, item.linkProps);
    return !!tree && containsTree(route, tree, this.#activeOptions(item.linkProps?.routerLinkActiveOptions));
  }

  #activeOptions(options: unknown): Partial<IsActiveMatchOptions> {
    const match = (options ?? {}) as Partial<IsActiveMatchOptions> & { exact?: boolean };
    if (match.paths || match.matrixParams || match.queryParams || match.fragment) {
      return match;
    }
    return match.exact ? { paths: 'exact', queryParams: 'exact' } : {};
  }

  #urlTree(url: string | any[], linkProps?: INavLinkProps): UrlTree | null {
    try {
      return this.#router.createUrlTree(Array.isArray(url) ? url : [url], {
        relativeTo: this.#route,
        queryParams: linkProps?.queryParams,
        fragment: linkProps?.fragment,
        queryParamsHandling: linkProps?.queryParamsHandling,
        preserveFragment: linkProps?.preserveFragment
      });
    } catch {
      return null;
    }
  }

  openGroup(open: boolean): void {
    if (this.open() !== undefined && this.open() !== open) {
      // the group drops `show` in the same pass, hiding the nav before cCollapse can measure it
      this.display.set('block');
    }
    if (this.open() && !open) {
      this.#moveFocusToToggle();
    }
    this.open.set(open);
  }

  #moveFocusToToggle(): void {
    const items: HTMLElement | undefined = this.itemsRef()?.nativeElement;
    const active = (items?.getRootNode?.() as Document | ShadowRoot | undefined)?.activeElement;
    if (active && items?.contains(active)) {
      this.toggleRef()?.nativeElement.focus();
    }
  }

  toggleGroup($event: any): void {
    if (isReplayedEvent($event)) {
      return;
    }
    $event.preventDefault();
    this.openGroup(!this.open());
    if (this.open()) {
      this.#sidebarNavGroupService.toggle({ open: this.open(), sidebarNavGroup: this });
    }
  }

  ngOnDestroy(): void {
    this.navSubscription?.unsubscribe();
    this.navGroupSubscription?.unsubscribe();
  }

  onCollapseChange(state: string): void {
    this.display.set(state === 'collapsed' || state === 'open' ? null : 'block');
  }
}

@Component({
  selector: 'c-sidebar-nav',
  templateUrl: './sidebar-nav.component.html',
  styleUrls: ['./sidebar-nav.component.scss'],
  imports: [
    HtmlAttributesDirective,
    SidebarNavLinkComponent,
    SidebarNavLabelComponent,
    SidebarNavTitleComponent,
    SidebarNavDividerComponent,
    forwardRef(() => SidebarNavGroupComponent),
    SidebarNavItemClassPipe,
    RouterModule
  ],
  host: {
    '[class]': 'hostClasses()',
    '[attr.role]': 'groupItems() ? null : role()'
  },
  providers: [NavGroupService, SidebarNavGroupService]
})
export class SidebarNavComponent implements OnChanges {
  readonly sidebar = inject(SidebarComponent, { optional: true });
  readonly helper = inject(SidebarNavHelper);
  readonly router = inject(Router);
  readonly #renderer = inject(Renderer2);
  readonly #hostElement = inject(ElementRef);
  readonly #sidebarService = inject(SidebarService);
  readonly #navGroupService = inject(NavGroupService);

  /**
   * Configuration object for sidebar-nav.
   * @returns INavData[] | undefined
   * @default []
   */
  readonly navItems = input<INavData[] | undefined>([]);

  /**
   * Determines when an inactive `c-sidebar-nav-group` closes.
   * - `path`: on an active route change only
   * - `close`: on an active route change, and when a click opens another group at its level.
   *   The click leaves a group matching the active route open.
   * - `none`: never, the group stays open — it stops reacting to the route altogether,
   *   so a matching route neither opens it on init nor on a later navigation.
   *
   * A route matches a group when it falls under the `url` of the group (a root `url` only on the root route), or when
   * a link inside the group is active by its own `routerLinkActiveOptions`; disabled and external links do not count.
   */
  readonly dropdownMode = input<'path' | 'none' | 'close'>('path');
  /**
   * Renders `c-sidebar-nav` as a nested group's item list rather than the top-level sidebar nav.
   * @returns boolean
   */
  readonly groupItems = input<boolean, unknown>(undefined, { transform: booleanAttribute });
  /**
   * Renders the nav in compact mode.
   * @returns boolean
   */
  readonly compact = input<boolean, unknown>(undefined, { transform: booleanAttribute });
  /**
   * Default role for sidebar nav. A nested group's item list (`groupItems`) has no role.
   * @returns string
   * @default 'navigation'
   */
  readonly role = input('navigation');
  /**
   * Set the sidebar nav variant to tree.
   * @default undefined
   * @since 5.7.28
   */
  readonly variant = input<'tree'>();

  readonly hostClasses = computed(() => {
    const groupItems = this.groupItems();
    const variant = this.variant();
    return {
      'sidebar-nav': !groupItems,
      'nav-group-items': groupItems,
      [`sidebar-nav-${variant}`]: !groupItems && !!variant,
      compact: this.compact()
    };
  });

  readonly #dropdownModeEffect = effect(() => {
    const openOnActive = this.dropdownMode() !== 'none';
    untracked(() => {
      this.#navGroupService.openOnActive.set(openOnActive);
    });
  });

  readonly navItemsArray = signal<INavData[]>([]);

  public ngOnChanges(changes: SimpleChanges): void {
    const navItems = this.navItems();
    this.navItemsArray.set(Array.isArray(navItems) ? navItems.slice() : []);
  }

  public hideMobile(): void {
    // todo: proper scrollIntoView() after NavigationEnd
    if (this.sidebar && this.sidebar.sidebarState.mobile) {
      this.#sidebarService.toggle({ toggle: 'visible', sidebar: this.sidebar });
    }
  }
}
