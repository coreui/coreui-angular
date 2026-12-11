import { booleanAttribute, Component, computed, input } from '@angular/core';

@Component({
  selector: 'c-form-feedback',
  template: '<ng-content />',
  host: { '[class]': 'hostClasses()' }
})
export class FormFeedbackComponent {
  /**
   * Feedback in a styled tooltip, if the form layout allows it.
   * @default false
   */
  readonly tooltip = input(false, { transform: booleanAttribute });

  /**
   * Marks the feedback as valid.
   * @default undefined
   */
  readonly valid = input<boolean>();

  readonly hostClasses = computed(() => {
    const status = this.valid() === true ? 'valid' : 'invalid';
    const type = this.tooltip() ? 'tooltip' : 'feedback';
    return {
      [`${status}-${type}`]: true
      // 'valid-feedback': valid === true && !tooltip,
      // 'valid-tooltip': valid === true && tooltip,
      // 'invalid-feedback': valid !== true && !tooltip,
      // 'invalid-tooltip': valid !== true && tooltip
    } as Record<string, boolean>;
  });
}
