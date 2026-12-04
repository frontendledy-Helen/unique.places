import { computed, effect, inject, Injectable, Service, signal } from '@angular/core';
import { FavoritesRepository } from './favorites-repository';
import { Place } from './place';
import { catchError, finalize, tap, throwError } from 'rxjs';

//сервис для сохранения избранного
@Injectable({ providedIn: 'root' })

export class PlacesService {

  //избранное
  private readonly favoritesRepository = inject(FavoritesRepository);

  favorites = signal<Place[]>([]); //текущий список избранных мест. Сначала он пустой.
  favoritesError = signal<string | null>(null); //Сигнал для текста ошибки. string | null значит: внутри либо строка, либо null. Сразу записан null, то есть в момент создания сервиса ошибки нет
  loading = signal(false); //Сигнал «идёт загрузка». false значит, что запрос ещё не начался

  favoritesCount = computed(() => this.favorites().length); //счет избранных для header.ts

  // метод запрашивает избранное и по ходу запроса меняет три сигнала: идёт ли загрузка, какая ошибка и какой список показывать.
  loadFavorites() {
    this.loading.set(true); //Перед запросом включаем загрузку. set записывает новое значение в сигнал, шаблон перерисовывается и показывает лоадер.
    return this.favoritesRepository.getFavorites().pipe(
      tap((places) => {
        this.favoritesError.set(null);
        this.favorites.set(places);
      }),
      catchError((error) => {
        this.favoritesError.set('Не удалось загрузить избранное');
        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false)), //finalize выполняется в конце в любом случае: и после успеха, и после ошибки. Здесь он выключает загрузку. Поэтому loading.set(false) не нужно писать дважды, в next и в error.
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
