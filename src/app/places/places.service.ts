import { effect, Injectable, Service, signal } from '@angular/core';

//сервис для сохранения избранного
@Injectable({ providedIn: 'root' })

export class PlacesService {

  //сохраняем избранное по ключу (favourite-selected) в localStorage
  private readonly favouriteStorageKey = 'favourite-selected';

  constructor() {
    //(signal)
    effect(() => {
      localStorage.setItem(this.favouriteStorageKey, JSON.stringify(this.favoriteNames())); //передали в localStorage по ключу сохраненному в this.favouriteStorageKey, объект, который перевели в строку
    });
  }

  //чтобы header и places-page работали с одним источником - счет избранных
  readFavorites(): string[] {
    const saved = localStorage.getItem(this.favouriteStorageKey);
    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  }


  favoriteNames = signal<string[]>(this.readFavorites()); //храним все добавленные избранные


  isFavorite(name: string): boolean {
    return this.favoriteNames().includes(name);
  }

  toggleFavorite(name: string): void {
    if (this.isFavorite(name)) {
      this.favoriteNames.set(this.favoriteNames().filter((item) => item !== name));
    } else {
      this.favoriteNames.set([...this.favoriteNames(), name]);
    }
  }

}
