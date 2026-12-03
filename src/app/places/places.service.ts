import { computed, effect, inject, Injectable, Service, signal } from '@angular/core';
import { FavoritesRepository } from './favorites-repository';
import { Place } from './place';
import { tap } from 'rxjs';

//сервис для сохранения избранного
@Injectable({ providedIn: 'root' })

export class PlacesService {

  //избранное
  private readonly favoritesRepository = inject(FavoritesRepository);

  favorites = signal<Place[]>([]); //текущий список избранных мест. Сначала он пустой.

  favoritesCount = computed(() => this.favorites().length); //счет избранных для header.ts

  // запрашивает список и в tap записывает его в сигнал
  loadFavorites() {
    return this.favoritesRepository.getFavorites().pipe(
      tap((places) => this.favorites.set(places)),
    );
  }

  //проверяет, есть ли в списке место с таким id. some даёт true, если нашёлся хотя бы один такой элемент.
  // По этому значению сердечко закрашивается.
  isFavorite(id: string): boolean {
    return this.favorites().some((place) => place.id === id);
  }

  //toggleFavorite получает id от карточки. Если место уже в списке, уходит DELETE.
  // В tap после успеха это место убирается фильтром.
  // Если места нет, уходит POST, и пришедшее место вставляется в начало: [place, ...places].
  toggleFavorite(placeId: string): void {
    if (this.isFavorite(placeId)) {
      this.favoritesRepository.removeFavorite(placeId).pipe(
        tap(() => {
          this.favorites.update((places) => places.filter((place) => place.id !== placeId));
        }),
      ).subscribe({
        error: (error) => console.error('Ошибка избранного: ', error),
      });
      return;
    }

    this.favoritesRepository.addFavorite(placeId).pipe(
      tap((place) => {
        this.favorites.update((places) => [place, ...places]);
      }),
    ).subscribe({
      error: (error) => console.error('Ошибка избранного: ', error),
    });
  }

}
