import { Pipe, PipeTransform } from '@angular/core';

const PRICE_IMAGES: Record<number, string> = {
  1: 'images/euro-one.png',
  2: 'images/euro-two.png',
  3: 'images/euro-three.png',
};

@Pipe({
  name: 'priceLevel',
})

export class PriceLevelPipe implements PipeTransform {
  transform(level: number): string {
    return PRICE_IMAGES[level] ?? PRICE_IMAGES[1];
  }
}
