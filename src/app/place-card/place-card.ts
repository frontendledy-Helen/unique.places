import { Component, computed, input, output, signal } from '@angular/core';
import { Place } from '../places/place';
import { TooltipDirective } from '../shared/ui/tooltip';

@Component({
  imports: [TooltipDirective],
  selector: 'place-card',
  styleUrl: './place-card.scss',
  templateUrl: './place-card.html',
})
export class PlaceCard {
  place = input.required<Place>();
  opened = input(false);
  toggled = output<string>({ alias: 'toggle' });
  open = output<Place>({ alias: 'open' });

  favorite = input(false);
  favoriteToggle = output<string>();

  toggle() {
    this.toggled.emit(this.place().name);
  }

  onClick() {
    this.open.emit(this.place());
  }

  categoryNames: Record<string, string> = {
    hotel: 'Отель',
    restaurant: 'Ресторан',
    spa: 'СПА и релакс',
    entertainment: 'Развлечения',
    nature: 'Природа',
    culture: 'Культура',
    architecture: 'Архитектура',
  };
}
