import { Component, input, output } from '@angular/core';
import { TooltipDirective } from '../shared/ui/tooltip';
import { Place } from '../places/place';

@Component({
  imports: [TooltipDirective],
  selector: 'app-modal',
  styleUrl: './modal.scss',
  templateUrl: './modal.html',
})
export class Modal {

  place = input.required<Place>();
  opened = input(false);
  favorite = input(false);

  favoriteToggle = output<string>();

  close = output<void>();

  closeModal() {
    this.close.emit();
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
