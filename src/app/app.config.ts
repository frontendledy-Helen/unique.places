import {
  ApplicationConfig,
  InjectionToken,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth/auth-interceptor';

export const API_URL = new InjectionToken('API_URL'); //переменная для сохранения URL адреса, кот будем подставлять в проекте

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])), //обязательно регистрируем созданный authInterceptor
    //сюда передаем строку, которую хотим запровайдить под названием API_URL
    {provide: API_URL, useValue: 'http://localhost:3000/api'}
  ]
};
