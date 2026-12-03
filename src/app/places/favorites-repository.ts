//Репозиторий только описывает запросы. Список не хранит.

import { inject, Service } from '@angular/core';
import { API_URL } from '../app.config';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Place } from './place';

@Service()
export class FavoritesRepository {

  private readonly apiURL = inject(API_URL);
  private readonly http = inject(HttpClient);

  getFavorites(): Observable<Place[]> {
    return this.http
      .get<{ items: Place[]; total: number }>(`${this.apiURL}/favorites`) //Ответ приходит обёрткой { items, total }
      .pipe(map((response) => response.items ?? [])); //map оставляет только массив мест, ?? [] подставляет пустой массив, если items нет.
  }

  //addFavorite вызывает POST и кладёт id в тело { placeId }. Сервер отвечает объектом { place }, map достаёт само место.
  addFavorite(placeId: string): Observable<Place> {
    return this.http
      .post<{ place: Place }>(`${this.apiURL}/favorites`, { placeId })
      .pipe(map((response) => response.place));
  }

  removeFavorite(placeId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiURL}/favorites/${placeId}`);
  }

}
