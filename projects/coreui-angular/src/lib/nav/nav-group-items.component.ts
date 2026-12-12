import { booleanAttribute, Component, computed, input } from '@angular/core';

@Component({
  selector: 'c-nav-group-items',
  template: '<ng-content />',
  styleUrls: ['./nav-group-items.component.scss'],
  host: { '[class]': 'hostClasses()' }
})
export class NavGroupItemsComponent {
  /**
   * Compact items: all `padding` cut in half.
   * @returns boolean
   * @default false
   */
  readonly compact = input(false, { transform: booleanAttribute });

  readonly hostClasses = computed(() => {
    return {
      'nav-group-items': true,
      compact: this.compact()
    } as Record<string, boolean>;
  });
}
