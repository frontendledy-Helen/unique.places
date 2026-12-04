import { Routes } from '@angular/router';
import { authGuestGuard } from './auth/auth-guest-guard';
import { authGuard } from './auth/auth-guard';

export const routes: Routes = [
  {
    path: 'login', //отдельно path: 'login',чтобы header не подгружался
    canActivate: [authGuestGuard], ///запрет перехода для активироанного пользователя
    //Это ленивая загрузка компонента — компонент загружается только когда пользователь реально переходит на эту страницу.
    loadComponent: () => import('./auth/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    canActivateChild: [authGuard], //защита перехода на странички для незарегистрированного пользователя
    children: [
      { path: '', redirectTo: '/places', pathMatch: 'full' }, //если адресная строка полностью пустая, то будет перебрасывать на страницу places

      //дочерние шаблоны будут с layout
      {
        path: 'places',
        loadComponent: () => import('./places/places-page/places-page').then((m) => m.PlacesPage),
      },
      {
        path: 'favourites',
        loadComponent: () =>
          import('./pages/favourites-page/favourites-page').then((m) => m.FavouritesPage),
      },
      { //Wildcard-маршрут, который подходит для URL, не обработанных предыдущими маршрутами
        //это "ловушка" для несуществующих маршрутов. Angular проверяет маршруты по порядку, и если ни один не подошёл — срабатывает **.
        path: '**',
        loadComponent: () =>
          import('./pages/not-found-page/not-found-page').then((m) => m.NotFoundPage), //ленивая загрузка компонента - откроется страничка 404
      },
    ],
  },



];
