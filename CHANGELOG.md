### [@coreui/angular](https://coreui.io/angular/) changelog

---

#### `5.7.50` for Angular 22.3.4

- test(Carousel): make the pause specs independent of the active slide (#410)
- fix(Dropdown): keep the menu open on the page click that opened it (#412)
- feat(Modal): add mounted, to destroy the content of a closed modal (#411)
- change(Tooltip, Popover): mirror `left` and `right` in RTL; for a physical side set `placement` in `cTooltipOptions` or `cPopoverOptions` (#409)
- chore(dependencies): update to Angular cdk 22.3.6 (#413)
  - `@angular/aria` to version 22.3.6
  - `@angular/cdk` to version 22.3.6

---

#### `5.7.49` for Angular 22.3.4

- test(Icon): declare the directive where the spec template uses it
- fix(Modal, Offcanvas, Sidebar): keep the CDK overlay container live while the page is inert (#406)
- chore(dependencies): update to Angular cdk 22.3.5 (#407)
  - `@angular/aria` to version 22.3.5
  - `@angular/cdk` to version 22.3.5
  - `angular-eslint` to version 22.9.0
  - `chart.js` to version 4.6.4
  - `typescript-eslint` to version 8.79.0

---

#### `5.7.48` for Angular 22.3.4

- test(Carousel): stub the intended NG0956 when all items are replaced (#401)
- fix(Icon): name the svg from its title and hide it only without a name (#405)
- fix(Modal, Offcanvas, Sidebar): make the page inert under an open modal overlay (#402)
- fix(Toast, Progress): respect prefers-reduced-motion (#403)
- chore(dependencies): update to Angular 22.3.4
  - `@angular-devkit/schematics` to version 22.3.2
  - `@angular/aria` to version 22.3.4
  - `@angular/build` to version 22.3.2
  - `@angular/cdk` to version 22.3.4
  - `@angular/cli` to version 22.3.2
  - `@angular/common` to version 22.3.4
  - `@angular/compiler` to version 22.3.4
  - `@angular/compiler-cli` to version 22.3.4
  - `@angular/core` to version 22.3.4
  - `@angular/forms` to version 22.3.4
  - `@angular/language-service` to version 22.3.4
  - `@angular/localize` to version 22.3.4
  - `@angular/platform-browser` to version 22.3.4
  - `@angular/router` to version 22.3.4
  - `actions/setup-node` to version 7.2.0
  - `typescript-eslint` to version 8.76.0
  - drop the `minimatch` override

---

#### `5.7.47` for Angular 22.3.3

- fix(Breadcrumb, Carousel, Dropdown, SidebarNav, Tabs, Toast): drop root services from module providers (#390)
- fix(Carousel): end swipe on touchcancel and multi-touch, follow touch (#375)
- fix(Carousel): observe the viewport with observe(), deprecate the old IntersectionService API (#376)
- fix(Carousel): apply pause and animate changes after the first render (#378)
- fix(Carousel): start the autoplay timer from one place (#380)
- fix(Carousel): set aria-live from the autoplay setting (#384)
- fix(Carousel): finish the item change when the items have no transition (#385)
- fix(Carousel): put the controls in the tab order, activate them with Enter and Space (#386)
- fix(Carousel): finish the item change when its transition is cancelled, ignore transitions of the item content (#387)
- fix(Carousel): name the default indicators by slide number (#388)
- fix(Carousel): pause autoplay while the keyboard focus is inside by default (#391)
- fix(Carousel): arrow keys and Enter on the carousel controls, once per press (#394)
- fix(Carousel): go to the item of an activeIndex changed after the start (#396)
- fix(Carousel): show an item for late or changed items and a bad start index (#398)
- fix(HeaderToggler): keep the aria-label of the page (#379)
- refactor(Modal): deprecate ariaModal (#395)
- fix(NavbarToggler, Breadcrumb): keep the aria-label of the page (#381)
- refactor(Sidebar): end the `dropdownMode` none item with a period, remove commented-out code (#368)
- fix(Sidebar): root services no longer keep a destroyed sidebar (#369)
- fix(Sidebar): one SidebarService for SidebarModule and the backdrop (#374)
- fix(Sidebar): one source per state fact, backdrop from BackdropService (#377)
- fix(Sidebar): emit visibleChange only for the sidebar's own changes (#389)
- fix(Sidebar): render a bound id on the host (#393)
- fix(Sidebar): move focus into the drawer, keep Tab inside and close it on Escape (#397)
- fix(SidebarNav): no navigation landmark on the item list of a group (#373)
- docs(SidebarNav): complete the close dropdownMode description (#382)
- refactor(SidebarNav): remove the unused show input of c-sidebar-nav-group (#383)
- fix(SidebarNavGroup): expose the expanded state on the toggle (#370)
- fix(SidebarNavGroup): move focus to the toggle when a navigation closes the group (#372)
- fix(SidebarToggler): name the toggler "Toggle sidebar" by default (#371)
- fix(Toast, Toaster): end the leave after its transitions, destroy a closed dynamic toast after render (#367)
- fix(Toaster): drop destroyed dynamic toasts from toastsDynamic (#365)
- fix(Toaster): emit visibleChange once when a dynamic toast closes (#366)
- docs: shorten JSDoc descriptions (#392)
- chore(dependencies): update to Angular 22.3.3 (#399, #400)
  - `@angular-devkit/schematics` to version 22.3.1
  - `@angular/aria` to version 22.3.3
  - `@angular/build` to version 22.3.1
  - `@angular/cdk` to version 22.3.3
  - `@angular/cli` to version 22.3.1
  - `@angular/common` to version 22.3.3
  - `@angular/compiler` to version 22.3.3
  - `@angular/compiler-cli` to version 22.3.3
  - `@angular/core` to version 22.3.3
  - `@angular/forms` to version 22.3.3
  - `@angular/language-service` to version 22.3.3
  - `@angular/localize` to version 22.3.3
  - `@angular/platform-browser` to version 22.3.3
  - `@angular/router` to version 22.3.3
  - `@types/node` to version 26.6.12
  - `eslint` to version 10.17.0
  - `jsdom` to version 31.3.0
  - `prettier` to version 3.10.3
  - `typescript-eslint` to version 8.75.0

---

#### `5.7.46` for Angular 22.3.2

- fix(Dropdown): menu leaves keys whose default a widget inside it prevented (#364)
- fix(schematics): load `ng-add` when the package is already installed (#362)
- fix(schematics): `ng-add` reads Angular from `devDependencies` too (#363)
- test(schematics): cover `ng-add` of the three packages (#361)
- chore(dependencies): update to Angular 22.3.2
  - `@angular/aria` to version 22.3.2
  - `@angular/cdk` to version 22.3.2
  - `@angular/common` to version 22.3.2
  - `@angular/compiler` to version 22.3.2
  - `@angular/compiler-cli` to version 22.3.2
  - `@angular/core` to version 22.3.2
  - `@angular/forms` to version 22.3.2
  - `@angular/language-service` to version 22.3.2
  - `@angular/localize` to version 22.3.2
  - `@angular/platform-browser` to version 22.3.2
  - `@angular/router` to version 22.3.2
  - `chart.js` to version 4.6.3
  - `npm` to version 11.21.3
  - `prettier` to version 3.10.2

---

#### `5.7.45` for Angular 22.3.0

- feat(Modal): add the `xxl` size (#354)
- fix: ignore events replayed after hydration (#355)
- feat(Table): `stripedColumns` in `ITable` (#356)
- fix(ButtonClose): name the button Close by default (#357)
- feat(Tooltip, Popover): `delay` and `animation` (#358)
- chore(dependencies): update dependencies
  - `@coreui/coreui` to version 5.10.0
  - `@napi-rs/canvas` to version 1.2.1
  - `@types/node` to version 26.6.11
  - `@vitest/coverage-v8` to version 5.1.2
  - `@vitest/ui` to version 5.1.2
  - `chart.js` to version 4.6.2
  - `eslint` to version 10.16.0
  - `typescript-eslint` to version 8.74.0
  - `vitest` to version 5.1.2

---

#### `5.7.44` for Angular 22.3.0

- fix(Dropdown): keep the menu shown when visible flips back before the effect runs (#351)
- fix(ChipInput): run template validators once with `@angular/forms` 22.3; peer dependencies require Angular `^22.3.0`, `@angular/forms` listed again (#352)
- chore(dependencies): update to Angular 22.3.0
  - `@angular/aria` to version 22.3.0
  - `@angular/cdk` to version 22.3.0
  - `@angular/common` to version 22.3.0
  - `@angular/compiler` to version 22.3.0
  - `@angular/core` to version 22.3.0
  - `@angular/forms` to version 22.3.0
  - `@angular/localize` to version 22.3.0
  - `@angular/platform-browser` to version 22.3.0
  - `@angular/router` to version 22.3.0
  - `@angular-devkit/schematics` to version 22.3.0
  - `@angular/build` to version 22.3.0
  - `@angular/cli` to version 22.3.0
  - `@angular/compiler-cli` to version 22.3.0
  - `@angular/language-service` to version 22.3.0
  - `@vitest/coverage-v8` to version 5.1.1
  - `@vitest/ui` to version 5.1.1
  - `angular-eslint` to version 22.8.0
  - `eslint` to version 10.15.0
  - `native-copyfiles` to version 2.1.3
  - `typescript-eslint` to version 8.73.0
  - `vitest` to version 5.1.1
- chore(build): switch libraries to `@angular/build:library`; published packages no longer depend on `tslib` (#353)

---

#### `5.7.43` for Angular 22.2.6

- fix(dropdown): `popperOptions` replaces the earlier object instead of merging (#348)
- fix(tooltip, popover): hide when the current reference leaves the viewport (#350)
- refactor(tooltip, popover): one abstract base for both directives and both components (#349)
- test(getTransitionDurationFromElement): append styled elements to `document.body` in jsdom tests
- chore(dependencies): update to Angular 22.2.6
  - `@angular/aria` to version 22.2.7
  - `@angular/cdk` to version 22.2.7
  - `@angular/common` to version 22.2.6
  - `@angular/compiler` to version 22.2.6
  - `@angular/compiler-cli` to version 22.2.6
  - `@angular/core` to version 22.2.6
  - `@angular/forms` to version 22.2.6
  - `@angular/language-service` to version 22.2.6
  - `@angular/localize` to version 22.2.6
  - `@angular/platform-browser` to version 22.2.6
  - `@angular/router` to version 22.2.6
  - `@angular-devkit/schematics` to version 22.2.7
  - `@angular/build` to version 22.2.7
  - `@angular/cli` to version 22.2.7
  - `jsdom` to version 31.0.1, `canvas` replaced with `@napi-rs/canvas` 1.1.1
  - `prettier` to version 3.10.1
  - `typescript-eslint` to version 8.72.2

---

#### `5.7.42` for Angular 22.2.4

- feat: close button names, SearchButton name, Modal closePrevented and focus (#347)
- test(Alert, Popover): own selectors for test hosts, no NG0912 id collision
- chore(deps): override `minimatch` 11 for npm audit
- chore(dependencies): update 
  - `@angular-devkit/schematics` to 22.2.6
  - `@angular/build` to 22.2.6
  - `@angular/cli` to 22.2.6

---

#### `5.7.41` for Angular 22.2.4

- fix(alert): fade in on show, wait for running transitions, emit `visibleChange` only on change
- fix(announcer.service): read the shadow host only from a shadow root
- fix(chip-input): accept `null` for `aria-describedby`, `aria-label` and `aria-labelledby`
- fix(collapse.directive): finish the transition when no `transitionend` arrives
- fix(dropdown): ignore a toggle click replayed after hydration
- fix(dropdown): leave `aria-expanded` off a `div` or `span` toggle without a role
- fix(html-attr.directive): take off what the previous map set
- fix(html-attr.directive, sidebar-nav-title): split classes on any ASCII whitespace
- fix(icons): render `c-icon` and `svg[cIcon]` on the server
- fix(icons): take off what the previous `cHtmlAttr` map set
- fix(sidebar-nav, sidebar-nav-label): hide font icons, no label `href` without `url`, label class on the host
- fix(sidebar-nav-group): render a late item, match the active route with `containsTree`
- fix(sidebar-nav-group): unsubscribe from the group state on destroy
- fix(sidebar-nav-group): stop keeping the last opened group in the group service
- fix(tabs): accept `null` for `id`, `aria-controls` and `aria-labelledby`
- fix(tabs): one selection key, a Tab stop for a disabled or missing selected tab, default without a timer
- fix(tabs): `aria-controls` and `aria-labelledby` follow the id of the paired tab and panel
- fix(toaster.service): stop retaining the last toast
- fix(tooltip, popover): update content in place, destroy the tooltip only with the directive
- chore(dependencies): update to Angular 22.2.4
  - `@angular/aria` to version 22.2.6
  - `@angular/cdk` to version 22.2.6
  - `@angular/common` to version 22.2.4
  - `@angular/compiler` to version 22.2.4
  - `@angular/compiler-cli` to version 22.2.4
  - `@angular/core` to version 22.2.4
  - `@angular/forms` to version 22.2.4
  - `@angular/language-service` to version 22.2.4
  - `@angular/localize` to version 22.2.4
  - `@angular/platform-browser` to version 22.2.4
  - `@angular/router` to version 22.2.4
  - `@vitest/coverage-v8` to version 5.1.0
  - `@vitest/ui` to version 5.1.0
  - `eslint` to version 10.14.0
  - `ng-packagr` to version 22.2.6
  - `tslib` to version 2.9.1
  - `vitest` to version 5.1.0
  - drop the `vite` override

---

#### `5.7.40` for Angular 22.2.3

- fix(dropdown): return focus to the toggle when the menu closes from inside it
- fix(form-control, form-select, form-check-input): set `aria-invalid` while invalid
- fix(modal): skip initial focus on the server
- chore: require the patched node versions `^22.23.4 || ^24.22.1 || ^26.12.1`
- chore(dependencies): update
  - `@angular/aria` to version 22.2.5
  - `@angular/cdk` to version 22.2.5
  - `@angular-devkit/schematics` to version 22.2.5
  - `@angular/build` to version 22.2.5
  - `@angular/cli` to version 22.2.5
  - `@types/node` to version 26.6.6
  - `typescript-eslint` to version 8.72.1

---

#### `5.7.38` for Angular 22.2.3

- fix(backdrop, modal, offcanvas): scroll lock and `modal-open` per owner, backdrop removed after its own fade, hide ends with the transitions
- fix(dropdown): keep the menu open on a click on a form field or inside a form in a dropdown item
- fix(dropdown): resolve `autoClose` and Tab close against the menu via `composedPath`
- fix(modal): destroying or closing one modal leaves the others alone
- fix(offcanvas): one backdrop and one click subscription when an input changes while open
- fix(tooltip, popover): cancel the show timer and drop `aria-describedby` on hide, empty content and destroy
- fix(tooltip, popover): one `aria-describedby` source, unique ids, keep the author's `aria-describedby` on the trigger
- fix(tooltip, popover): let Escape through when there is no tooltip
- fix(tooltip, popover): destroy Popper on hide, tear down only the own view
- fix(uid.service): ids are unique per service instance (random infix per instance plus a per-prefix counter)
- fix(widget-stat-f): `exportAs: 'cWidgetStatF, cWidgetStatB'`
- fix(widget-stat-c): drop the unreachable default progress template
- docs(theme.directive): describe `dark` and `colorScheme` without the other input
- refactor(tooltip, popover): use `UIDService`, drop unreachable hidden branch
- refactor(sidebar-nav): remove commented-out `sidebar-nav-group.component.ts` and its references
- test: tooltip and popover timer specs check the directive's own timers
- test: no spec reads elements another spec file left in the shared document
- test: create modal and tabs components inside a test host, close the modal after each test
- chore(dependencies): update to Angular 22.2.3
  - `@angular/aria` to version 22.2.4
  - `@angular/cdk` to version 22.2.4
  - `@angular-devkit/schematics` to version 22.2.4
  - `@angular/build` to version 22.2.4
  - `@angular/cli` to version 22.2.4
  - `@coreui/coreui` to version 5.9.1
  - `chart.js` to version 4.6.1
  - `ng-packagr` to version 22.2.5
  - `npm` to version 11.19.1
  - `typescript-eslint` to version 8.72.0
  - override `vite` to `~8.3.5`

---

#### `5.7.37` for Angular 22.2.3

- fix(alert): hide and emit `visibleChange` when there is no opacity transition
- fix(carousel): measure each swipe from its own touchstart
- fix(collapse.directive): emit `visibleChange` and `collapseChange` when `animate` is false
- fix(dropdown): mirror the menu placement in a right-to-left context
- fix(dropdown, modal, offcanvas): Escape in an open dropdown leaves the container open
- fix(shadow-on-scroll.directive): changing `cShadowOnScroll` drops the old shadow class and scroll listener
- fix(sidebar): apply input changes after first render, scope state actions to their sidebar
- fix(sidebar-nav): apply multi-class item classes, style the label as a nav link
- fix(sidebar-nav-helper): `isActive()` handles array urls
- fix(sidebar-nav-icon.pipe): handle a missing item
- fix(table): keep one responsive wrapper and remove it on destroy
- fix(tabs): Home/End, one key manager, navigate and select by key
- fix: ignore key events without a key
- refactor(tab-pane): `OnPush`, signal state, host metadata
- refactor: drop `ngAcceptInputType_` from signal inputs
- test: run specs zoneless, drop `zone.js`
- test: use `TestBed.createDirective()` in directive specs
- test: cover untested paths across components and services
- ci: bump `actions/setup-node`
- chore(dependencies): update to Angular 22.2.3
  - `@angular/aria` to version 22.2.3
  - `@angular/cdk` to version 22.2.3
  - `@angular/common` to version 22.2.3
  - `@angular/compiler` to version 22.2.3
  - `@angular/core` to version 22.2.3
  - `@angular/forms` to version 22.2.3
  - `@angular/localize` to version 22.2.3
  - `@angular/platform-browser` to version 22.2.3
  - `@angular/router` to version 22.2.3
  - `@angular-devkit/schematics` to version 22.2.3
  - `@angular/build` to version 22.2.3
  - `@angular/cli` to version 22.2.3
  - `@angular/compiler-cli` to version 22.2.3
  - `@angular/language-service` to version 22.2.3
  - `@vitest/coverage-v8` to version 5.0.5
  - `@vitest/ui` to version 5.0.5
  - `angular-eslint` to version 22.6.0
  - `eslint` to version 10.13.0
  - `jsdom` to version 30.1.3
  - `prettier` to version 3.9.10
  - `typescript-eslint` to version 8.71.2
  - `vitest` to version 5.0.5

---

#### `5.7.36` for Angular 22.2.2

- feat(chip): add `c-chip` and `c-chip-set`: removable, selectable and filter chips
- feat(chip-input): add `c-chip-input`, a form control that turns typed or pasted text into chips
- fix(theme.directive): `colorScheme="light"` kept on first render
- fix(rtl.service): read the computed direction, so an LTR island on an RTL page is LTR
- chore(dependencies): update to Angular 22.2.2
  - `@angular/common` to version 22.2.2
  - `@angular/compiler` to version 22.2.2
  - `@angular/core` to version 22.2.2
  - `@angular/forms` to version 22.2.2
  - `@angular/localize` to version 22.2.2
  - `@angular/platform-browser` to version 22.2.2
  - `@angular/router` to version 22.2.2
  - `@angular/compiler-cli` to version 22.2.2
  - `@angular/language-service` to version 22.2.2
  - `@types/node` to version 26.6.5

---

#### `5.7.35` for Angular 22.2.1

- fix(dropdown): keyboard, focus and ARIA parity
- fix(offcanvas): in-place panel stays interactive, focus returns on close
- fix(modal): focus returns to the toggle on close, initial focus through the focus trap
- ci: run the os matrix only in coreui/coreui-angular
- chore(dependencies): update `@angular/cli` to version 22.2.2
  - `@angular/aria` to version 22.2.2
  - `@angular/cdk` to version 22.2.2
  - `@angular-devkit/schematics` to version 22.2.2
  - `@angular/build` to version 22.2.2
  - `@angular/cli` to version 22.2.2

---

#### `5.7.34` for Angular 22.2.1

- chore(devDependencies): update
  - `@types/node` to version 26.6.4
  - `eslint` to version 10.12.0
  - `jsdom` to version 30.1.2
  - `native-copyfiles` to version 2.1.1
  - `typescript-eslint` to version 8.71.1
- chore(dependabot): automate only minors and patches

---

#### `5.7.32` for Angular 22.2.1

- chore(dependencies): update to Angular 22.2.1
  - `@angular/aria` to version 22.2.1
  - `@angular/cdk` to version 22.2.1
  - `@angular/common` to version 22.2.1
  - `@angular/compiler` to version 22.2.1
  - `@angular/core` to version 22.2.1
  - `@angular/forms` to version 22.2.1
  - `@angular/localize` to version 22.2.1
  - `@angular/platform-browser` to version 22.2.1
  - `@angular/router` to version 22.2.1
  - `@angular-devkit/schematics` to version 22.2.1
  - `@angular/build` to version 22.2.1
  - `@angular/cli` to version 22.2.1
  - `@angular/compiler-cli` to version 22.2.1
  - `@angular/language-service` to version 22.2.1
  - `@types/node` to version 26.6.3
  - `@vitest/coverage-v8` to version 5.0.3
  - `@vitest/ui` to version 5.0.3
  - `ng-packagr` to version 22.2.4
  - `typescript-eslint` to version 8.71.0
  - `vitest` to version 5.0.3

---

#### `5.7.31` for Angular 22.2

- chore(dependencies): update to Angular 22.2.0
  - `@angular/aria` to version 22.2.0
  - `@angular/cdk` to version 22.2.0
  - `@angular/common` to version 22.2.0
  - `@angular/compiler` to version 22.2.0
  - `@angular/core` to version 22.2.0
  - `@angular/forms` to version 22.2.0
  - `@angular/localize` to version 22.2.0
  - `@angular/platform-browser` to version 22.2.0
  - `@angular/router` to version 22.2.0
  - `@angular-devkit/schematics` to version 22.2.0
  - `@angular/build` to version 22.2.0
  - `@angular/cli` to version 22.2.0
  - `@angular/compiler-cli` to version 22.2.0
  - `@angular/language-service` to version 22.2.0
  - `ng-packagr` to version 22.2.1
- chore(dependencies): update to vitest 5.0.1
  - `@vitest/coverage-v8` to version 5.0.1
  - `@vitest/ui` to version 5.0.1
  - `vitest` to version 5.0.1
  - `jsdom` to version 30.1.1
  - `prettier` to version 3.9.9
  - `typescript-eslint` to version 8.70.1

---

#### `5.7.30` for Angular 22.1

- chore(dependencies): update to Angular 22.1.7
  - `@angular/aria` to version 22.1.7
  - `@angular/cdk` to version 22.1.7
  - `@angular/common` to version 22.1.7
  - `@angular/compiler` to version 22.1.7
  - `@angular/core` to version 22.1.7
  - `@angular/forms` to version 22.1.7
  - `@angular/localize` to version 22.1.7
  - `@angular/platform-browser` to version 22.1.7
  - `@angular/router` to version 22.1.7
  - `@angular-devkit/schematics` to version 22.1.8
  - `@angular/build` to version 22.1.8
  - `@angular/cli` to version 22.1.8
  - `@angular/compiler-cli` to version 22.1.7
  - `@angular/language-service` to version 22.1.7
  - `@types/node` to version 26.6.2
  - `angular-eslint` to version 22.5.0
  - `eslint` to version 10.11.0
  - `jsdom` to version 30.1.0
  - `prettier` to version 3.9.8
  - `typescript-eslint` to version 8.70.0

---

#### `5.7.28` for Angular 22.1 

- feat(sidebar-nav): `variant="tree"` draws nested groups as a tree, with a guide line per level and items lined up under the group they belong to
- fix(sidebar-nav): `compact` applies to `c-sidebar-nav` itself, not only to a group's nested item list, so compacting a whole navigation works
- change(sidebar-nav): `dropdownMode="none"` no longer opens a group under the active route on init either, so the route drives nothing; `c-sidebar-nav` passes the mode on to groups written in the template, and nested levels inherit it
- fix(nav-group): keep the group items displayed while they collapse, so closing animates instead of snapping shut
- docs: fix JSDoc comments
- chore(dependencies): update `eslint` to 10.10.0

---

#### `5.7.27` for Angular 22.1 

- docs: fix JSDoc comments

---

#### `5.7.26` for Angular 22.1 

- fix(Offcanvas, Sidebar): clear the backdrop when the component is destroyed
- refactor: `aria-*` attr cleanup
- refactor: `inert` attr cleanup and test
- refactor: `tabindex` attr cleanup and test
- docs: fix JSDoc comments
- chore(dependencies): update to Angular 22.1.5
  - `@angular/aria` to version 22.1.5
  - `@angular/cdk` to version 22.1.5
  - `@angular/common` to version 22.1.5
  - `@angular/compiler` to version 22.1.5
  - `@angular/core` to version 22.1.5
  - `@angular/forms` to version 22.1.5
  - `@angular/localize` to version 22.1.5
  - `@angular/platform-browser` to version 22.1.5
  - `@angular/router` to version 22.1.5
  - `zone.js` to version 0.16.3
  - `@angular-devkit/schematics` to version 22.1.7
  - `@angular/build` to version 22.1.7
  - `@angular/cli` to version 22.1.7
  - `@angular/compiler-cli` to version 22.1.5
  - `@angular/language-service` to version 22.1.5
  - `@types/node` to version 26.4.1

---

#### `5.7.25` for Angular 22.1 

- feat(nav): add `c-nav-group`, `c-nav-group-items` and `c-nav-title`, so a nav group can be written in the template instead of only fed to `c-sidebar-nav` as data; groups accordion per level, and a collapsed group keeps the state of its nested groups
- feat(nav): `variant` accepts `enclosed` and `enclosed-pills`, plus a `role` input defaulting to `navigation`
- feat(nav): `c-nav-item` renders the `cNavLink` anchor when `href` is set, forwarding `active`, `disabled` and `tabindex`
- feat(tabs): `c-tabs-list` accepts the `enclosed` and `enclosed-pills` variants
- fix(nav-link): set the `disabled` attribute only on elements that have one, others get `aria-disabled` and `tabindex="-1"`; an unset numeric binding no longer writes `tabindex="NaN"`, and an active link opens every group above it
- fix(sidebar-nav): keep the group's nav displayed while it collapses, so closing animates instead of snapping shut
- fix(sidebar-nav): `.nav-item` is a block, restoring its top margin
- refactor(sidebar-nav): collapse the group with `cCollapse` and CSS transitions instead of `@angular/animations`
- refactor(sidebar): drop `ChangeDetectionStrategy.Eager` from `c-sidebar`, `c-sidebar-nav` and `c-sidebar-nav-link`
- chore(dependencies): drop `@angular/animations`, no longer used by the library
- chore(dependencies): update `typescript-eslint` to 8.69.0

---

#### `5.7.24` for Angular 22.1 

- fix(backdrop): a backdrop opened during the 300 ms fade-out of the previous one no longer sits on top of it, and `activeBackdrop` is released once its cleanup runs
- test(offcanvas): hide the offcanvas before restoring real timers, so the backdrop cleanup cannot clear `body` overflow in a later test
- chore(dependencies): update to angular-eslint to 22.2.0

---

#### `5.7.23` for Angular 22.1 

- fix(dropdown): set `data-coreui-popper="static"` on the menu when dynamic positioning is off, so the menu spacing and the per-breakpoint alignment classes take effect
- fix(dropdown): dynamic positioning also stands down when the per-breakpoint map is bound on `cDropdownMenu` instead of `c-dropdown`
- test(dropdown): cover the static positioning attribute for the alignment map and for `[popper]="false"`
- refactor(icon): drop the unreachable "icon not found" warning from `IconComponent` and `IconDirective`; a missing icon is still reported by `IconSetService`
- refactor(html-attr): create the attribute effect in the constructor and drop the unused `attrEffect` handle
- test(icon): register the icon set once in the spec setup, so the suite stops logging "not registered" warnings
- chore(dependencies): update to Angular 22.1.4
  - `@angular/animations` to version 22.1.4
  - `@angular/common` to version 22.1.4
  - `@angular/compiler` to version 22.1.4
  - `@angular/core` to version 22.1.4
  - `@angular/forms` to version 22.1.4
  - `@angular/localize` to version 22.1.4
  - `@angular/platform-browser` to version 22.1.4
  - `@angular/router` to version 22.1.4
  - `@angular/compiler-cli` to version 22.1.4
  - `@angular/language-service` to version 22.1.4
  - `@types/node` to version 26.4.0

---

#### `5.7.22` for Angular 22.1 

- feat(dropdown): `alignment` accepts a per-breakpoint map, `[alignment]="{ xs: 'end', lg: 'start' }"`; dynamic positioning stands down for it
- fix(dropdown): apply the `alignment` set on `c-dropdown` to the menu, not only when bound on the menu itself
- fix: `size`/`sizing` inputs across components declare their real unions instead of accepting any string
- docs: correct JSDoc across components so the generated API tables name the right type, value and default
- test(dropdown): cover the per-breakpoint alignment and keep it scoped to its own dropdown

---

#### `5.7.21` for Angular 22.1 

- feat(offcanvas): add container/portal inputs to render offcanvas outside its DOM position
- chore(dependencies): update Angular CDK/CLI and dev dependencies
  - `@angular/aria` to version 22.1.4
  - `@angular/cdk` to version 22.1.4
  - `@angular-devkit/schematics` to version 22.1.6
  - `@angular/build` to version 22.1.6
  - `@angular/cli` to version 22.1.6
  - `@types/node` to version 26.3.0
  - `eslint` to version 10.9.1
  - `typescript-eslint` to version 8.68.0

---

#### `5.7.20` for Angular 22.1 

- feat(modal): add container/portal inputs to render modal outside its DOM position

---

#### `5.7.19` for Angular 22.1 

- feat(search-button): add SearchButton component
- refactor(widgets): templates are computed props from now on
- docs: clean up JSDoc comments across components
- chore(dependencies): update to Angular 22.1.3
  - `@angular/animations` to version 22.1.3
  - `@angular/aria` to version 22.1.3
  - `@angular/cdk` to version 22.1.3
  - `@angular/common` to version 22.1.3
  - `@angular/compiler` to version 22.1.3
  - `@angular/core` to version 22.1.3
  - `@angular/forms` to version 22.1.3
  - `@angular/localize` to version 22.1.3
  - `@angular/platform-browser` to version 22.1.3
  - `@angular/router` to version 22.1.3
  - `@angular-devkit/schematics` to version 22.1.5
  - `@angular/build` to version 22.1.5
  - `@angular/cli` to version 22.1.5
  - `@angular/compiler-cli` to version 22.1.3
  - `@angular/language-service` to version 22.1.3
  - `@vitest/coverage-v8` to version 4.1.11
  - `@vitest/ui` to version 4.1.11
  - `eslint` to version 10.9.0
  - `vitest` to version 4.1.11

---

#### `5.7.18` for Angular 22.1 

- chore(dependencies): update to Angular 22.1.2
  - `@angular/animations` to version 22.1.2
  - `@angular/aria` to version 22.1.2
  - `@angular/cdk` to version 22.1.2
  - `@angular/common` to version 22.1.2
  - `@angular/compiler` to version 22.1.2
  - `@angular/core` to version 22.1.2
  - `@angular/forms` to version 22.1.2
  - `@angular/localize` to version 22.1.2
  - `@angular/platform-browser` to version 22.1.2
  - `@angular/router` to version 22.1.2
  - `@angular-devkit/schematics` to version 22.1.4
  - `@angular/build` to version 22.1.4
  - `@angular/cli` to version 22.1.4
  - `@angular/compiler-cli` to version 22.1.2
  - `@angular/language-service` to version 22.1.2
  - `typescript-eslint` to version 8.67.0

---

#### `5.7.16` for Angular 22.1 

- chore(dependencies): update to Angular 22.1.1
  - `@angular/animations` to version 22.1.1
  - `@angular/common` to version 22.1.1
  - `@angular/compiler` to version 22.1.1
  - `@angular/core` to version 22.1.1
  - `@angular/forms` to version 22.1.1
  - `@angular/localize` to version 22.1.1
  - `@angular/platform-browser` to version 22.1.1
  - `@angular/router` to version 22.1.1
  - `@angular/compiler-cli` to version 22.1.1
  - `@angular/language-service` to version 22.1.1
  - `eslint` to version 10.8.1
- fix(carousel-item): remove logs

---

#### `5.7.15` for Angular 22.1 

- chore(deps): update `@angular/cli` to version 22.1.3
  - `@angular/aria` to version 22.1.1
  - `@angular/cdk` to version 22.1.1
  - `@angular-devkit/schematics` to version 22.1.3
  - `@angular/build` to version 22.1.3
  - `@angular/cli` to version 22.1.3

---

#### `5.7.14` for Angular 22.1 

- refactor(tab-panel): migrate to native CSS animations, cleanups
- refactor(carousel): migrate to native CSS animations, cleanups
- chore(deps): update ng-packagr to version 22.1.1
- chore(deps): bump actions/stale in the github-actions group

---

#### `5.7.13` for Angular 22.1

- refactor(collapse): migrate to native CSS animations, cleanups
- fix(navbar): restore initial animate input for collapse, cleanups
- test(page-item): fix 'Test timed out' – remove unnecessary async await
- chore(dependencies): update typescript-eslint to version 8.66.0

---

#### `5.7.12` for Angular 22.1

- refactor(alert): migrate to native CSS animations, cleanups
- test(alert): migrate to native CSS animations, cleanups
- chore(dependencies): update angular-cli
  - `@angular-devkit/schematics` to version 22.1.2
  - `@angular/build` to version 22.1.2
  - `@angular/cli` to version 22.1.2

---

#### `5.7.11` for Angular 22.1

- chore(dependencies): update to Angular 22.1
  - `@angular/animations` to version 22.1.0
  - `@angular/aria` to version 22.1.0
  - `@angular/cdk` to version 22.1.0
  - `@angular/common` to version 22.1.0
  - `@angular/compiler` to version 22.1.0
  - `@angular/core` to version 22.1.0
  - `@angular/forms` to version 22.1.0
  - `@angular/localize` to version 22.1.0
  - `@angular/platform-browser` to version 22.1.0
  - `@angular/router` to version 22.1.0
  - `@angular-devkit/schematics` to version 22.1.1
  - `@angular/build` to version 22.1.1
  - `@angular/cli` to version 22.1.1
  - `@angular/compiler-cli` to version 22.1.0
  - `@angular/language-service` to version 22.1.0
  - `@types/node` to version 26.1.2
  - `jsdom` to version 30.0.1
  - `ng-packagr` to version 22.1.0
- test: migrate from karma/jasmine to vitest

---

#### `5.7.10` for Angular 22

- docs(api): document the icon inputs and sidebar-nav dropdown mode
- docs(api): document the theme, column and sidebar-nav inputs
- docs(api): document inputs and outputs the docs already describe
- fix(avatar): NG8021: Without an explicit main trigger, @defer defaults to 'idle' and prefetch may have no effect.
- chore(dependencies): update to Angular 22.0.8
  - `@angular-devkit/schematics` @ "22.0.8" (was "22.0.7")
  - `@angular/build` @ "22.0.8" (was "22.0.7")
  - `@angular/cli` @ "22.0.8" (was "22.0.7")
  - `@angular/compiler-cli` @ "22.0.8" (was "22.0.7")
  - `@angular/language-service` @ "22.0.8" (was "22.0.7")
  - `@angular/animations` @ "22.0.8" (was "22.0.7")
  - `@angular/aria` @ "22.0.6" (was "22.0.5")
  - `@angular/cdk` @ "22.0.6" (was "22.0.5")
  - `@angular/common` @ "22.0.8" (was "22.0.7")
  - `@angular/compiler` @ "22.0.8" (was "22.0.7")
  - `@angular/core` @ "22.0.8" (was "22.0.7")
  - `@angular/forms` @ "22.0.8" (was "22.0.7")
  - `@angular/localize` @ "22.0.8" (was "22.0.7")
  - `@angular/platform-browser` @ "22.0.8" (was "22.0.7")
  - `@angular/router` @ "22.0.8" (was "22.0.7")
  - `eslint` @ "10.8.0" (was "10.7.0")
  - `ng-packagr` @ "22.0.2" (was "22.0.1")

---

#### `5.7.9` for Angular 22

- fix(tooltip): dismiss tooltip on `Escape` key (WCAG 1.4.13) - closes #268
- test(tooltip): dismiss tooltip on `Escape` key
- fix(popover): dismiss popover on `Escape` key (WCAG 1.4.13) - closes #268
- test(popover): dismiss popover on `Escape` key
- fix(modal): dismiss modal on `Escape` `keydown`, ensuring consistent handling of the `Escape` key

---

#### `5.7.8` for Angular 22

- fix(navbar): responsive auto-collapse (expand breakpoint) never activates - closes #269
- test(navbar): add BreakpointObserver integration tests
- fix(dropdown-toggle): visibleChange subscription not torn down in some cases (leak on destroy) - closes #270
- ci: pin GitHub Actions to full commit SHAs, bump to current versions
- ci: set least-privilege permissions (contents: read) on check workflows

---

#### `5.7.6` for Angular 22

- refactor(tabs): remove ChangeDetectionStrategy.Eager
- refactor(offcanvas): add ngAcceptInputType for boolean inputs
- fix(chartjs): TS2883: The inferred type cannot be named without a reference to 'DeepPartialObject'. This is likely not portable. A type annotation is necessary.
- chore(dependencies): update to Angular 22.0.7
  - `@angular-devkit/schematics` @ "22.0.7" (was "22.0.6")
  - `@angular/build` @ "22.0.7" (was "22.0.6")
  - `@angular/cli` @ "22.0.7" (was "22.0.6")
  - `@angular/compiler-cli` @ "22.0.7" (was "22.0.6")
  - `@angular/language-service` @ "22.0.7" (was "22.0.6")
  - `@angular/animations` @ "22.0.7" (was "22.0.6")
  - `@angular/aria` @ "22.0.5" (was "22.0.4")
  - `@angular/cdk` @ "22.0.5" (was "22.0.4")
  - `@angular/common` @ "22.0.7" (was "22.0.6")
  - `@angular/compiler` @ "22.0.7" (was "22.0.6")
  - `@angular/core` @ "22.0.7" (was "22.0.6")
  - `@angular/forms` @ "22.0.7" (was "22.0.6")
  - `@angular/localize` @ "22.0.7" (was "22.0.6")
  - `@angular/platform-browser` @ "22.0.7" (was "22.0.6")
  - `@angular/router` @ "22.0.7" (was "22.0.6")
  - `typescript-eslint` @ "8.64.0" (was "8.63.0")

---

#### `5.7.4` for Angular 22

- refactor(toast): migrate to native CSS animations
- refactor: update components to default Angular 22 changeDetectionStrategy
- chore(eslint.config): use defineConfig()
- chore(dependencies): update to Angular 22.0.6
  - `@angular-devkit/schematics` @ "22.0.6" (was "22.0.5")
  - `@angular/build` @ "22.0.6" (was "22.0.5")
  - `@angular/cli` @ "22.0.6" (was "22.0.5")
  - `@angular/compiler-cli` @ "22.0.6" (was "22.0.5")
  - `@angular/language-service` @ "22.0.6" (was "22.0.5")
  - `@angular/animations` @ "22.0.6" (was "22.0.5")
  - `@angular/aria` @ "22.0.4" (was "22.0.3")
  - `@angular/cdk` @ "22.0.4" (was "22.0.3")
  - `@angular/common` @ "22.0.6" (was "22.0.5")
  - `@angular/compiler` @ "22.0.6" (was "22.0.5")
  - `@angular/core` @ "22.0.6" (was "22.0.5")
  - `@angular/forms` @ "22.0.6" (was "22.0.5")
  - `@angular/localize` @ "22.0.6" (was "22.0.5")
  - `@angular/platform-browser` @ "22.0.6" (was "22.0.5")
  - `@angular/router` @ "22.0.6" (was "22.0.5")
  - `@types/node` @ "24.13.3" (was "24.13.2")
  - `angular-eslint` @ "22.1.0" (was "22.0.0")
  - `eslint` @ "10.7.0" (was "10.6.0")
  - `prettier` @ "3.9.5" (was "3.9.4")
  - `typescript-eslint` @ "8.63.0" (was "8.62.1")

---

#### `5.7.3` for Angular 22

- fix(Icon): escape title to prevent XSS via bypassSecurityTrustHtml
- docs: add SECURITY.md
- docs: update CoreUI Icons URL to coreui.io/icons
- chore(deps): bump the github-actions group with 2 updates
- chore(dependencies): update to Angular 22.0.5
  - `@angular-devkit/schematics` @ "22.0.5" (was "22.0.1")
  - `@angular/build` @ "22.0.5" (was "22.0.1")
  - `@angular/cli` @ "22.0.5" (was "22.0.1")
  - `@angular/compiler-cli` @ "22.0.5" (was "22.0.1")
  - `@angular/language-service` @ "22.0.5" (was "22.0.1")
  - `@angular/animations` @ "22.0.5" (was "22.0.1")
  - `@angular/aria` @ "22.0.3" (was "22.0.1")
  - `@angular/cdk` @ "22.0.3" (was "22.0.1")
  - `@angular/common` @ "22.0.5" (was "22.0.1")
  - `@angular/compiler` @ "22.0.5" (was "22.0.1")
  - `@angular/core` @ "22.0.5" (was "22.0.1")
  - `@angular/forms` @ "22.0.5" (was "22.0.1")
  - `@angular/localize` @ "22.0.5" (was "22.0.1")
  - `@angular/platform-browser` @ "22.0.5" (was "22.0.1")
  - `@angular/router` @ "22.0.5" (was "22.0.1")
  - `ng-packagr` @ "22.0.1" (was "22.0.0")
  - `eslint` @ "10.6.0" (was "10.5.0")
  - `prettier` @ "3.9.4" (was "3.8.4")
  - `typescript-eslint` @ "8.62.1" (was "8.61.0")

---


#### `5.7.2` for Angular 22

- chore(dependencies): update to Angular 22.0.1
  - `@angular-devkit/schematics` @ "22.0.1" (was "22.0.0")
  - `@angular/build` @ "22.0.1" (was "22.0.0")
  - `@angular/cli` @ "22.0.1" (was "22.0.0")
  - `@angular/compiler-cli` @ "22.0.1" (was "22.0.0")
  - `@angular/language-service` @ "22.0.1" (was "22.0.0")
  - `@angular/animations` @ "22.0.1" (was "22.0.0")
  - `@angular/aria` @ "22.0.1" (was "22.0.0")
  - `@angular/cdk` @ "22.0.1" (was "22.0.0")
  - `@angular/common` @ "22.0.1" (was "22.0.0")
  - `@angular/compiler` @ "22.0.1" (was "22.0.0")
  - `@angular/core` @ "22.0.1" (was "22.0.0")
  - `@angular/forms` @ "22.0.1" (was "22.0.0")
  - `@angular/localize` @ "22.0.1" (was "22.0.0")
  - `@angular/platform-browser` @ "22.0.1" (was "22.0.0")
  - `@angular/router` @ "22.0.1" (was "22.0.0")
  - `@types/node` @ "24.13.2" (was "24.13.1")
  - `eslint` @ "10.5.0" (was "10.4.1")

---

#### `5.7.1` for Angular 22

- chore(dependencies): add angular aria package
- chore: minor config updates and cleanups

---

#### `5.7.0` for Angular 22

- chore(dependencies): update to `Angular 22.0.0`
  - `@angular-devkit/schematics` @ "22.0.0" (was "21.2.12")
  - `@angular/build` @ "22.0.0" (was "21.2.12")
  - `@angular/cli` @ "22.0.0" (was "21.2.12")
  - `@angular/compiler-cli` @ "22.0.0" (was "21.2.14")
  - `@angular/language-service` @ "22.0.0" (was "21.2.14")
  - `@angular/animations` @ "22.0.0" (was "21.2.14")
  - `@angular/cdk` @ "22.0.0" (was "21.2.12")
  - `@angular/common` @ "22.0.0" (was "21.2.14")
  - `@angular/compiler` @ "22.0.0" (was "21.2.14")
  - `@angular/core` @ "22.0.0" (was "21.2.14")
  - `@angular/forms` @ "22.0.0" (was "21.2.14")
  - `@angular/localize` @ "22.0.0" (was "21.2.14")
  - `@angular/platform-browser` @ "22.0.0" (was "21.2.14")
  - `@angular/router` @ "22.0.0" (was "21.2.14")
  - `@types/node` @ "24.13.1" (was "24.12.4")
  - `angular-eslint` @ "22.0.0" (was "21.4.0")
  - `eslint` @ "10.4.1" (was "10.4.0")
  - `jasmine-core` @ "6.3.0" (was "6.2.0")
  - `native-copyfiles` @ "2.0.3" (was "2.0.1")
  - `ng-packagr` @ "22.0.0" (was "21.2.3")
  - `typescript` @ "6.0.3" (was "5.9.3")
  - `typescript-eslint` @ "8.61.0" (was "8.59.4")
- chore: add 'istanbul-lib-instrument' to 'devDependencies' for Karma unit testing
  - `istanbul-lib-instrument` @ "6.0.3"
- chore: add `ChangeDetectionStrategy.Eager` to applicable components
- chore(tsconfig): disable the `nullishCoalescingNotNullable` & `optionalChainNotNullable` extended diagnostics
- chore(dependencies): tmp <0.2.6 vulnerability
- chore(tsconfig): migrate baseUrl to TS6
- chore(tsconfig): migrate rootDir to TS6
- chore(schematics): migrate `module` and `moduleResolution` to `nodenext` 

---
#### `5.6.25`

- fix(Icon): escape title to prevent XSS via bypassSecurityTrustHtml
- chore: add Dependabot config
- docs: add SECURITY.md
- docs: update CoreUI Icons URL to coreui.io/icons
- chore(dependencies): update to `Angular 21.2.17`
    - `@angular-devkit/schematics` @ "21.2.18" (was "21.2.12")
    - `@angular/build` @ "21.2.18" (was "21.2.12")
    - `@angular/cli` @ "21.2.18" (was "21.2.12")
    - `@angular/compiler-cli` @ "21.2.17" (was "21.2.14")
    - `@angular/language-service` @ "21.2.17" (was "21.2.14")
    - `@angular/animations` @ "21.2.17" (was "21.2.14")
    - `@angular/cdk` @ "21.2.14" (was "21.2.12")
    - `@angular/common` @ "21.2.17" (was "21.2.14")
    - `@angular/compiler` @ "21.2.17" (was "21.2.14")
    - `@angular/core` @ "21.2.17" (was "21.2.14")
    - `@angular/forms` @ "21.2.17" (was "21.2.14")
    - `@angular/localize` @ "21.2.17" (was "21.2.14")
    - `@angular/platform-browser` @ "21.2.17" (was "21.2.14")
    - `@angular/router` @ "21.2.17" (was "21.2.14")
    - `@types/node` @ "24.13.2" (was "24.12.4")
    - `eslint` @ "10.6.0" (was "10.4.0")
    - `jasmine-core` @ "6.3.0" (was "6.2.0")
    - `native-copyfiles` @ "2.0.3" (was "2.0.1")
    - `ng-packagr` @ "21.2.5" (was "21.2.3")
    - `prettier` @ "3.9.4" (was "3.8.3")
    - `typescript-eslint` @ "8.62.1" (was "8.59.4")

---
#### `5.6.24`

- fix(sidebar-nav-group): does not get `show` class when child router link is active; close #251 - thanks @ghdevacct
- fix(sidebar-nav): `dropdownMode="close"` fails to close opened inactive sidebar-nav-group; move SidebarNavGroupService provider to SidebarNav
- chore(dependencies): update to `Angular 21.2.14`
  - `@angular-devkit/schematics` @ "21.2.12" (was "21.2.10")
  - `@angular/build` @ "21.2.12" (was "21.2.10")
  - `@angular/cli` @ "21.2.12" (was "21.2.10")
  - `@angular/compiler-cli` @ "21.2.14" (was "21.2.12")
  - `@angular/language-service` @ "21.2.14" (was "21.2.12")
  - `@angular/animations` @ "21.2.14" (was "21.2.12")
  - `@angular/cdk` @ "21.2.12" (was "21.2.10")
  - `@angular/common` @ "21.2.14" (was "21.2.12")
  - `@angular/compiler` @ "21.2.14" (was "21.2.12")
  - `@angular/core` @ "21.2.14" (was "21.2.12")
  - `@angular/forms` @ "21.2.14" (was "21.2.12")
  - `@angular/localize` @ "21.2.14" (was "21.2.12")
  - `@angular/platform-browser` @ "21.2.14" (was "21.2.12")
  - `@angular/router` @ "21.2.14" (was "21.2.12")
  - `@types/node` @ "24.12.4" (was "24.12.3")
  - `angular-eslint` @ "21.4.0" (was "21.3.1")
  - `eslint` @ "10.4.0" (was "10.3.0")
  - `typescript-eslint` @ "8.59.4" (was "8.59.2")

---
#### `5.6.23`

- test(backdrop): fix paddingRight testing issue
- chore(dependencies): update to `Angular 21.2.12`
  - `@angular-devkit/schematics` @ "21.2.10" (was "21.2.8")
  - `@angular/build` @ "21.2.10" (was "21.2.8")
  - `@angular/cli` @ "21.2.10" (was "21.2.8")
  - `@angular/compiler-cli` @ "21.2.12" (was "21.2.10")
  - `@angular/language-service` @ "21.2.12" (was "21.2.10")
  - `@angular/animations` @ "21.2.12" (was "21.2.10")
  - `@angular/cdk` @ "21.2.10" (was "21.2.8")
  - `@angular/common` @ "21.2.12" (was "21.2.10")
  - `@angular/compiler` @ "21.2.12" (was "21.2.10")
  - `@angular/core` @ "21.2.12" (was "21.2.10")
  - `@angular/forms` @ "21.2.12" (was "21.2.10")
  - `@angular/localize` @ "21.2.12" (was "21.2.10")
  - `@angular/platform-browser` @ "21.2.12" (was "21.2.10")
  - `@angular/router` @ "21.2.12" (was "21.2.10")
  - `zone.js` @ "0.16.2" (was "0.16.1")
  - `@types/node` @ "24.12.3" (was "24.12.2")
  - `eslint` @ "10.3.0" (was "10.2.1")
  - `typescript-eslint` @ "8.59.2" (was "8.59.0")

---

#### `5.6.22`

- chore(dependencies): update to `Angular 21.2.10`
  - `@angular/animations` @ "21.2.10" (was "21.2.5")
  - `@angular/cdk` @ "21.2.8" (was "21.2.3")
  - `@angular/common` @ "21.2.10" (was "21.2.5")
  - `@angular/compiler` @ "21.2.10" (was "21.2.5")
  - `@angular/core` @ "21.2.10" (was "21.2.5")
  - `@angular/forms` @ "21.2.10" (was "21.2.5")
  - `@angular/localize` @ "21.2.10" (was "21.2.5")
  - `@angular/platform-browser` @ "21.2.10" (was "21.2.5")
  - `@angular/router` @ "21.2.10" (was "21.2.5")
  - `@angular-devkit/schematics` @ "21.2.8" (was "21.2.3")
  - `@angular/build` @ "21.2.8" (was "21.2.3")
  - `@angular/cli` @ "21.2.8" (was "21.2.3")
  - `@angular/compiler-cli` @ "21.2.10" (was "21.2.5")
  - `@angular/language-service` @ "21.2.10" (was "21.2.5")
  - `eslint` @ "10.2.1" (was "10.1.0")
  - `jasmine-core` @ "6.2.0" (was "6.1.0")
  - `ng-packagr` @ "21.2.3" (was "21.2.1")
  - `prettier` @ "3.8.3" (was "3.8.1")
  - `typescript-eslint` @ "8.59.0" (was "8.57.1")
  - `lodash-es` @ "4.18.1" (was "4.17.23")
- chore(dependencies): patch vulnerabilities:
  - `@hono/node-server`: https://github.com/advisories/GHSA-92pp-h63x-v22m
  - `brace-expansion`: https://github.com/advisories/GHSA-f886-m6hf-6m8v
  - `follow-redirects`: https://github.com/advisories/GHSA-r4q5-vmmm-2653
  - `hono`: 
    - https://github.com/advisories/GHSA-26pp-8wgv-hjvm
    - https://github.com/advisories/GHSA-r5rp-j6wh-rvv4
    - https://github.com/advisories/GHSA-xpcf-pg52-r92g
    - https://github.com/advisories/GHSA-xf4j-xp2r-rqqx
    - https://github.com/advisories/GHSA-wmmm-f939-6g9c
    - https://github.com/advisories/GHSA-458j-xx4x-4375
  - `lodash`:
    - https://github.com/advisories/GHSA-r5fr-rjxr-66jc
    - https://github.com/advisories/GHSA-f23m-r3pf-42rh
  - `path-to-regexp`:
    - https://github.com/advisories/GHSA-j3q9-mxjg-w52f
    - https://github.com/advisories/GHSA-27v5-c462-wpq7
  - `picomatch`:
    - https://github.com/advisories/GHSA-3v7f-55p6-f55p
    - https://github.com/advisories/GHSA-c2c7-rcm5-vvqj

---

#### `5.6.21`

- chore(dependencies): update to `Angular 21.2.5`
  - `@angular-devkit/schematics` @ "21.2.3" (was "21.2.2")
  - `@angular/build` @ "21.2.3" (was "21.2.2")
  - `@angular/cli` @ "21.2.3" (was "21.2.2")
  - `@angular/compiler-cli` @ "21.2.5" (was "21.2.3")
  - `@angular/language-service` @ "21.2.5" (was "21.2.3")
  - `@angular/animations` @ "21.2.5" (was "21.2.3")
  - `@angular/cdk` @ "21.2.3" (was "21.2.2")
  - `@angular/common` @ "21.2.5" (was "21.2.3")
  - `@angular/compiler` @ "21.2.5" (was "21.2.3")
  - `@angular/core` @ "21.2.5" (was "21.2.3")
  - `@angular/forms` @ "21.2.5" (was "21.2.3")
  - `@angular/localize` @ "21.2.5" (was "21.2.3")
  - `@angular/platform-browser` @ "21.2.5" (was "21.2.3")
  - `@angular/router` @ "21.2.5" (was "21.2.3")
  - `ng-packagr` @ "21.2.1" (was "21.2.0")
  - `angular-eslint` @ "21.3.1" (was "21.3.0")
  - `eslint` @ "10.1.0" (was "10.0.3")
  - `typescript-eslint` @ "8.57.1" (was "8.57.0")
- chore(dependencies): patch `flatted` vulnerability https://github.com/advisories/GHSA-rf6f-7fwh-wjgh
- chore(dependencies): patch `socket.io-parser` vulnerability https://github.com/advisories/GHSA-677m-j7p3-52f9
- chore(dependencies): overrides `undici` version to `^7.24.2` to mitigate vulnerabilities
  - Undici Malicious WebSocket 64-bit length overflows parser and crashes the client - https://github.com/advisories/GHSA-f269-vfmq-vjvj
  - Undici has an HTTP Request/Response Smuggling issue - https://github.com/advisories/GHSA-2mjp-6q6p-2qxm
  - Undici has Unbounded Memory Consumption in WebSocket permessage-deflate Decompression - https://github.com/advisories/GHSA-vrm6-8vpv-qv8q
  - Undici has Unhandled Exception in WebSocket Client Due to Invalid server_max_window_bits Validation - https://github.com/advisories/GHSA-v9p9-hfj2-hcw8
  - Undici has CRLF Injection in undici via `upgrade` option - https://github.com/advisories/GHSA-4992-7rv2-5pvq
  - Undici has Unbounded Memory Consumption in its DeduplicationHandler via Response Buffering that leads to DoS - https://github.com/advisories/GHSA-phc3-fgpg-7m6h

---

#### `5.6.20`

- chore(dependencies): update to `Angular 21.2.3`
  - `@angular-devkit/schematics` @ "21.2.2" (was "21.2.1")
  - `@angular/build` @ "21.2.2" (was "21.2.1")
  - `@angular/cli` @ "21.2.2" (was "21.2.1")
  - `@angular/compiler-cli` @ "21.2.3" (was "21.2.1")
  - `@angular/language-service` @ "21.2.3" (was "21.2.1")
  - `typescript-eslint` @ "8.57.0" (was "8.56.1")
  - `@angular/animations` @ "21.2.3" (was "21.2.1")
  - `@angular/cdk` @ "21.2.2" (was "21.2.1")
  - `@angular/common` @ "21.2.3" (was "21.2.1")
  - `@angular/compiler` @ "21.2.3" (was "21.2.1")
  - `@angular/core` @ "21.2.3" (was "21.2.1")
  - `@angular/forms` @ "21.2.3" (was "21.2.1")
  - `@angular/localize` @ "21.2.3" (was "21.2.1")
  - `@angular/platform-browser` @ "21.2.3" (was "21.2.1")
  - `@angular/router` @ "21.2.3" (was "21.2.1")
- chore(dependencies): patch `hono` vulnerabilities https://github.com/advisories/GHSA-v8w9-8mx6-g223

---

#### `5.6.19` 

- chore(devDependencies): cli update to `Angular 21.2.1`
  - `@angular-devkit/schematics` @ "21.2.1" (was "21.2.0")
  - `@angular/build` @ "21.2.1" (was "21.2.0")
  - `@angular/cli` @ "21.2.1" (was "21.2.0")
  - `@types/node` @ "24.12.0" (was "24.11.0")
- chore(devDependencies): eslint update to `10.0.3`
  - `angular-eslint` @ "21.3.0" (was "21.2.0")
  - `eslint` @ "10.0.3" (was "9.39.3")
  - `@eslint/js` @ "10.0.1" 

---

#### `5.6.18`

- chore(dependencies): update to `Angular 21.2.1`
  - `@angular/compiler-cli` @ "21.2.1" (was "21.2.0")
  - `@angular/language-service` @ "21.2.1" (was "21.2.0")
  - `@angular/animations` @ "21.2.1" (was "21.2.0")
  - `@angular/cdk` @ "21.2.1" (was "21.2.0")
  - `@angular/common` @ "21.2.1" (was "21.2.0")
  - `@angular/compiler` @ "21.2.1" (was "21.2.0")
  - `@angular/core` @ "21.2.1" (was "21.2.0")
  - `@angular/forms` @ "21.2.1" (was "21.2.0")
  - `@angular/localize` @ "21.2.1" (was "21.2.0")
  - `@angular/platform-browser` @ "21.2.1" (was "21.2.0")
  - `@angular/router` @ "21.2.1" (was "21.2.0")
  - `@types/node` @ "24.11.0" (was "24.10.15")
- chore(dependencies): patch `@hono/node-server` vulnerability https://github.com/advisories/GHSA-wc8c-qw6v-h7f6
- chore(dependencies): patch `hono` vulnerabilities https://github.com/advisories/GHSA-5pq2-9x2x-5p6w https://github.com/advisories/GHSA-p6xx-57qc-3wxr https://github.com/advisories/GHSA-q5qw-h33p-qvwr
- chore(dependencies): patch `immutable` vulnerability https://github.com/advisories/GHSA-wf6x-7x77-mvgw
- chore(dependencies): patch `tar` vulnerability https://github.com/advisories/GHSA-qffp-2rhf-9h96

---

#### `5.6.17`

- chore(dependencies): update to `Angular 21.2.0`
  - `@angular-devkit/schematics` @ "21.2.0" (was "21.1.5")
  - `@angular/build` @ "21.2.0" (was "21.1.5")
  - `@angular/cli` @ "21.2.0" (was "21.1.5")
  - `@angular/compiler-cli` @ "21.2.0" (was "21.1.5")
  - `@angular/language-service` @ "21.2.0" (was "21.1.5")
  - `@angular/animations` @ "21.2.0" (was "21.1.5")
  - `@angular/cdk` @ "21.2.0" (was "21.1.5")
  - `@angular/common` @ "21.2.0" (was "21.1.5")
  - `@angular/compiler` @ "21.2.0" (was "21.1.5")
  - `@angular/core` @ "21.2.0" (was "21.1.5")
  - `@angular/forms` @ "21.2.0" (was "21.1.5")
  - `@angular/localize` @ "21.2.0" (was "21.1.5")
  - `@angular/platform-browser` @ "21.2.0" (was "21.1.5")
  - `@angular/router` @ "21.2.0" (was "21.1.5")
  - `ng-packagr` @ "21.2.0" (was "21.1.0")
  - `@types/node` @ "24.10.15" (was "24.10.13")
- fix(chartjs.component): side chart animation issue, rollback to afterRenderEffect

---

#### `5.6.16`

- fix(chartjs.component): TypeError: Cannot read properties of null (reading 'ownerDocument')
- chore(dependencies): update eslint to 9.39.3
- ci(github): update actions/checkout and actions/setup-node to v6

---

#### `5.6.15`

- refactor(chartjs): remove ngOnChanges and afterRenderEffect, use effects instead, cleanups
- test(chartjs): add missing tests for input, event emissions, configuration etc
- chore(dependencies): update to `Angular 21.1.5`
  - `@angular-devkit/schematics` @ "21.1.5" (was "21.1.4")
  - `@angular/build` @ "21.1.5" (was "21.1.4")
  - `@angular/cli` @ "21.1.5" (was "21.1.4")
  - `@angular/compiler-cli` @ "21.1.5" (was "21.1.4")
  - `@angular/language-service` @ "21.1.5" (was "21.1.4")
  - `@angular/animations` @ "21.1.5" (was "21.1.4")
  - `@angular/cdk` @ "21.1.5" (was "21.1.4")
  - `@angular/common` @ "21.1.5" (was "21.1.4")
  - `@angular/compiler` @ "21.1.5" (was "21.1.4")
  - `@angular/core` @ "21.1.5" (was "21.1.4")
  - `@angular/forms` @ "21.1.5" (was "21.1.4")
  - `@angular/localize` @ "21.1.5" (was "21.1.4")
  - `@angular/platform-browser` @ "21.1.5" (was "21.1.4")
  - `@angular/router` @ "21.1.5" (was "21.1.4")
  - `zone.js` @ "0.16.1" (was "0.16.0")
  - `jasmine-core` @ "6.1.0" (was "6.0.1")
  - `typescript-eslint` @ "8.56.1" (was "8.55.0")
- chore(dependencies): patch `minimatch` vulnerability https://github.com/isaacs/minimatch/security/advisories/GHSA-3ppc-4f35-3m26 (including legacy versions) - npm audit false positive
- ci(github): update node version to 24.x in workflows configuration files

---

#### `5.6.13`

- refactor(modal): migrate to native CSS animations
- fix(modal): firefox show animation timing issue
- fix(modal): remove backdrop OnDestroy
- test(modal): add missing tests
- refactor(offcanvas): migrate to native CSS animations	
- test(offcanvas): update tests
- fix(backdrop.service): remove backdrop element if present on the body
- test(backdrop.service): add missing tests
- chore(dependencies): update to `Angular 21.1.4`
  - `@angular-devkit/schematics` @ "21.1.4" (was "21.1.2")
  - `@angular/build` @ "21.1.4" (was "21.1.2")
  - `@angular/cli` @ "21.1.4" (was "21.1.2")
  - `@angular/compiler-cli` @ "21.1.4" (was "21.1.3")
  - `@angular/language-service` @ "21.1.4" (was "21.1.3")
  - `@angular/animations` @ "21.1.4" (was "21.1.3")
  - `@angular/cdk` @ "21.1.4" (was "21.1.3")
  - `@angular/common` @ "21.1.4" (was "21.1.3")
  - `@angular/compiler` @ "21.1.4" (was "21.1.3")
  - `@angular/core` @ "21.1.4" (was "21.1.3")
  - `@angular/forms` @ "21.1.4" (was "21.1.3")
  - `@angular/localize` @ "21.1.4" (was "21.1.3")
  - `@angular/platform-browser` @ "21.1.4" (was "21.1.3")
  - `@angular/router` @ "21.1.4" (was "21.1.3")
  - `@types/node` @ "24.10.13" (was "24.10.10")
  - `typescript-eslint` @ "8.55.0" (was "8.54.0")
- chore(devDependencies): remove `copyfiles`, use `native-copyfiles` instead
- chore(dependencies): remove overrides `@modelcontextprotocol/sdk` version to `^1.26.0`

---

#### `5.6.12`

- chore(dependencies): update to `Angular 21.1.3`
  - `@angular/compiler-cli` @ "21.1.3" (was "21.1.2")
  - `@angular/language-service` @ "21.1.3" (was "21.1.2")
  - `@angular/animations` @ "21.1.3" (was "21.1.2")
  - `@angular/cdk` @ "21.1.3" (was "21.1.2")
  - `@angular/common` @ "21.1.3" (was "21.1.2")
  - `@angular/compiler` @ "21.1.3" (was "21.1.2")
  - `@angular/core` @ "21.1.3" (was "21.1.2")
  - `@angular/forms` @ "21.1.3" (was "21.1.2")
  - `@angular/localize` @ "21.1.3" (was "21.1.2")
  - `@angular/platform-browser` @ "21.1.3" (was "21.1.2")
  - `@angular/router` @ "21.1.3" (was "21.1.2")
  - `@types/node` @ "24.10.10" (was "24.10.9")
  - `angular-eslint` @ "21.2.0" (was "21.1.0")
- chore(dependencies): `@isaacs/brace-expansion` vulnerability https://github.com/advisories/GHSA-7h2j-956f-4vf2
- chore(dependencies): `@modelcontextprotocol/sdk` vulnerability https://github.com/advisories/GHSA-345p-7cg4-v4c7

---

#### `5.6.10`

- chore(dependencies): update jasmine to v6
- chore(dependencies): update to `Angular 21.1.2`
  - `@angular-devkit/schematics` @ "21.1.2" (was "21.1.1")
  - `@angular/build` @ "21.1.2" (was "21.1.1")
  - `@angular/cli` @ "21.1.2" (was "21.1.1")
  - `@angular/cdk` @ "21.1.2" (was "21.1.1")
  - `@angular/compiler-cli` @ "21.1.2" (was "21.1.1")
  - `@angular/language-service` @ "21.1.2" (was "21.1.1")
  - `@angular/animations` @ "21.1.2" (was "21.1.1")
  - `@angular/common` @ "21.1.2" (was "21.1.1")
  - `@angular/compiler` @ "21.1.2" (was "21.1.1")
  - `@angular/core` @ "21.1.2" (was "21.1.1")
  - `@angular/forms` @ "21.1.2" (was "21.1.1")
  - `@angular/localize` @ "21.1.2" (was "21.1.1")
  - `@angular/platform-browser` @ "21.1.2" (was "21.1.1")
  - `@angular/router` @ "21.1.2" (was "21.1.1")
  - `@types/jasmine` @ "6.0.0" (was "5.1.15")
  - `jasmine-core` @ "6.0.1" (was "5.13.0")
  - `karma-jasmine-html-reporter` @ "2.2.0" (was "2.1.0")

---

#### `5.6.9`

- chore(dependencies): update to `Angular 21.1.1`
  - `@angular-devkit/schematics` @ "21.1.1" (was "21.1.0")
  - `@angular/build` @ "21.1.1" (was "21.1.0")
  - `@angular/cli` @ "21.1.1" (was "21.1.0")
  - `@angular/compiler-cli` @ "21.1.1" (was "21.1.0")
  - `@angular/language-service` @ "21.1.1" (was "21.1.0")
  - `@angular/animations` @ "21.1.1" (was "21.1.0")
  - `@angular/cdk` @ "21.1.1" (was "21.1.0")
  - `@angular/common` @ "21.1.1" (was "21.1.0")
  - `@angular/compiler` @ "21.1.1" (was "21.1.0")
  - `@angular/core` @ "21.1.1" (was "21.1.0")
  - `@angular/forms` @ "21.1.1" (was "21.1.0")
  - `@angular/localize` @ "21.1.1" (was "21.1.0")
  - `@angular/platform-browser` @ "21.1.1" (was "21.1.0")
  - `@angular/router` @ "21.1.1" (was "21.1.0")
  - `lodash-es` @ "4.17.23" (was "4.17.22")
  - `prettier` @ "3.8.1" (was "3.8.0")
  - `typescript-eslint` @ "8.54.0" (was "8.53.0")
- chore(dependencies): tar vulnerability https://github.com/advisories/GHSA-r6q2-hw4h-h46w
- chore(dependencies): lodash vulnerability https://github.com/advisories/GHSA-xxjr-mmjv-4gpg
- chore(dependencies): remove overrides `undici` version to `^7.18.2`

---

#### `5.6.8`

- fix(tooltip): tooltip trigger failure on quick double-entry mouse hover movements
- fix(popover): popover trigger failure on quick double-entry mouse hover movements

---

#### `5.6.7` 

- chore(dependencies): update to `Angular 21.1`
    - `@angular-devkit/schematics` @ "21.1.0" (was "21.0.5")
    - `@angular/build` @ "21.1.0" (was "21.0.5")
    - `@angular/cli` @ "21.1.0" (was "21.0.5")
    - `@angular/compiler-cli` @ "21.1.0" (was "21.0.8")
    - `@angular/language-service` @ "21.1.0" (was "21.0.8")
    - `@angular/animations` @ "21.1.0" (was "21.0.8")
    - `@angular/cdk` @ "21.1.0" (was "21.0.6")
    - `@angular/common` @ "21.1.0" (was "21.0.8")
    - `@angular/compiler` @ "21.1.0" (was "21.0.8")
    - `@angular/core` @ "21.1.0" (was "21.0.8")
    - `@angular/forms` @ "21.1.0" (was "21.0.8")
    - `@angular/localize` @ "21.1.0" (was "21.0.8")
    - `@angular/platform-browser` @ "21.1.0" (was "21.0.8")
    - `@angular/router` @ "21.1.0" (was "21.0.8")
    - `@types/node` @ "24.10.9" (was "24.10.8")
    - `ng-packagr` @ "21.1.0" (was "21.0.1")
    - `prettier` @ "3.8.0" (was "3.7.4")
- chore(dependencies): overrides `undici` version to `^7.18.2` to mitigate 2 [low severity vulnerabilities](https://github.com/advisories/GHSA-g9mf-h72j-4rw9)

---

#### `5.6.6`

- refactor(dropdown): border radius cleanup
- chore(dependencies): update
  - `@angular/compiler-cli` @ "21.0.8" (was "21.0.7")
  - `@angular/language-service` @ "21.0.8" (was "21.0.7")
  - `@angular/animations` @ "21.0.8" (was "21.0.7")
  - `@angular/cdk` @ "21.0.6" (was "21.0.5")
  - `@angular/common` @ "21.0.8" (was "21.0.7")
  - `@angular/compiler` @ "21.0.8" (was "21.0.7")
  - `@angular/core` @ "21.0.8" (was "21.0.7")
  - `@angular/forms` @ "21.0.8" (was "21.0.7")
  - `@angular/localize` @ "21.0.8" (was "21.0.7")
  - `@angular/platform-browser` @ "21.0.8" (was "21.0.7")
  - `@angular/router` @ "21.0.8" (was "21.0.7")
  - `@types/jasmine` @ "5.1.15" (was "5.1.13")
  - `@types/node` @ "24.10.8" (was "24.10.4")
  - `typescript-eslint` @ "8.53.0" (was "8.52.0")

---

#### `5.6.5`

- chore(dependencies): update
  - `@angular-devkit/schematics` @ "21.0.5" (was "21.0.4")
  - `@angular/build` @ "21.0.5" (was "21.0.4")
  - `@angular/cli` @ "21.0.5" (was "21.0.4")
  - `@angular/compiler-cli` @ "21.0.7" (was "21.0.6")
  - `@angular/language-service` @ "21.0.7" (was "21.0.6")
  - `@angular/animations` @ "21.0.7" (was "21.0.6")
  - `@angular/common` @ "21.0.7" (was "21.0.6")
  - `@angular/compiler` @ "21.0.7" (was "21.0.6")
  - `@angular/core` @ "21.0.7" (was "21.0.6")
  - `@angular/forms` @ "21.0.7" (was "21.0.6")
  - `@angular/localize` @ "21.0.7" (was "21.0.6")
  - `@angular/platform-browser` @ "21.0.7" (was "21.0.6")
  - `@angular/router` @ "21.0.7" (was "21.0.6")
  - `typescript-eslint` @ "8.52.0" (was "8.50.0")

---

#### `5.6.4`

- chore(dependencies): update
  - `@angular-devkit/schematics` @ "21.0.4" (was "21.0.3")
  - `@angular/build` @ "21.0.4" (was "21.0.3")
  - `@angular/cli` @ "21.0.4" (was "21.0.3")
  - `@angular/compiler-cli` @ "21.0.6" (was "21.0.5")
  - `@angular/language-service` @ "21.0.6" (was "21.0.5")
  - `@angular/animations` @ "21.0.6" (was "21.0.5")
  - `@angular/cdk` @ "21.0.5" (was "21.0.3")
  - `@angular/common` @ "21.0.6" (was "21.0.5")
  - `@angular/compiler` @ "21.0.6" (was "21.0.5")
  - `@angular/core` @ "21.0.6" (was "21.0.5")
  - `@angular/forms` @ "21.0.6" (was "21.0.5")
  - `@angular/localize` @ "21.0.6" (was "21.0.5")
  - `@angular/platform-browser` @ "21.0.6" (was "21.0.5")
  - `@angular/router` @ "21.0.6" (was "21.0.5")
  - `lodash-es` @ "4.17.22" (was "4.17.21")

---

#### `5.6.2`

- chore(dependencies): update
  - `ng-packagr` @ "21.0.1" (was "21.0.0")
  - `eslint` @ "9.39.2" (was "9.39.1")
  - `typescript-eslint` @ "^8.50.0" (was "8.49.0")
  - `@types/node` @ "24.10.4" (was "24.10.3")

---

#### `5.6.1`

- fix(dropdown): potential infinite loop setting listeners
- chore(dependencies): update to `Angular 21.0.5`
  - `@angular-devkit/schematics` @ "21.0.3" (was "21.0.2")
  - `@angular/build` @ "21.0.3" (was "21.0.2")
  - `@angular/cli` @ "21.0.3" (was "21.0.2")
  - `@angular/compiler-cli` @ "21.0.5" (was "21.0.3")
  - `@angular/language-service` @ "21.0.5" (was "21.0.3")
  - `@angular/animations` @ "21.0.5" (was "21.0.3")
  - `@angular/cdk` @ "21.0.3" (was "21.0.2")
  - `@angular/common` @ "21.0.5" (was "21.0.3")
  - `@angular/compiler` @ "21.0.5" (was "21.0.3")
  - `@angular/core` @ "21.0.5" (was "21.0.3")
  - `@angular/forms` @ "21.0.5" (was "21.0.3")
  - `@angular/localize` @ "21.0.5" (was "21.0.3")
  - `@angular/platform-browser` @ "21.0.5" (was "21.0.3")
  - `@angular/router` @ "21.0.5" (was "21.0.3")
  - `@types/node` @ "24.10.3" (was "24.10.2")

---


#### `5.6.0`

- chore(dependencies): update to `Angular 21`
  - `@angular-devkit/schematics` @ "21.0.2" (was "20.3.12")
  - `@angular/build` @ "21.0.2" (was "20.3.12")
  - `@angular/cli` @ "21.0.2" (was "20.3.12")
  - `@angular/compiler-cli` @ "21.0.3" (was "20.3.14")
  - `@angular/language-service` @ "21.0.3" (was "20.3.14")
  - `@angular/animations` @ "21.0.3" (was "20.3.14")
  - `@angular/cdk` @ "21.0.2" (was "20.2.14")
  - `@angular/common` @ "21.0.3" (was "20.3.14")
  - `@angular/compiler` @ "21.0.3" (was "20.3.14")
  - `@angular/core` @ "21.0.3" (was "20.3.14")
  - `@angular/forms` @ "21.0.3" (was "20.3.14")
  - `@angular/localize` @ "21.0.3" (was "20.3.14")
  - `@angular/platform-browser` @ "21.0.3" (was "20.3.14")
  - `@angular/router` @ "21.0.3" (was "20.3.14")
  - `ng-packagr` @ "21.0.0" (was "20.3.2")
  - `zone.js` @ "0.16.0" (was "0.15.1")
  - `@types/node` @ "24.10.2" (was "22.19.1")
  - `angular-eslint` @ "21.1.0" (was "20.7.0")
  - `jasmine-core` @ "5.13.0" (was "5.12.1")
  - `prettier` @ "3.7.4" (was "3.6.2")
  - `typescript-eslint` @ "8.49.0" (was "8.48.0")
- remove `@angular/platform-browser-dynamic`
- test: updates, cleanups and fixes
- refactor(sidebar.service): cleanup
- refactor(dropdown.service): cleanup
- refactor(sidebar-nav): signal inputs, test
- refactor(sidebar-nav.service): SidebarNavHelper providedIn: root
- refactor: migration from NgClass to class bindings
- refactor: migration from NgStyle to style bindings
- test: RouterTestingModule migration

---

#### `5.5.25` 

- fix(backdrop): modal backdrop not removed on zoneless - close #240 - thanks @anyplin
- chore(dependencies): update to `Angular 20.3.14`
  - `@angular/compiler-cli` @ "20.3.14" (was "20.3.13")
  - `@angular/language-service` @ "20.3.14" (was "20.3.13")
  - `@angular/animations` @ "20.3.14" (was "20.3.13")
  - `@angular/common` @ "20.3.14" (was "20.3.13")
  - `@angular/compiler` @ "20.3.14" (was "20.3.13")
  - `@angular/core` @ "20.3.14" (was "20.3.13")
  - `@angular/forms` @ "20.3.14" (was "20.3.13")
  - `@angular/localize` @ "20.3.14" (was "20.3.13")
  - `@angular/platform-browser` @ "20.3.14" (was "20.3.13")
  - `@angular/platform-browser-dynamic` @ "20.3.14" (was "20.3.13")
  - `@angular/router` @ "20.3.14" (was "20.3.13")

---

#### `5.5.24` 

- refactor(modal): visible signal, cleanup
- chore(devDependencies): update 
  - `@angular-devkit/schematics` @ "20.3.12" (was "20.3.11")
  - `@angular/build` @ "20.3.12" (was "20.3.11")
  - `@angular/cli` @ "20.3.12" (was "20.3.11")

---

#### `5.5.23` 

- chore(dependencies): update to `Angular 20.3.13`
  - `@angular-devkit/schematics` @ "20.3.11" (was "20.3.9")
  - `@angular/build` @ "20.3.11" (was "20.3.9")
  - `@angular/cli` @ "20.3.11" (was "20.3.9")
  - `@angular/compiler-cli` @ "20.3.13" (was "20.3.10")
  - `@angular/language-service` @ "20.3.13" (was "20.3.10")
  - `@angular/animations` @ "20.3.13" (was "20.3.10")
  - `@angular/cdk` @ "20.2.14" (was "20.2.12")
  - `@angular/common` @ "20.3.13" (was "20.3.10")
  - `@angular/compiler` @ "20.3.13" (was "20.3.10")
  - `@angular/core` @ "20.3.13" (was "20.3.10")
  - `@angular/forms` @ "20.3.13" (was "20.3.10")
  - `@angular/localize` @ "20.3.13" (was "20.3.10")
  - `@angular/platform-browser` @ "20.3.13" (was "20.3.10")
  - `@angular/platform-browser-dynamic` @ "20.3.13" (was "20.3.10")
  - `@angular/router` @ "20.3.13" (was "20.3.10")
  - `ng-packagr` @ "20.3.2" (was "20.3.0")
  - `@types/jasmine` @ "5.1.13" (was "5.1.12")
  - `@types/node` @ "22.19.1" (was "22.19.0")
  - `angular-eslint` @ "20.7.0" (was "20.5.2")
  - `typescript-eslint` @ "8.48.0" (was "8.46.3")

---

#### `5.5.22` 

- refactor(pagination): input transform for disabled prop, cleanups
- chore(dependencies): update 
  - `angular-eslint` @ "20.5.2" (was "20.5.1")

---

#### `5.5.21`

- chore(dependencies): update to `Angular 20.3.10`
  - `@angular-devkit/schematics` @ "20.3.9" (was "20.3.8")
  - `@angular/build` @ "20.3.9" (was "20.3.8")
  - `@angular/cli` @ "20.3.9" (was "20.3.8")
  - `@angular/compiler-cli` @ "20.3.10" (was "20.3.9")
  - `@angular/language-service` @ "20.3.10" (was "20.3.9")
  - `@angular/animations` @ "20.3.10" (was "20.3.9")
  - `@angular/cdk` @ "20.2.12" (was "20.2.10")
  - `@angular/common` @ "20.3.10" (was "20.3.9")
  - `@angular/compiler` @ "20.3.10" (was "20.3.9")
  - `@angular/core` @ "20.3.10" (was "20.3.9")
  - `@angular/forms` @ "20.3.10" (was "20.3.9")
  - `@angular/localize` @ "20.3.10" (was "20.3.9")
  - `@angular/platform-browser` @ "20.3.10" (was "20.3.9")
  - `@angular/platform-browser-dynamic` @ "20.3.10" (was "20.3.9")
  - `@angular/router` @ "20.3.10" (was "20.3.9")
  - `@types/node` @ "22.19.0" (was "22.18.13")
  - `angular-eslint` @ "20.5.1" (was "20.5.0")
  - `eslint` @ "9.39.1" (was "9.38.0")
  - `typescript-eslint` @ "8.46.3" (was "8.46.2")

---

#### `5.5.20`

- refactor: `size` and `sizing` prop types, hostClasses cleanup

---

#### `5.5.19`

- chore(dependencies): update to `Angular 20.3.9`
  - `@angular-devkit/schematics` @ "20.3.8" (was "20.3.7")
  - `@angular/build` @ "20.3.8" (was "20.3.7")
  - `@angular/cli` @ "20.3.8" (was "20.3.7")
  - `@angular/compiler-cli` @ "20.3.9" (was "20.3.7")
  - `@angular/language-service` @ "20.3.9" (was "20.3.7")
  - `@angular/animations` @ "20.3.9" (was "20.3.7")
  - `@angular/common` @ "20.3.9" (was "20.3.7")
  - `@angular/compiler` @ "20.3.9" (was "20.3.7")
  - `@angular/core` @ "20.3.9" (was "20.3.7")
  - `@angular/forms` @ "20.3.9" (was "20.3.7")
  - `@angular/localize` @ "20.3.9" (was "20.3.7")
  - `@angular/platform-browser` @ "20.3.9" (was "20.3.7")
  - `@angular/platform-browser-dynamic` @ "20.3.9" (was "20.3.7")
  - `@angular/router` @ "20.3.9" (was "20.3.7")
  - `jasmine-core` @ "5.12.1" (was "5.12.0")
---

#### `5.5.18`

- chore(dependencies): update to `Angular 20.3.7`
  - `@angular-devkit/schematics` @ "20.3.7" (was "20.3.4")
  - `@angular/build` @ "20.3.7" (was "20.3.4")
  - `@angular/cli` @ "20.3.7" (was "20.3.4")
  - `@angular/compiler-cli` @ "20.3.7" (was "20.3.3")
  - `@angular/language-service` @ "20.3.7" (was "20.3.3")
  - `@angular/animations` @ "20.3.7" (was "20.3.3")
  - `@angular/cdk` @ "20.2.10" (was "20.2.7")
  - `@angular/common` @ "20.3.7" (was "20.3.3")
  - `@angular/compiler` @ "20.3.7" (was "20.3.3")
  - `@angular/core` @ "20.3.7" (was "20.3.3")
  - `@angular/forms` @ "20.3.7" (was "20.3.3")
  - `@angular/localize` @ "20.3.7" (was "20.3.3")
  - `@angular/platform-browser` @ "20.3.7" (was "20.3.3")
  - `@angular/platform-browser-dynamic` @ "20.3.7" (was "20.3.3")
  - `@angular/router` @ "20.3.7" (was "20.3.3")
  - `@types/jasmine` @ "5.1.12" (was "5.1.9")
  - `@types/node` @ "22.18.13" (was "22.18.8")
  - `angular-eslint` @ "20.5.0" (was "20.3.0")
  - `chart.js` @ "4.5.1" (was "4.5.0")
  - `eslint` @ "9.38.0" (was "9.36.0")
  - `jasmine-core` @ "5.12.0" (was "5.11.0")
  - `typescript-eslint` @ "8.46.2" (was "8.45.0")

---

#### `5.5.17`

- chore(dependencies): update to `Angular 20.3.3`
  - `@angular-devkit/schematics` @ "20.3.4" (was "20.3.3")
  - `@angular/build` @ "20.3.4" (was "20.3.3")
  - `@angular/cli` @ "20.3.4" (was "20.3.3")
  - `@angular/compiler-cli` @ "20.3.3" (was "20.3.2")
  - `@angular/language-service` @ "20.3.3" (was "20.3.2")
  - `@angular/animations` @ "20.3.3" (was "20.3.2")
  - `@angular/cdk` @ "20.2.7" (was "20.2.5")
  - `@angular/common` @ "20.3.3" (was "20.3.2")
  - `@angular/compiler` @ "20.3.3" (was "20.3.2")
  - `@angular/core` @ "20.3.3" (was "20.3.2")
  - `@angular/forms` @ "20.3.3" (was "20.3.2")
  - `@angular/localize` @ "20.3.3" (was "20.3.2")
  - `@angular/platform-browser` @ "20.3.3" (was "20.3.2")
  - `@angular/platform-browser-dynamic` @ "20.3.3" (was "20.3.2")
  - `@angular/router` @ "20.3.3" (was "20.3.2")
  - `@types/node` @ "22.18.8" (was "22.18.6")
  - `jasmine-core` @ "5.11.0" (was "5.10.0")
  - `typescript` @ "5.9.3" (was "5.9.2")
  - `typescript-eslint` @ "8.45.0" (was "8.44.1")
  
---

#### `5.5.16`

- chore(dependencies): update to `Angular 20.3.2`
  - `@angular-devkit/schematics` @ "20.3.3" (was "20.3.2")
  - `@angular/build` @ "20.3.3" (was "20.3.2")
  - `@angular/cli` @ "20.3.3" (was "20.3.2")
  - `@angular/compiler-cli` @ "20.3.2" (was "20.3.1")
  - `@angular/language-service` @ "20.3.2" (was "20.3.1")
  - `@angular/animations` @ "20.3.2" (was "20.3.1")
  - `@angular/cdk` @ "20.2.5" (was "20.2.4")
  - `@angular/common` @ "20.3.2" (was "20.3.1")
  - `@angular/compiler` @ "20.3.2" (was "20.3.1")
  - `@angular/core` @ "20.3.2" (was "20.3.1")
  - `@angular/forms` @ "20.3.2" (was "20.3.1")
  - `@angular/localize` @ "20.3.2" (was "20.3.1")
  - `@angular/platform-browser` @ "20.3.2" (was "20.3.1")
  - `@angular/platform-browser-dynamic` @ "20.3.2" (was "20.3.1")
  - `@angular/router` @ "20.3.2" (was "20.3.1")

---

#### `5.5.15`

- chore(dependencies): update

---

#### `5.5.14`

- chore(dependencies): update to `Angular 20.3.1`
  - "@angular/animations": "^20.3.1"
  - "@angular/cdk": "^20.2.4"
  - "@angular/common": "^20.3.1"
  - "@angular/compiler": "^20.3.1"
  - "@angular/core": "^20.3.1"
  - "@angular/forms": "^20.3.1"
  - "@angular/localize": "^20.3.1"
  - "@angular/platform-browser": "^20.3.1"
  - "@angular/platform-browser-dynamic": "^20.3.1"
  - "@angular/router": "^20.3.1"
  - "@angular-devkit/schematics": "^20.3.2"
  - "@angular/build": "^20.3.2"
  - "@angular/cli": "^20.3.2"
  - "@angular/compiler-cli": "^20.3.1"
  - "@angular/language-service": "^20.3.1"
  - "@types/node": "^22.18.6"
  - "eslint": "^9.36.0"
  - "typescript": "~5.9.2"
  - "typescript-eslint": "^8.44.1"

---

#### `5.5.13`

- chore(dependencies): update to `Angular 20.3.0`

  - `@angular-devkit/schematics` @ "20.3.1" (was "20.2.2")
  - `@angular/build` @ "20.3.1" (was "20.2.2")
  - `@angular/cli` @ "20.3.1" (was "20.2.2")
  - `@angular/compiler-cli` @ "20.3.0" (was "20.2.4")
  - `@angular/language-service` @ "20.3.0" (was "20.2.4")
  - `@angular/animations` @ "20.3.0" (was "20.2.4")
  - `@angular/cdk` @ "20.2.3" (was "20.2.2")
  - `@angular/common` @ "20.3.0" (was "20.2.4")
  - `@angular/compiler` @ "20.3.0" (was "20.2.4")
  - `@angular/core` @ "20.3.0" (was "20.2.4")
  - `@angular/forms` @ "20.3.0" (was "20.2.4")
  - `@angular/localize` @ "20.3.0" (was "20.2.4")
  - `@angular/platform-browser` @ "20.3.0" (was "20.2.4")
  - `@angular/platform-browser-dynamic` @ "20.3.0" (was "20.2.4")
  - `@angular/router` @ "20.3.0" (was "20.2.4")
  - `@types/node` @ "22.18.4" (was "22.18.1")
  - `ng-packagr` @ "20.3.0" (was "20.2.0")
  - `angular-eslint` @ "20.3.0" (was "20.2.0")
  - `eslint` @ "9.35.0" (was "9.34.0")
  - `typescript-eslint` @ "8.44.0" (was "8.42.0")

---

#### `5.5.12`

- chore(dependencies): update to `Angular 20.2.4`
  - `@angular-devkit/schematics@"20.2.2"` (was "20.2.1")
  - `@angular/build@"20.2.2"` (was "20.2.1")
  - `@angular/cli@"20.2.2"` (was "20.2.1")
  - `@angular/compiler-cli@"20.2.4"` (was "20.2.2")
  - `@angular/language-service@"20.2.4"` (was "20.2.2")
  - `@angular/animations@"20.2.4"` (was "20.2.2")
  - `@angular/cdk@"20.2.2"` (was "20.2.1")
  - `@angular/common@"20.2.4"` (was "20.2.2")
  - `@angular/compiler@"20.2.4"` (was "20.2.2")
  - `@angular/core@"20.2.4"` (was "20.2.2")
  - `@angular/forms@"20.2.4"` (was "20.2.2")
  - `@angular/localize@"20.2.4"` (was "20.2.2")
  - `@angular/platform-browser@"20.2.4"` (was "20.2.2")
  - `@angular/platform-browser-dynamic@"20.2.4"` (was "20.2.2")
  - `@angular/router@"20.2.4"` (was "20.2.2")
  - `@types/node@"22.18.1"` (was "22.18.0")
  - `jasmine-core@"5.10.0"` (was "5.9.0")
  - `typescript-eslint@"8.42.0"` (was "8.41.0")

---

#### `5.5.11`

- chore(dependencies): update to `Angular 20.2.2`

---

#### `5.5.10`

- chore(dependencies): update to `Angular 20.2.x`

---

#### `5.5.9`

- chore(dependencies): update

---

#### `5.5.8`

- fix(toaster): Unexpected state: no hydration info available for a given TNode, which represents a view container. [Expected=> null != undefined <=Actual] - ensure that the contentToasts is available before accessing it - tempfix
- refactor(toaster): provide ToasterService for ToasterComponent instead of root
- refactor(toast): migrate visible to linkedSignal
- chore(dependencies): update 

---

#### `5.5.7`

- chore(dependencies): update to `Angular 20.1.6`
- fix(popover): use afterRenderEffect() instead of effect() to avoid NG0500: During hydration expected...
- fix(tooltip): use afterRenderEffect() instead of effect() to avoid NG0500: During hydration expected...
- fix(table): use afterRenderEffect() instead of effect() to avoid NG0500: During hydration expected...
- refactor(table): static ngAcceptInputType_ for boolean inputs
- refactor(tab.directive): migrate disabled to linkedSignal

---

#### `5.5.6`

- chore(dependencies): update to `Angular 20.1.4`
- refactor(sidebar-nav-divider): signal inputs, test
- refactor(sidebar-nav-label): signal inputs, test 
- refactor(sidebar-nav-title): signal inputs, test
- refactor(sidebar-nav-link): signal inputs, test

---

#### `5.5.5`

- refactor(breadcrumb-router): migrate breadcrumbs$ toSignal, use `attrib` prop for breadcrumb-item, test update, cleanup
- fix(breadcrumb-item): remove `attributes` input conflicting with Element's readonly property, use `attribs` instead

---

#### `5.5.4`

- chore(dependencies): update to `Angular 20.1`
- fix(tab-list): keyboard arrows handle for `rtl`
- refactor(rtl.service): ensure RTL detection works regardless of HTML attribute or CSS property direction (computed style check)

---

#### `5.5.3`

- chore(dependencies): update

---

#### `5.5.2`

- chore(dependencies): update

---

#### `5.5.1`

- fix(progress): TS2540: Cannot assign to `value` because it is a read-only property - conflicting on directive composition with ProgressBarDirective
- chore(dependencies): update

---

#### `5.5.0`

- chore(dependencies): update to `Angular 20`
- chore(migration): import `DOCUMENT` from `@angular/core`
- chore(migration): rename the `afterRender` lifecycle hook to `afterEveryRender`
- fix(collapse): NG0953: Unexpected emit for destroyed `OutputRef`. The owning directive/component is destroyed.
- refactor(carousel): carousel.config migrate to inject()

---

#### `5.4.14`

- fix(button): cButton directive loosing tabindex attribute, refactor; close #228 - thanks @bernik1980
- fix(list-group-item): cListGroupItem directive loosing tabindex attribute, refactor
- fix(nav-link): cNavLink directive loosing tabindex attribute, refactor
- refactor(form): minor cleanups
- chore(dependencies): update

---

#### `5.4.13`

- fix(modal): scrollbar disappears on backdrop=false, closes #224 - thanks @tturbs
- chore(dependencies): update

---

#### `5.4.12`

- chore(dependencies): update

---

#### `5.4.11`

- chore(dependencies): update

---

#### `5.4.10`

- refactor(tabs-2): host bindings, host listeners, cleanup
- chore(dependencies): update

---

#### `5.4.9`

- chore(dependencies): update

---

#### `5.4.8`

- fix(form-check-input): checked prop overwrites checked from writeValue in ReactiveForms
- chore(dependencies): update

---

#### `5.4.7`

- fix(avatar): default size should be '' not `md`
- chore(dependencies): update

---

#### `5.4.6`

- chore(dependencies): update
- refactor(dropdown): migrate to contendChild(), constructor-based dependency injection to inject(), cleanup
- refactor(dropdown-item): add default role prop, cleanup 
- refactor(dropdown-menu): migrate to contendChildren(), cleanup

---

#### `5.4.5`

- chore(dependencies): update
- refactor(coreui.types): add BooleanInput and NumberInput types

---

#### `5.4.3`

- chore(dependencies): update to `Angular 19.2`
- refactor(icon.component): cleanup, classList simplify
- refactor(chartjs.component): signal inputs, host bindings, cleanup
- fix(table-color): allow undefined type for color input prop
- fix(align): allow undefined type for align input prop

---

#### `5.4.1`

- chore(dependencies): update 

---

#### `5.4.0`

- chore(dependencies): version bump and tilde `~` dependencies for @coreui/* packages with Sass modules 

---

#### `5.3.16`

- chore(dependencies): tilde `~` dependencies for @coreui/* packages to avoid Sass modules mismatch

---

#### `5.3.15`

- refactor: linkedSignal source cleanup
- refactor(form): host binding, cleanup, tests
- refactor(form-floating): host binding, cleanup, tests
- test(form-select): coverage
- test(form-check-input): indeterminate coverage
- refactor(modal-toggle): host binding, cleanup, tests
- refactor(navbar-toggler): host binding, cleanup, tests
- refactor(template-id): signal inputs, cleanup, tests
- test(bg-color): css classes coverage
- test(border): css classes coverage
- fix(border): border input boolean
- test(rounded): css classes coverage
- fix(rounded): border input boolean
- refactor(text-bg-color): host binding, cleanup, tests
- refactor(text-color): host binding, cleanup, tests
- test(shadow-on-scroll): coverage
- test(visible): coverage
- refactor(utilities): module minor cleanups
- refactor(sidebar-toggler): signal inputs, host bindings, cleanup
- refactor(sidebar-toggle): signal inputs, host bindings, cleanup
- refactor(sidebar-nav-link): signal output
- refactor(sidebar-brand): signal inputs, host bindings, cleanup
- refactor(sidebar): signal inputs, host bindings, cleanup, use inert attribute
- chore(dependencies): update

---

#### `5.3.14`

- fix(carousel): when paused (interval=0) and manually changed slide, it does not restart when interval>0
- refactor(carousel-item): add attribute role = "group"
- refactor(carousel-inner): add aria-live "off" for interval > 0, otherwise "polite"
- fix(carousel-control): allow custom content (regression)
- refactor(carousel): add interval to carousel state
- fix(carousel.config): set default interval to 0
- fix(theme.directive): use colorScheme if dark not set
- refactor(progress-bar): set default value=0
- refactor(dropdown): signal inputs, host bindings, cleanup, tests
- refactor(dropdown-item): set default value of disabled prop to false
- refactor(dropdown-close): set default value of disabled prop to false
- chore(dependencies): update

---

#### `5.3.12`

- fix(carousel): first image slides in for `crossfade` transition, animations refactor, closes #213 - thanks @baloo32
- fix(carousel): `interval` prop value change should set/reset timer, closes #214 - thanks @baloo32
- chore(dependencies): update

---

#### `5.3.10`

- fix(offcanvas): offcanvas hides on animation.done toState visible, refactor
- refactor(backdrop): minor cleanups

---

#### `5.3.9`

- chore(dependencies): update
- fix(accordion): accordion item not expanded when visible=true on init (regression)
- refactor(alert): signal inputs, host bindings, cleanup, tests
- refactor(breadcrumb): signal inputs, host bindings, cleanup, tests
- refactor(grid): signal inputs, host bindings, cleanup, tests
- refactor(header): signal inputs, host bindings, cleanup, tests
- refactor(theme.directive): signal inputs, host bindings, cleanup, tests
- refactor(offcanvas): signal inputs, host bindings, cleanup, tests
- refactor(pagination): signal inputs, host bindings, cleanup, tests
- refactor(carousel): signal inputs, host bindings, cleanup, tests
- feat(carousel-indicators): allow custom content via TemplateId directive, refactor
- test(accordion): coverage
- test(backdrop): coverage
- test(card-img): coverage
- test(collapse): coverage
- test(element-ref): update
- test(placeholder): coverage
- test(popover): coverage
- test(tooltip): coverage

---

#### `5.3.8`

- chore(dependencies): update to `Angular 19.1`
- refactor(form-control): signal inputs, host bindings, cleanup
- refactor(form-select): signal inputs, host bindings, cleanup
- refactor(form-label): signal inputs, host bindings, cleanup
- refactor(form-feedback): signal inputs, host bindings, cleanup
- refactor(form-check): signal inputs, host bindings, cleanup
- refactor(form): signal inputs, host bindings, cleanup
- refactor(input-group): cleanup
- refactor(nav): signal inputs, host bindings, cleanup, tests
- refactor(modal): signal inputs, host bindings, cleanup, 
- refactor(progress): signal inputs, host bindings, cleanup, tests, service introduction
- refactor(table-active): signal inputs, host bindings, cleanup, tests 
- refactor(table-color): signal inputs, host bindings, cleanup, tests
- refactor(table): signal inputs, host bindings, cleanup, tests
- refactor(tab): signal inputs, host bindings, cleanup, tests
- refactor(toast): signal inputs, host bindings, cleanup
- refactor(align): signal inputs, host bindings, cleanup, tests
- refactor(bg-color): signal inputs, host bindings, cleanup, tests
- refactor(border): signal inputs, host bindings, cleanup, tests
- refactor(rounded): signal inputs, host bindings, cleanup, tests
- refactor(shadow-on-scroll): signal inputs, host bindings, cleanup
- refactor(visible): signal inputs, cleanup
- refactor: make EffectRef #private 

---

#### `5.3.7`

- fix(collapse): collapse not expanded when initial visible=true
- fix(offcanvas): use `inert` attribute instead of `aria-hidden`
- chore(dependencies): update

---

#### `5.3.5`

- chore(dependencies): update
- feat(services): uid service
- feat(services): rtl service
- refactor(form-floating): signal inputs, host bindings, cleanup
- test(progress): cleanup

---

#### `5.3.4`

- chore(dependencies): update
- refactor: migrate constructor-based dependency injection to inject function
- fix(tab-panel): avoid initial transition

---

#### `5.3.3`

- chore(dependencies): update
- fix(accordion): accordion item not expanded on init when visible=true
- refactor(avatar): remove NgOptimizedImage directive, add object-fit: cover
- chore(workflows): update node-version to 22.x

---

#### `5.3.2`
- chore(dependencies): update
- chore(workflows): update with npm ci
- fix(package-lock): rebuild

---

#### `5.3.1`

- chore(dependencies): update 
- fix(tabs): NG0950 required input is accessed before a value is set tempfix

---

#### `5.3.0`

- chore(dependencies): update to `Angular 19`
- refactor: directives, components and pipes are now standalone by default
- refactor: remove deprecated 'allowSignalWrites' flag for effect() - writes are allowed by default

---

#### `5.2.25`

- chore(dependencies): update to Angular `18.2.12`
- fix(tabs-list): allowSignalWrites for tabsService effect

---

#### `5.2.24`

- chore(dependencies): update to Angular `18.2.11`
- refactor(tab-panel): animateChild for optional nested animations

---

#### `5.2.23`

- chore(dependencies): update
- refactor(html-attr.directive): signal input, cleanup
- refactor(icon): signal inputs, host bindings, cleanup

---

#### `5.2.22`

- chore(dependencies): update
- refactor(collapse): input signals, host bindings
- refactor(navbar): input signals, host bindings
- refactor(icon.directive): host binding innerHtml
- refactor(offcanvas): minor fixes
- refactor(sidebar-nav): minor fixes

---

#### `5.2.21`

- chore(dependencies): update

---

#### `5.2.20`

- chore(dependencies): update to Angular `18.2.8`
- refactor(accordion): input signals, host bindings
- refactor(toaster.service): readonly props

---

#### `5.2.19`

- chore(dependencies): update to Angular `18.2.6`
- refactor(spinner): input signals, host bindings, ng-content default fallback content

---

#### `5.2.18`

- chore(dependencies): update to Angular `18.2.5`
- fix(progress-bar): bar animation fails for no style width on 0 percent
- refactor(popover): use ComponentRef setInput() api, input signals, host bindings
- refactor(tooltip): use ComponentRef setInput() api, input signals, host bindings
- refactor(toast): use ComponentRef setInput() api, input signals
- fix(widget-stat-f): rounded-start-1 bg for icon without padding, text-color for value prop
- refactor(callout): input signals, host bindings
- refactor(card-header-actions): host bindings
- refactor(card-img): input signals, host bindings
- refactor(card): host bindings
- refactor(input-group): input signals, host bindings
- refactor(container): input signals, host bindings
- refactor(header): input signals, host bindings
- refactor(widgets): input signals, host bindings
- refactor(collapse): input signals, host bindings

---

#### `5.2.17`

- refactor(img): input signals, host bindings
- refactor(list-group): input signals, host bindings
- chore(dependencies): update to Angular `18.2.2`
  - see also: vulnerability [Webpack AutoPublicPathRuntimeModule has a DOM Clobbering Gadget that leads to XSS](https://github.com/advisories/GHSA-4vvj-4cpr-p986)

---

#### `5.2.16`

- refactor(footer): input signals, host bindings
- refactor(placeholder): input signals, host bindings
- chore(dependencies): update `eslint` to `^9.9.1`
- chore(dependencies): update `typescript-eslint` to `~8.3.0`
- chore(dependencies): update `tslib` to `^2.7.0`
- chore(dependencies): update `micromatch` to `4.0.8` 
  - see also: vulnerability [Regular Expression Denial of Service (ReDoS) in micromatch](https://github.com/advisories/GHSA-952p-6rrq-rcjv)

---

#### `5.2.15`

- refactor(button): input signals, host bindings
- refactor(button-close): input signals, host bindings
- refactor(avatar): host bindings
- refactor(badge): host bindings
- chore(dependencies): update to Angular `18.2.1`
- chore(dependencies): update to typescript-eslint `~8.2.0`

---

#### `5.2.14`

- chore(dependencies): update to Angular `18.2`
- chore(dependencies): update to typescript `~5.5.4`
- chore(dependencies): update to typescript-eslint `~8.1.0`
- chore(dependencies): update to angular-eslint `~18.3.0`
- refactor(button): input signals

---

#### `5.2.13`

- chore(dependencies): update
- chore(karma.conf): add custom chrome launcher with `--disable-search-engine-choice-screen` flag
- refactor: remove empty constructors, wrapper components host class cleanups

---

#### `5.2.12`

- chore(dependencies): update
- chore(eslint): update `eslint` to v9, `angular-eslint`, `typescript-eslint`
- refactor: eslint minor syntax cleanups

---

#### `5.2.11`

- feat(schematics): ng-add basic integration 
- chore(dependencies): update

---

#### `5.2.7`

- chore(dependencies): update

---

#### `5.2.5`

- chore(dependencies): update to Angular 18.1
- refactor: update calls to `afterRender` with an explicit phase to the new API

---

#### `5.2.3`

- chore(dependencies): update
- refactor(accordion): minor cleanup, add host class metadata
- refactor(avatar): template default ng-content, host class metadata, input signals
- refactor(badge): host class metadata, input signals
- refactor(card): host class metadata, input signals
- refactor(text-bg-color): input signals
- refactor(text-color): input signals
- refactor(widget-stat-b): input signals
- refactor(modal): minor syntax cleanup

---

#### `5.2.2`

- chore(dependencies): update
- fix(tabs2): missing exportAs
- fix(tab.directive): missing disabled attribute

---

#### `5.2.1`

- chore(dependencies): update

---

#### `5.2.0`

- chore(dependencies): update to `Angular 18`
- feat(tabs): Angular tabs reimagined structure, keyboard interactions and WAI-ARIA support

---

#### `5.1.2`

- chore(dependencies): update (js-yaml vulnerability)
- fix(avatar): add `alt` prop for img alternate text
- fix(footer): set default `role="contentinfo"`
- fix(header): set default `role="banner"`
- fix(sidebar-nav): set default `role="navigation"`
- fix(tab-pane): add default `role="tabpanel"`
- fix(TabContentRef): add `aria-selected` attribute and default `role="tab"`

---

#### `5.1.1`

- chore(dependencies): update
- fix(dropdown): add aria-expanded attribute, refactor

---

#### `5.1.0`

- chore(dependencies): update
- feat: element-ref directive
- feat(tooltip): reference input for positioning the tooltip on reference element, refactor with signals
- refactor(listeners.service): add focusin Trigger
- refactor(template-id.directive): cleanup, add missing test

---

#### `5.0.4`

- chore(dependencies): update
- fix(tooltip): do not show the tooltip for empty content, refactor with input()

---

#### `5.0.3`

- chore(dependencies): update
- test: add missing tests, refactor

---

#### `5.0.2`

- chore(dependencies): update
- fix(icon): cIcon directive [name] binding does not refresh icon in angular 17 #203
- refactor(icons-angular): use Angular signals
- test(icons-angular): update

---

#### `5.0.1`

- chore(dependencies): update
- fix(color-mode.service): afterNextRender() for SSR
- fix(local-storage.service): provide null for empty Storage.getItem() value

---

#### `5.0.0`

- chore(dependencies): update to `Angular 17.3`
- chore(dependencies): update to `CoreUI 5`
- refactor(sidebar): drop sidebar-toggler component, use directive instead, use control flow, use Input() transform
- refactor(widget): update to v5
- fix(tooltip): update offset for v5
- refactor(toast): use Input() transform
- feat(utilities): shadow-on-scroll directive
- refactor(tabs): use Input() transform
- refactor(table.type): Partial attributes
- feat: ThemeDirective
- feat(services): v5 color-mode, local-storage, in-memory-storage, script-injector
- refactor(progress): add progress-stacked component, update testing, rewrite with signals
- refactor(progress): add progress-bar props for simplified use with [value]
- fix(popover): update offset for v5
- refactor(placeholder): use Input() transform
- refactor(offcanvas): use ThemeDirective composition for dark prop
- refactor(navbar): colorScheme prop replaced with ThemeDirective composition
- fix(row): row-cols-n for xs="n"
- refactor(form-check-input): use Input() transform
- refactor(dropdown): allow to select a dropdown-item with up/down arrows, testing update, use Input() transform
- refactor(dropdown): implement FocusableOption interface for items
- refactor(dropdown): use ThemeDirective composition for dark prop
- refactor(collapse): use Input() transform
- refactor(carousel): control flow, use Input() transform, ThemeDirective composition for dark prop
- refactor(card): use TextColorDirective composition
- refactor(button-close): deprecate white input prop, use ThemeDirective composition for dark prop
- refactor(breadcrumb): cleanups, add routeSnapshot.title as fallback value, use control flow, use Input() transform
- refactor(badge): update TextColors, use TextColorDirective composition
- chore(backdrop.service): cleanup
- refactor(avatar): update TextColors, use TextColorDirective composition, use control flow
- refactor(alert): use Input() transform, use control flow
- refactor(coreui.types): update to v5
- refactor(accordion): use Input() transform
- refactor(chartjs): update to ChartJS 4.x, types cleanup, use afterRender for SSR
- refactor(icon): add afterNextRender for SSR, add aria-hidden attribute, improve testing
- feat(utilities): TextBgColor directive
- refactor(badge): improve background and text color handling with TextBgColor directive composition api
- refactor(card): improve background and text color handling with TextBgColor directive composition api

---

#### `4.7.18`

- chore(dependencies): update

---

#### `4.7.17`

- chore(dependencies): update to `Angular 17.3`

---

#### `4.7.16`

- chore(dependencies): update

---

#### `4.7.15`

- fix(sidebar-nav-group): typo on control flow migration - thanks @meriturva, closes #200
- chore(workflows): update github actions to v4 - checkout, setup-node

---

#### `4.7.14`

- chore(dependencies): update to `Angular 17.2`

---

#### `4.7.13`

- refactor(@coreui/angular): use control flow
- fix(chartjs): canvas already in use, refactor

---

#### `4.7.12`

- chore(dependencies): update
- fix(chartjs): use afterRender, afterNextRender fails - temp fix

---

#### `4.7.10`

- fix(toast): types
- fix(carousel): types
- fix(sidebar): missing export SidebarNavHelper
- chore(dependencies): update

---

#### `4.7.8`

- refactor: allow getComputedStyle() to be undefined for SSR
- refactor(tooltip): for use with IntersectionService providedIn root
- refactor(popover): for use with IntersectionService providedIn root
- refactor(carousel): for use with IntersectionService providedIn root
- refactor(IntersectionService): providedIn root, allow multiple observers, add unobserve() method
- refactor(icon): afterNextRender in case of SSR
- refactor(chartjs): afterNextRender in case of SSR

---

#### `4.7.7`

- chore(dependencies): update

---

#### `4.7.6`

- chore(dependencies): update

---

#### `4.7.3`

- refactor(backdrop, modal, offcanvas): move scrollbar adjustments to offcanvas, cleanups
  feat(modal): restore focus on modal hide, set focus to visible modal
- fix(backdrop): add missing export
- chore(dependencies): update

---

#### `4.7.0`

- chore(dependencies): update to `Angular 17`
    - `Angular 17`
    - `TypeScript ~5.2`
    - `zone.js ~0.14.2`
- chore: update tsconfig and eslintrc
- refactor: minor cleanups - typings, tests
- chore: update `.github/workfows` for node-version 20

---

#### `4.5.28`

- chore(dependencies): update

---

#### `4.5.27`

- chore(dependencies): update

see: [Babel vulnerable to arbitrary code execution when compiling specifically crafted malicious code](https://github.com/coreui/coreui-angular/security/dependabot/31)

---

#### `4.5.25`

- chore: sync with v4.5.25
- chore(dependencies): update

---

#### `4.5.16`

- chore(dependencies): update

---

#### `4.5.15`

- chore(dependencies): update to Angular 16.2
- fix(icon): check name value for undefined

---

#### `4.5.14`

- fix(@coreui/angular): add missing peerDependencies
- refactor(sidebar-nav): IconDirective imports

---

#### `4.5.13`

- chore(dependencies): update

---

#### `4.5.11`

- chore(dependencies): update

---

#### `4.5.10`

- refactor: @Input() transform option of @angular/core@16.1 instead of @angular/cdk coerce functions (partial)
- chore: dependencies update (angular v16.1.4)
- chore: peerDependencies update to Angular 16.1

---

#### `4.5.8`

- fix(toast): show animation not working
- refactor(toast): remove: onAnimationEvent(), @fadeInOut.start, @fadeInOut.done
- fix(toaster): drop setTimeout() on removeToast()
- refactor(toaster): move to takeUntilDestroyed()
- chore: dependencies update (angular v16.1.3)

---

#### `4.5.2`

- fix(tooltip): add IntersectionObserver to remove tooltip when host element is not visible
- chore: dependencies update

---

#### `4.5.0`

- chore: dependencies update
    - `Angular 16`
    - `TypeScript ~4.9.3`
- refactor(breadcrumb-router.service): router.events takeUntilDestroyed()
- refactor(toaster): remove ComponentFactoryResolver

---

#### `4.4.9`

- refactor: safe ?.unsubscribe() from subscriptions
- chore(dependencies): update

---

#### `4.4.8`

- refactor(tabs): safe tabServiceSubscription?.unsubscribe()
- chore(dependencies): update

---

#### `4.4.7`

- feat(form-check): add reverse prop
- chore(dependencies): update

---

#### `4.4.1`

- fix(alert): typo in template
- refactor(html-attr): cleanup
- refactor(icon, icon-set): cleanup

---

#### `4.4.0`

- chore: dependencies update
- chore(sidebar): minor cleanups

---

#### `4.4.0-next.1`

- feat: standalone components
- chore: dependencies update
- fix(popover): remove popover when host element is not visible

---

#### `4.3.17`

- `@coreui/angular`
- `@coreui/angular-chartjs`
- `@coreui/icons-angular`
    - chore: dependencies update

---

#### `4.3.16`

- `@coreui/angular`
    - chore: dependencies update
- `@coreui/angular-chartjs`
    - chore: dependencies update
- `@coreui/icons-angular`
    - feat(cIcon): standalone directive
    - chore: dependencies update

---

#### `4.3.15`

- `@coreui/angular-chartjs`
    - feat(c-chart): emit chartRef on new Chart()
    - feat(c-chart): standalone component
    - chore: dependencies update

---

#### `4.3.11`

- fix(offcanvas): avoid flicker on the first render

---

#### `4.4.0-next.0`

- feat: standalone components (wip)

---

#### `4.3.10`

- feat(offcanvas): add responsive variations
- refactor(offcanvas): animation classes, scrollbar behavior, cleanup
- refactor(modal, offcanvas): move get scrollbarWidth to BackdropService
- feat(offcanvas): add backdrop static option support
- chore: dependencies update

---

#### `4.3.9`

- chore: dependencies update

---

#### `4.3.8`

- fix(dropdown): visibleChange emit and visibleState update on changes, refactor with rxjs

---

#### `4.3.7`

update to:

- `Angular 15.1`

---

#### `4.3.0`

update to:

- `Angular 15`
- `TypeScript 4.8`
- `RxJS 7.5`

---
