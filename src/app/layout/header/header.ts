import { Component, computed, inject, signal } from '@angular/core';
import { PlacesService } from '../../places/places.service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';
import { finalize } from 'rxjs';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  private readonly placesService = inject(PlacesService);
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  activeFavoritesCount = computed(() => this.placesService.favoritesCount()); //количество выбранных избранных

  //finalize(() => ...) — это колбэк, который RxJS вызывает только когда Observable завершился (получил ответ от сервера, или ошибку). Он не выполняется при подписке.
  logout() {
    this.authStore
      .logout()
      .pipe(
        finalize(() => this.router.navigate(['/login'])), // выполнится ПОСЛЕ ответа сервера
      )
      .subscribe();
  }
}
