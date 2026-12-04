import { Component, inject, OnInit, signal } from '@angular/core';
import { PlacesService } from '../../places/places.service';
import { Place } from '../../places/place';
import { PlaceCard } from '../../place-card/place-card';
import { Modal } from '../../modal/modal';
import { RouterLink } from '@angular/router';

@Component({
  imports: [PlaceCard, Modal, RouterLink],
  selector: 'app-favourites',
  styleUrl: './favourites-page.scss',
  templateUrl: './favourites-page.html',
})
export class FavouritesPage implements OnInit {
  placesService = inject(PlacesService);
  openedPlaceNames = signal<string[]>([]);
  loading = this.placesService.loading;
  favoritesError = this.placesService.favoritesError;

  selectedCard: Place | null = null; //место для окна. null значит, что окно закрыто

  ngOnInit() {
    // запрашиваем избранное
    this.placesService.loadFavorites().subscribe({
      error: (error) => console.error('Ошибка избранного: ', error),
    });
    this.loadFavorites();
  }

  loadFavorites() {
    this.placesService.loadFavorites().subscribe({
      error: (error) => console.error('Ошибка избранного: ', error),
    });
  }

  //развернуть / свернуть карточку
  isPlaceOpened(name: string): boolean {
    return this.openedPlaceNames().includes(name);
  }

  togglePlace(name: string): void {
    if (this.isPlaceOpened(name)) {
      this.openedPlaceNames.set(this.openedPlaceNames().filter((item) => item !== name));
    } else {
      this.openedPlaceNames.set([...this.openedPlaceNames(), name]);
    }
  }

  openModal(place: Place): void {
    // запоминает место, на котором нажали «Подробнее»
    this.selectedCard = place;
  }

  closeModal(): void {
    //записывает null, и окно исчезает
    this.selectedCard = null;
  }
}
