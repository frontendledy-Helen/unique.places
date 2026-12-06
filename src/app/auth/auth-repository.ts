import { inject, Service } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { API_URL } from '../app.config';
import { Observable } from 'rxjs';
import { SKIP_AUTH } from './auth-interceptor';
import { LoginResponse, RefreshTokenResponse } from './user';

@Service()
export class AuthRepository {
  private readonly http = inject(HttpClient);
  private readonly apiURL = inject(API_URL); //инжектим часть адреса url, потом подставим его в адрес запроса на бэкенд

  //здесь мы настроили чтобы интерцептор не применялся - настройка в auth-interceptor.ts
  //При логине SKIP_AUTH гарантирует, что к запросу не прилепится старый/невалидный токен, который мог остаться в localStorage.
  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(  `${this.apiURL}/auth/login`, { email, password }, {
      context: new HttpContext().set(SKIP_AUTH, true)
    });
  }

  //здесь мы настроили чтобы интерцептор не применялся - настройка в auth-interceptor.ts
  //При выходе из приложения SKIP_AUTH гарантирует, что к запросу не прилепится старый/невалидный токен, который мог остаться в localStorage.
  logout(refreshToken: string): Observable<void> {
    return this.http.post<void>(`${this.apiURL}/auth/logout`, { refreshToken }
      //{context: new HttpContext().set(SKIP_AUTH, true)} //Запрос /auth/logout должен уходить с access-токеном (бэкенд требует auth), а не с SKIP_AUTH
    );
  }

//метод обновляет access token с помощью refresh token
  refreshToken(refreshToken: string) :Observable<RefreshTokenResponse> {
    return this.http.post<RefreshTokenResponse>(  `${this.apiURL}/auth/refresh`, { refreshToken }, { // { refreshToken } тело запроса
      context: new HttpContext().set(SKIP_AUTH, true) // запрос отправится без авторизации
    });
  }






}
