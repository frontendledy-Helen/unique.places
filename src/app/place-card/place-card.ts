import { Component, computed, input, output, signal } from '@angular/core';
import { Place } from '../places/place';
import { TooltipDirective } from '../shared/ui/tooltip';
import { CategoryNamePipe } from '../shared/category-name.pipe';
import { PriceLevelPipe } from '../shared/price-level.pipe';
import { RatingPipe } from '../shared/rating.pipe';

@Component({
  imports: [TooltipDirective, CategoryNamePipe, PriceLevelPipe, RatingPipe],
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

  onClick() {
    this.open.emit(this.place());
  }
}
