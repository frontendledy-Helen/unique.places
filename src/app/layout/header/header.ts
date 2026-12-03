import { Component, computed, inject, signal } from '@angular/core';
import { PlacesService } from '../../places/places.service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';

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


  logout() {
    this.authStore.logout().subscribe();
    this.router.navigate(['/login']);
  }

}
