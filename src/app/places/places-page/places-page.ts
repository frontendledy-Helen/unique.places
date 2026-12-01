import { Component, computed, DestroyRef, effect, inject, OnInit, signal } from '@angular/core';
import { Modal } from '../../modal/modal';
import { PlaceCard } from '../../place-card/place-card';
import { Place } from '../place';
import { PlacesService } from '../places.service';
import { PlacesStore } from '../places-store';
import { switchMap } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [Modal, PlaceCard],
  selector: 'app-main-page',
  styleUrl: './places-page.scss',
  templateUrl: './places-page.html',
})
export class PlacesPage implements OnInit {
  private readonly router = inject(Router); //для редиректа
  private readonly route = inject(ActivatedRoute); //для считывания инфо из URL

  placesService = inject(PlacesService);
  placesStore = inject(PlacesStore);
  //т.к автоматическая отписка takeUntilDestroyed не находится в constructor инжектим destroyRef
  private readonly destroyRef = inject(DestroyRef)

  places = this.placesStore.places; //получили массив задач из сервиса (там signal)
  placesError = this.placesStore.placesError; //прокинем ошибку сюда из PlacesStore, чтобы вывести в html

  //Подписываемся на изменения параметров URL через queryParams, id получем после ?id=1. Когда URL меняется — выполняется код внутри.
  //через метод pipe получим доступ к применению метода takeUntilDestroyed и других к Observable
  async ngOnInit() { //подписались на Observable
    this.placesStore.loadPlaces() //Загружает все задачи с бэкенда. Возвращает Observable, который выполнится один раз и завершится.
      .pipe(
        switchMap(() => this.route.queryParams), //задачи загрузились → теперь переключись на queryParams - переключили на Observable с queryParams и подписка сработает уже на Observable с queryParams
        takeUntilDestroyed(this.destroyRef)) //автоматическая отписка от Observable, обязательно инжектим DestroyRef
      .subscribe({  // Получаем результат — queryParams из URL - при загрузке страницы подгрузятся все задачи с бэкенда
        next: (params) => {
          //this.updateSelectedTaskFromRoute(params);
          console.log('Места загружены');
        },
        error: (error) => {
          console.error('Ошибка загрузки: ', error);
        }
      });
  }

  filters: { value: string; label: string }[] = [
    { value: '', label: 'Все' },
    { value: 'hotel', label: 'Отели' },
    { value: 'restaurant', label: 'Рестораны' },
    { value: 'entertainment', label: 'Развлечения' },
    { value: 'nature', label: 'Природа' },
    { value: 'culture', label: 'Культура' },
    { value: 'architecture', label: 'Архитектура' },
    { value: 'spa', label: 'СПА и релакс' },
  ];

  openedPlaceNames = signal<string[]>([]); //сюда сохраним все открытые карточки

  isPlaceOpened(name: string): boolean {
    return this.openedPlaceNames()?.includes(name); //проверка открыта ли карточка (false или true)
  }

  togglePlace(name: string): void {
    // this.openedPlaceName = this.openedPlaceName === name ? null : name;
    if (this.isPlaceOpened(name)) {
      //если метод вернул true
      this.openedPlaceNames.set(this.openedPlaceNames().filter((item) => item !== name)); //будет новый массив из элементов не равных имени, которое пришло в togglePlace
    } else {
      //если метод this.isPlaceOpened(name) вернул false
      this.openedPlaceNames.set([...this.openedPlaceNames(), name]); //d массив openedPlaceNames добавилось новое имя открытой карточки
    }
  }

  selectedCategory = signal(''); //выбранная категория, начальное состояние

  selectCategory(value: string): void {
    this.selectedCategory.set(value);
  }

  //фильтрация по категориям
  filteredPlaces = computed(() => {
    const category = this.selectedCategory(); //нажатая кнопка фильтра

    if (category === '') {
      //все категории
      return this.places();
    }
    //иначе остаются только карточки с той же category, что у нажатой кнопки.
    return this.places().filter((place) => place.category === category);
  });


  selectedCard: Place | null = null;

  openModal(place: Place): void {
    this.selectedCard = place;
  }

  closeModal() {
    this.selectedCard = null;
  }

}
