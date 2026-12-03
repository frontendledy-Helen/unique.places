import { inject, Service } from '@angular/core';
import { API_URL } from '../app.config';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Place } from './place';

@Service()
export class PlacesRepository {

  private readonly apiURL = inject(API_URL); //инжектим часть адреса url, потом подставим его в адрес запроса на бэкенд
  private readonly http = inject(HttpClient);

  //запрос с бэкенда всех мест без обертки { items, total }
  getPlaces(category = '' ): Observable<Place[]> {

    const params = category ? { category } : undefined;

    //создали описание будущего запроса, тело ответа будет объектом с двумя полями { items: Place[]; total: number }
    return this.http
      .get<{ items: Place[]; total: number }>(`${this.apiURL}/places`, { params })
      .pipe(map((response) => response.items ?? [])); //берем только items: Place[]
  }
}
