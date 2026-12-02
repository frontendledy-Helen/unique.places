import { Component, inject, signal } from '@angular/core';
import { Footer } from '../../layout/footer/footer';
import { LoginFormModel } from '../user';
import { AuthStore } from '../auth-store';
import { ActivatedRoute, Router } from '@angular/router';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [Footer, FormField, FormRoot],
  selector: 'app-login-page',
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
})
export class LoginPage {
  private readonly authStore = inject(AuthStore); //для проверки залогинен или нет пользователь
  private readonly router = inject(Router); //для редиректа
  private readonly route = inject(ActivatedRoute); //для считывания инфо из URL

  showPassword = signal(false); //в input показать паспорт

  loginModel = signal<LoginFormModel>({
    email: '',
    password: '',
  });

  //для input
  focusedInput = signal('');  // пусто, email или password

  loginForm = form(
    this.loginModel,
    (schemaPath) => {
      required(schemaPath.email, { message: 'Введите Ваш email' });
      email(schemaPath.email, { message: 'Некорректный email' });
      required(schemaPath.password, { message: 'Введите Ваш пароль' });
      minLength(schemaPath.password, 6, {
        message: 'Пароль должен содержать минимум 6 символов',
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const { email, password } = this.loginModel();
            await firstValueFrom(this.authStore.login(email, password)); //превратили Observable в Promise с помощью firstValueFrom

            //получим данные из URL в redirectUrl, если нет - получим null, тогда переход будет на /tasks
            const redirectUrl = this.route.snapshot.queryParamMap.get('redirectUrl') || '/places';

            //если логин успешно прошел
            await this.router.navigateByUrl(redirectUrl); // переходим на странику, которая сохранилась в URL
            return; // обязательно по правилам использования кампилятора TS
          } catch (e) {
            return {
              kind: 'login-error', //ключ к ошибке
              message: 'Неверный email или пароль',
              fieldThree: field, //прикрепляем ошибку ко всей форме
            };
          }
        },
      },
    },
  );
}
