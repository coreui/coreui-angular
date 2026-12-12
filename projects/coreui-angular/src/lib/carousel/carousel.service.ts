import { Injectable, Signal, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ICarouselState } from './carousel-state.type';
import { CarouselItemComponent } from './carousel-item/carousel-item.component';

export interface ICarouselIndex {
  active?: number;
}

@Injectable()
export class CarouselService {
  readonly #carouselIndex = new BehaviorSubject<ICarouselIndex>({});
  readonly carouselIndex$ = this.#carouselIndex.asObservable();

  setIndex(index: ICarouselIndex): void {
    this.#carouselIndex.next(index);
  }

  readonly animating = signal(false);

  animate: Signal<boolean> = signal(true);

  interval: Signal<number> = signal(-1);

  pausedByFocus: Signal<boolean> = signal(false);

  #state = <ICarouselState>{
    activeItemIndex: -1,
    items: [],
    direction: 'next',
    transition: 'slide'
  };

  get state(): ICarouselState {
    return this.#state;
  }

  set state(state) {
    const prevState = { ...this.#state };
    const nextState = { ...this.#state, ...state };
    this.#state = nextState;
    if (prevState.activeItemIndex !== nextState.activeItemIndex) {
      this.setIndex({ active: nextState.activeItemIndex });
    }
  }

  setItems(newItems: any): void {
    if (newItems.length) {
      const itemsArray = newItems;
      itemsArray.forEach((item: CarouselItemComponent, i: number) => {
        item.index = i;
      });
      this.state = {
        items: [...itemsArray]
      };
    } else {
      this.reset();
    }
  }

  setNextIndex(nextIndex: any): void {
    this.setIndex(nextIndex);
  }

  direction(direction: 'next' | 'prev' = 'next'): number {
    this.state = { direction };
    const { activeItemIndex = -1, items } = this.state;
    const itemsCount = items?.length ?? 0;
    if (itemsCount > 0) {
      return direction === 'next'
        ? activeItemIndex === itemsCount - 1
          ? 0
          : activeItemIndex + 1
        : activeItemIndex === 0
          ? itemsCount - 1
          : activeItemIndex - 1;
    } else {
      return 0;
    }
  }

  slide(direction: 'next' | 'prev'): void {
    if (this.animating()) {
      return;
    }
    this.state = { activeItemIndex: this.direction(direction) };
  }

  to(index: number): void {
    const { activeItemIndex = -1, items = [] } = this.state;
    if (
      this.animating() ||
      index === activeItemIndex ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= items.length
    ) {
      return;
    }
    this.state = { direction: index < activeItemIndex ? 'prev' : 'next', activeItemIndex: index };
  }

  reset(): void {
    this.state = {
      activeItemIndex: -1,
      items: [],
      direction: 'next',
      transition: 'slide'
    };
  }
}
