import { Component } from '@angular/core';
import { Footer } from './layout/footer/footer';
import { RouterOutlet } from '@angular/router';




@Component({
  imports: [Footer, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
