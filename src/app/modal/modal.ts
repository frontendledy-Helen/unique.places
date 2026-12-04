import { Component, HostListener, inject, input, output } from '@angular/core';
import { TooltipDirective } from '../shared/ui/tooltip';
import { Place } from '../places/place';
import { CategoryNamePipe } from '../shared/category-name.pipe';
import { PriceLevelPipe } from '../shared/price-level.pipe';
import { RatingPipe } from '../shared/rating.pipe';
import { PlacesService } from '../places/places.service';

@Component({
  imports: [TooltipDirective, CategoryNamePipe, PriceLevelPipe, RatingPipe],
  selector: 'app-modal',
  styleUrl: './modal.scss',
  templateUrl: './modal.html',
})
export class Modal {
  placesService = inject(PlacesService)

  place = input.required<Place>();
  opened = input(false);
  favorite = input(false);

  favoriteToggle = output<string>();

  close = output<void>();

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeModal();
  }

  closeModal() {
    this.close.emit();
  }
}
