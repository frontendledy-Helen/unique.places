import { Component, computed, DestroyRef, effect, inject, OnInit, signal } from '@angular/core';
import { Modal } from '../../modal/modal';
import { PlaceCard } from '../../place-card/place-card';
import { Place } from '../place';
import { PlacesService } from '../places.service';
import { PlacesStore } from '../places-store';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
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
  loading = signal(true); //загрузка

  //Подписываемся на изменения параметров URL через queryParams, id получем после ?id=1. Когда URL меняется — выполняется код внутри.
  //через метод pipe получим доступ к применению метода takeUntilDestroyed и других к Observable
  async ngOnInit() { //подписались на Observable
    this.route.queryParamMap //this.route — текущий маршрут. queryParamMap — поток параметров после ?
      .pipe(
        map((params) => params.get('category') ?? ''), //из всех параметров берётся только category. params.get('category')
        distinctUntilChanged(), //Пропускает значение дальше только если оно отличается от предыдущего. Повторный переход на ту же категорию не вызывает новый запрос.
        tap((category) => {
          this.selectedCategory.set(category); //Записывает категорию в сигнал. Кнопка фильтра с этим значением получает класс активной.
          this.loading.set(true); //Включает экран «Загружаем места...»
        }),
        switchMap((category) => //Если кликнуть другую категорию до ответа, предыдущий запрос отменяется, и остаётся только последний
          this.placesStore.loadPlaces(category).pipe( //Запрашивает места определенной категории
            catchError((error) => { //Срабатывает, если loadPlaces завершился ошибкой
              console.error('Ошибка загрузки: ', error);
              return of(null); //Подставляет пустое успешное значение вместо ошибки. Поток адреса остаётся живым, а шаблон показывает экран ошибки
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef), //Отписывается от потока, когда пользователь уходит со страницы
      )
      .subscribe(() => this.loading.set(false)); //Запускает всю цепочку

    //подписка на загрузку избранного
    this.placesService.loadFavorites()
      .subscribe({
      error: (error) => console.error('Ошибка избранного: ', error),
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

  selectCategory(value: string): void {  //Метод вызывается по клику на кнопку фильтра. value — это значение кнопки: ''
    // this.selectedCategory.set(value);
    // navigate меняет URL. Пустой массив [] значит: путь не менять, остаться на текущей странице /places. Меняются только параметры после ?
    this.router.navigate([], {
      relativeTo: this.route, //this.route — текущий маршрут этой страницы. Пустой путь [] считается относительно него, поэтому переход остаётся на /places
      queryParams: { category: value || null }, //это новый query-параметр. Для отелей получится /places?category=hotel
      queryParamsHandling: 'merge', //merge объединяет новые параметры с теми, что уже есть в адресе. category заменится, остальные параметры сохранятся
    });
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

  //обработчик кнопки «Попробовать снова». Он ещё раз запрашивает места для той категории, которая сейчас записана в адресе
  loadPlaces() {
    const category = this.route.snapshot.queryParamMap.get('category') ?? ''; //snapshot — это адрес в момент клика, без подписки. Из него читается category
    this.loading.set(true);
    this.placesStore.loadPlaces(category).subscribe({
      next: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }


  selectedCard: Place | null = null;

  openModal(place: Place): void {
    this.selectedCard = place;
  }

  closeModal() {
    this.selectedCard = null;
  }

}
