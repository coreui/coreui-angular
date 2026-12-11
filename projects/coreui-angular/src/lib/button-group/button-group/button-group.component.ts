import { booleanAttribute, Component, computed, input, InputSignalWithTransform } from '@angular/core';

@Component({
  selector: 'c-button-group',
  template: '<ng-content />',
  host: { '[attr.role]': 'role()', '[class]': 'hostClasses()' }
})
export class ButtonGroupComponent {
  /**
   * Size of the component.
   * @returns '' | 'sm' | 'lg'
   */
  readonly size = input<'' | 'sm' | 'lg'>();

  /**
   * Stacks the buttons vertically. Split button dropdowns are not supported.
   * @returns boolean
   */
  readonly vertical = input(false, { transform: booleanAttribute });

  /**
   * Role of the group.
   * @returns string
   * @default 'group'
   */
  readonly role = input<string>('group');

  readonly hostClasses = computed(() => {
    const size = this.size();
    const vertical = this.vertical();
    return {
      'btn-group': !vertical,
      'btn-group-vertical': vertical,
      [`btn-group-${size}`]: !!size
    } as Record<string, boolean>;
  });
}
