import { Routes } from '@angular/router';


export const routes: Routes = [

  {
    path: 'login', //отдельно path: 'login',чтобы layout не подкгружался
    // canActivate: [],
    //Это ленивая загрузка компонента — компонент загружается только когда пользователь реально переходит на эту страницу.
    loadComponent: () => import('./auth/login-page/login-page').then((m) => m.LoginPage),
  },
  { path: '', redirectTo: '/places', pathMatch: 'full' }, //если адресная строка полностью пустая, то будет перебрасывать на страницу tasks
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    //canActivateChild: [], //защита перехода на странички для незарегистрированного пользователя
    children: [
      //дочерние шаблоны будут с layout
      {
        path: 'places',
        loadComponent: () =>
          import('./places/places-page/places-page').then((m) => m.PlacesPage),
      },
      {
        path: 'favourites',
        loadComponent: () =>
          import('./pages/favourites-page/favourites-page').then((m) => m.FavouritesPage),
      },
    ],
  },


];
