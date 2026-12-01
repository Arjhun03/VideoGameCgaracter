import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Character, CharacterFilterState } from '../../models/character.model';
import { CharacterService } from '../../services/character.service';
import { NotificationService } from '../../services/notification.service';
import { CharacterCardComponent } from '../character-card/character-card';
import { CharacterFilterBarComponent } from '../character-filter-bar/character-filter-bar';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-character-list',
  imports: [
    RouterLink,
    CharacterCardComponent,
    CharacterFilterBarComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './character-list.html',
  styleUrl: './character-list.css'
})
export class CharacterListComponent implements OnInit {
  private readonly characterService = inject(CharacterService);
  private readonly notificationService = inject(NotificationService);

  readonly characters = this.characterService.characters;
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly deleting = signal<boolean>(false);
  readonly characterPendingDelete = signal<Character | null>(null);

  readonly filter = signal<CharacterFilterState>({
    searchTerm: '',
    selectedGame: '',
    selectedRole: ''
  });

  readonly uniqueGames = computed(() =>
    Array.from(new Set(this.characters().map((c) => c.game).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b)
    )
  );

  readonly uniqueRoles = computed(() =>
    Array.from(new Set(this.characters().map((c) => c.role).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b)
    )
  );

  readonly filteredCharacters = computed(() => {
    const { searchTerm, selectedGame, selectedRole } = this.filter();
    const query = searchTerm.trim().toLowerCase();

    return this.characters().filter((character) => {
      const matchesQuery =
        !query ||
        character.name.toLowerCase().includes(query) ||
        character.game.toLowerCase().includes(query) ||
        character.role.toLowerCase().includes(query);
      const matchesGame = !selectedGame || character.game === selectedGame;
      const matchesRole = !selectedRole || character.role === selectedRole;

      return matchesQuery && matchesGame && matchesRole;
    });
  });

  ngOnInit(): void {
    this.loadCharacters();
  }

  loadCharacters(): void {
    this.loading.set(true);
    this.error.set(null);

    this.characterService.getAllCharacters().subscribe({
      next: () => {
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load characters. Make sure the backend API is running.');
      }
    });
  }

  onFilterChange(nextFilter: CharacterFilterState): void {
    this.filter.set(nextFilter);
  }

  clearFilters(): void {
    this.filter.set({ searchTerm: '', selectedGame: '', selectedRole: '' });
  }

  requestDelete(character: Character): void {
    this.characterPendingDelete.set(character);
  }

  cancelDelete(): void {
    this.characterPendingDelete.set(null);
  }

  confirmDelete(): void {
    const target = this.characterPendingDelete();
    if (!target) {
      return;
    }

    this.deleting.set(true);
    this.characterService.deleteCharacter(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.characterPendingDelete.set(null);
        this.notificationService.success(`Deleted ${target.name}.`);
      },
      error: () => {
        this.deleting.set(false);
        this.notificationService.error(`Failed to delete ${target.name}.`);
      }
    });
  }
}
