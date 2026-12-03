//guard - запрещаем перейти на страничку не авторизованным пользователям

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from './auth-store';

export const authGuard: CanActivateFn = (route, state) => {
  const authStore = inject(AuthStore); //чтобы перенести метод isLoggedIn() из AuthStore
  const router = inject(Router); // чтобы сделать редирект в случае неавторизаванного пользователя

  if (authStore.isLoggedIn()) { //если пользователь зарегистрировался - переход на страничку произойдет
    return true;
  }

  // если пользователь не зарегился, отправляем его на страницу логин
  return router.createUrlTree(['/login'], {
    queryParams: {
      redirectUrl: state.url //перенос пользователя на ту страничку которую сначала пользователь хотел посетить не зарегистрировавшись
    }
  })
};
