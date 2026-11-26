import { Component, computed, inject, signal } from '@angular/core';
import { PlacesService } from '../../places/places.service';

@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {

  private readonly placesService = inject(PlacesService)
  //сохраняем избранное по ключу (favourite-selected) в localStorage
  // private readonly favouriteStorageKey = 'favourite-selected';
  //
  // favoriteNames = signal<string[]>(this.readFavorites()); //храним все добавленные избранные
  //
   activeFavoritesCount = computed(() => this.placesService.favoriteNames().length); //количество выбранных избранных
  //
  // readFavorites(): string[] {
  //   const saved = localStorage.getItem(this.favouriteStorageKey);
  //   if (!saved) {
  //     return [];
  //   }
  //
  //   const parsed = JSON.parse(saved);
  //   return Array.isArray(parsed) ? parsed : [];
  // }
  //
  // isFavorite(name: string): boolean {
  //   return this.favoriteNames().includes(name);
  // }
  //
  // toggleFavorite(name: string): void {
  //   if (this.isFavorite(name)) {
  //     this.favoriteNames.set(this.favoriteNames().filter((item) => item !== name));
  //   } else {
  //     this.favoriteNames.set([...this.favoriteNames(), name]);
  //   }
  // }
}
