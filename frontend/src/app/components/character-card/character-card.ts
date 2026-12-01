import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Character } from '../../models/character.model';

@Component({
  selector: 'app-character-card',
  imports: [RouterLink],
  templateUrl: './character-card.html',
  styleUrl: './character-card.css'
})
export class CharacterCardComponent {
  readonly character = input.required<Character>();
  readonly deleteRequested = output<Character>();

  readonly initials = computed(() => {
    const words = this.character().name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      return '?';
    }
    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  });

  onDeleteClick(): void {
    this.deleteRequested.emit(this.character());
  }
}
