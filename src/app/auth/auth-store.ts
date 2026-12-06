import { computed, inject, Service, signal } from '@angular/core';
import { LocalStorage } from '../shared/local-storage';
import { finalize, map, Observable, of, tap, throwError } from 'rxjs';
import { LoginResponse, RefreshTokenResponse, User } from './user';
import { AuthRepository } from './auth-repository';

//здесь будет хранится состояние авторизации для всего приложения
//для проверки - пользователь залогинен или нет

@Service()
export class AuthStore {
  //это ключи для хранения в localStorage. Они хранят два типа токенов:
  private readonly accessTokenKey = 'access'; // Отправляется с каждым запросом к серверу в заголовке Authorization: Bearer <token>
  private readonly refreshTokenKey = 'refresh'; // Используется только для получения нового access token когда старый истёк
  private readonly userKey = 'user'; //ключ для хранения данных пользователя в localStorage.

  private readonly localStorage = inject(LocalStorage); // получим данные из localstorage по ключу tokenKey

  private readonly authRepository = inject(AuthRepository);

  //создадим сигнал токен, который сразу при загрузке приложения будет подгружать хранящийся токен из localstorage
  // сделали public, чтобы можно было получать в интерсепторе auth-interceptor.ts
  public accessToken = signal<string | null>(this.localStorage.getItem(this.accessTokenKey));
  public refreshToken = signal<string | null>(this.localStorage.getItem(this.refreshTokenKey));
  //создадим сигнал user, который сразу при загрузке приложения будет подгружать хранящийся токен из localstorage по ключу userKey
  user = signal<User | null>(this.localStorage.getItem(this.userKey));

  //создадим флаг, кот будет определять, есть ли авторизованность у пользователя (либо true или false)
  isLoggedIn = computed(() => !!this.accessToken()); //при каждом изменении token будет срабатывать

  login(email: string, password: string): Observable<LoginResponse> {
    return this.authRepository.login(email, password).pipe(
      tap((response: LoginResponse) => {
        //если пришел объект login response - запишем в localstorage полученные данные
        this.localStorage.setItem(this.accessTokenKey, response.accessToken);
        this.localStorage.setItem(this.refreshTokenKey, response.refreshToken);
        this.localStorage.setItem(this.userKey, response.user);

        //далее нужно обновить сигналы
        this.accessToken.set(response.accessToken);
        this.refreshToken.set(response.refreshToken);
        this.user.set(response.user);
      }),
      //ошибку не отлавлиаем на промежуточном этапе
    );
  }

  //метод очищает localstorage и signals
  logout(): Observable<void> {
    const refreshToken = this.refreshToken(); //сюда получили refreshToken с бекенда

    //очистка localStorage и сигналов
   // this.clearSession(); - перенос в конец метода

    //если есть refreshToken то отправим запрос на бэкенд или если нет refreshToken получим undefined - который через of превратили в Observable
    return (refreshToken ? this.authRepository.logout(refreshToken) : of(undefined)).pipe(
      //finalize выполнится и при успехе, и при ошибке — сессия очистится в любом случае, но после того как запрос уже отправился
      finalize(() => this.clearSession()), //сделали выход из системы, очистили refreshToken
    );
  }

  //очистка localStorage и сигналов когда это надо
  clearSession() {
    this.localStorage.removeItem(this.accessTokenKey);
    this.localStorage.removeItem(this.refreshTokenKey);
    this.localStorage.removeItem(this.userKey);

    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.user.set(null);
  }

  //получим и обновим данные по токену, с помощью refreshToken, чтобы пользователь не логинился каждые 15 минут, по истечении токена
  refreshAccessToken(): Observable<string> {
    const refreshToken = this.refreshToken();
    if (!refreshToken) {
      return throwError(() => 'Refresh-токен отсутствует');
    }

    //если Refresh-токен есть, то делаем запрос нового токена через репозиторий
    return this.authRepository.refreshToken(refreshToken).pipe(
      tap((response: RefreshTokenResponse) => {
        this.localStorage.setItem(this.accessTokenKey, response.accessToken); //сохраним новый токен в localStorage
        this.accessToken.set(response.accessToken); //обновим сигнал
      }),
      //изменим тип, который далее передадим в другой компонент auth-inceptor
      map((response: RefreshTokenResponse) => response.accessToken), //передадим только один параметр
    );
  }
}
