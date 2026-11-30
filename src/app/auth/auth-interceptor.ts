import {
  HttpContextToken,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from './auth-store';
import { catchError, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';

//SKIP_AUTH — это "пропуск" для запросов, которые должны пройти без авторизации
//если где-то будет применяться для запросов эта константа SKIP_AUTH - то auth-interceptor по умолчанию пропускать не будем
export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

//Interceptor — это "посредник" между твоим кодом и HTTP-запросами. Он перехватывает все запросы и может их изменить.
//С interceptor — токен добавляется автоматически ко всем запросам
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  //если SKIP_AUTH мы применили к запросу, то проводим далее наш код без токенов
  if (req.context.get(SKIP_AUTH)) {
    return next(req); //запрос на бэкенд пройдет дальше без токена
  }

  const router = inject(Router);

  const authStore = inject(AuthStore);
  const token = authStore.accessToken(); //сюда будет поступать токен сразу при любом изменении

  //Мы не можем изменить req, но можем создать его копию с изменениями.
  //req.clone() — создаём НОВЫЙ запрос с добавленным заголовком, т.к. переменную req менять нельзя
  const request = token ? req.clone({  //если токен есть создаем клон-запрос
    setHeaders: {
      Authorization: `Bearer ${token}`, // ← добавляем токен
    },
  }) : req; //иначе будем добавлять req — исходный запрос без токен (без Authorization)

  // если просрочился токен - ошибка 401, вызываем Observable на обновление токена
  return next(request).pipe(
    //Отправляем запрос с токеном
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        // не 401 — пропускаем ошибку дальше
        return throwError(() => error);
      }
      //если есть ошибка 401 - токен истек
      return authStore.refreshAccessToken().pipe(
        //Запрашиваем новый токен
        switchMap((newToken) => {
          //switchMap переключает один Observable на другой Observable
          return next(
            req.clone({
              //повтор операции выше с новым токеном
              setHeaders: {
                Authorization: `Bearer ${newToken}`, // ← добавляем новый токен
              },
            }),
          );
        }),
        //если токен не удалось обновить
        catchError((refreshError) => {
          //сначала разлогинем пользователя
          authStore.clearSession();
          //далее перекинем пользователя на страницу логин
          router.navigate(['/login']);

          return throwError(() => refreshError);
        }),
      );
    }),
  );
};

