import { inject, Service, signal } from '@angular/core';
import { Place } from './place';
import { PlacesRepository } from './places-repository';
import { catchError, tap, throwError } from 'rxjs';

@Service()
export class PlacesStore {
  private readonly placesRepository = inject(PlacesRepository); //инжектим сервис

  places = signal<Place[]>([]); //в момент создания сигнала, места еще не получили из бэкенд
  placesError = signal<string | null>(null); //по умолчанию ошибки нет



  //загрузка мест из бэкенд через Observable
  loadPlaces() {
    return this.placesRepository.getPlaces().pipe(
      tap((places: Place[]) => {
        //tap - значит ничего не изменяя
        this.places.set(places); //положили в сигнал полученные места
      }),
      catchError((error) => {
        this.placesError.set('Попробуйте перезайти в систему или обратитесь в поддрежку'); //поместили ошибку, наш текст в сигнал

        return throwError(() => error); //throwError — создаёт Observable, который сразу генерирует ошибку, когда нужно прервать поток и передать ошибку в subscribe.error()
      }),
    );
  }
}
