import { Component, computed, ElementRef, inject, input, linkedSignal } from '@angular/core';
import { isReplayedEvent } from '../../shared/event.utils';
import { CarouselService } from '../carousel.service';

@Component({
  selector: 'c-carousel-control',
  templateUrl: './carousel-control.component.html',
  exportAs: 'cCarouselControl',
  host: {
    tabindex: '0',
    '[attr.role]': 'role()',
    '[class]': 'hostClasses()',
    '(keydown)': 'onKeyDown($event)',
    '(keyup)': 'onKeyUp($event)',
    '(blur)': 'onBlur()',
    '(click)': 'onClick($event)'
  }
})
export class CarouselControlComponent {
  readonly #carouselService = inject(CarouselService);
  readonly #elementRef = inject(ElementRef<HTMLElement>);

  #spacePressed = false;

  /**
   * Carousel control caption
   * @returns string | undefined
   */
  readonly captionInput = input<string | undefined>(undefined, { alias: 'caption' });

  readonly caption = linkedSignal({
    source: this.captionInput,
    computation: (value) => {
      return !!value ? value : this.direction() === 'prev' ? 'Previous' : 'Next';
    }
  });

  /**
   * Carousel control direction.
   * @returns 'prev' | 'next'
   */
  readonly direction = input<'prev' | 'next'>('next');

  /**
   * Carousel control role.
   * @returns string
   */
  readonly role = input('button');

  readonly hostClasses = computed(() => {
    return `carousel-control-${this.direction()}`;
  });

  readonly carouselControlIconClass = computed(() => {
    return `carousel-control-${this.direction()}-icon`;
  });

  protected onKeyDown($event: KeyboardEvent): void {
    if (!this.#isOwnKey($event)) {
      return;
    }
    if ($event.key === ' ') {
      $event.preventDefault();
      this.#spacePressed = true;
    }
    if ($event.key === 'Enter') {
      $event.preventDefault();
      if (!$event.repeat) {
        this.#elementRef.nativeElement.click();
      }
    }
    const direction = $event.key === 'ArrowLeft' ? 'prev' : $event.key === 'ArrowRight' ? 'next' : null;
    if (direction && !$event.altKey && !$event.ctrlKey && !$event.metaKey) {
      $event.preventDefault();
      if (!$event.repeat) {
        this.#carouselService.slide(direction);
      }
    }
  }

  onKeyUp($event: KeyboardEvent): void {
    if ($event.key === ' ' && this.#isOwnKey($event) && this.#spacePressed) {
      this.#spacePressed = false;
      this.#elementRef.nativeElement.click();
    }
  }

  protected onBlur(): void {
    this.#spacePressed = false;
  }

  onClick($event: MouseEvent): void {
    this.#carouselService.slide(this.direction());
  }

  #isOwnKey($event: KeyboardEvent): boolean {
    return !isReplayedEvent($event) && $event.target === this.#elementRef.nativeElement;
  }
}
