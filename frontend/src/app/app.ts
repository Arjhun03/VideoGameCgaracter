import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar';
import { ToastNotificationComponent } from './components/toast-notification/toast-notification';
import { CharacterService } from './services/character.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, ToastNotificationComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly characterService = inject(CharacterService);

  readonly totalCharacters = computed(() => this.characterService.characters().length);
}
