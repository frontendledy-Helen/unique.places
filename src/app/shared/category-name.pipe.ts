import { Pipe, PipeTransform } from '@angular/core';

const CATEGORY_NAMES: Record<string, string> = {
  hotel: 'Отель',
  restaurant: 'Ресторан',
  spa: 'СПА и релакс',
  entertainment: 'Развлечения',
  nature: 'Природа',
  culture: 'Культура',
  architecture: 'Архитектура',
};

@Pipe({
  name: 'categoryName',
})
export class CategoryNamePipe implements PipeTransform {
  transform(category: string): string {
    return CATEGORY_NAMES[category] ?? category;
  }
}
