//guard - запретим переход на страницу login залогиненным пользователям

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from './auth-store';

export const authGuestGuard: CanActivateFn = (route, state) => {
  const authStore = inject(AuthStore); //чтобы перенести метод isLoggedIn() из AuthStore
  const router = inject(Router); // чтобы сделать редирект в случае неавторизаванного пользователя

  if (authStore.isLoggedIn()) { //если пользователь зарегистрировался - переход на страничку login запретим, а перереведем на /places
    return router.createUrlTree(['/places']);
  }

  // если пользователь не залогинен, то разрешаем ему войти на страничку login
  return true;
};
