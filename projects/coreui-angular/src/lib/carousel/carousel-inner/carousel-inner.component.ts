import {
  AfterContentChecked,
  AfterContentInit,
  Component,
  computed,
  contentChildren,
  inject,
  signal
} from '@angular/core';
import { CarouselItemComponent } from '../carousel-item/carousel-item.component';
import { CarouselService } from '../carousel.service';

@Component({
  selector: 'c-carousel-inner',
  styles: `
    :host {
      display: block;
    }
  `,
  template: '<ng-content />',
  host: {
    class: 'carousel-inner',
    '[aria-live]': 'ariaLive()'
  }
})
export class CarouselInnerComponent implements AfterContentInit, AfterContentChecked {
  readonly #carouselService = inject(CarouselService);

  readonly activeIndex = signal<number | undefined>(undefined);
  readonly animate = computed(() => this.#carouselService.animate());
  readonly interval = computed(() => this.#carouselService.interval());
  readonly slide = signal({ left: true });
  readonly transition = signal('crossfade');

  readonly slideType = computed(() => {
    return { left: this.slide().left, type: this.transition() };
  });

  readonly ariaLive = computed(() =>
    (this.interval() > 0 || this.contentItems().some((item) => item.interval() > 0)) &&
    !this.#carouselService.pausedByFocus()
      ? 'off'
      : 'polite'
  );

  readonly contentItems = contentChildren(CarouselItemComponent);
  readonly #prevContentItems = signal<CarouselItemComponent[]>([]);

  ngAfterContentInit(): void {
    this.setItems();
  }

  ngAfterContentChecked(): void {
    this.setItems();
    const state = this.#carouselService?.state;
    const nextIndex = state?.activeItemIndex;
    const nextDirection = state?.direction;
    if (this.activeIndex() !== nextIndex) {
      this.activeIndex.set(state?.activeItemIndex);
      this.slide.set({ left: nextDirection === 'next' });
      this.transition.set(state?.transition ?? 'slide');
    }
  }

  setItems(): void {
    const contentItems = this.contentItems();
    if (this.#prevContentItems() !== contentItems) {
      this.#prevContentItems.set([...contentItems]);
      this.#carouselService.setItems(contentItems);
    }
  }
}
