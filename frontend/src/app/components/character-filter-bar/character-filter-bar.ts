import { Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CharacterFilterState } from '../../models/character.model';

@Component({
  selector: 'app-character-filter-bar',
  imports: [FormsModule],
  templateUrl: './character-filter-bar.html',
  styleUrl: './character-filter-bar.css'
})
export class CharacterFilterBarComponent {
  readonly games = input<string[]>([]);
  readonly roles = input<string[]>([]);
  readonly filter = input<CharacterFilterState>({
    searchTerm: '',
    selectedGame: '',
    selectedRole: ''
  });
  readonly totalCount = input<number>(0);
  readonly filteredCount = input<number>(0);

  readonly filterChange = output<CharacterFilterState>();

  readonly hasActiveFilters = computed(() => {
    const f = this.filter();
    return Boolean(f.searchTerm.trim() || f.selectedGame || f.selectedRole);
  });

  onSearchChange(searchTerm: string): void {
    this.filterChange.emit({ ...this.filter(), searchTerm });
  }

  onGameChange(selectedGame: string): void {
    this.filterChange.emit({ ...this.filter(), selectedGame });
  }

  onRoleChange(selectedRole: string): void {
    this.filterChange.emit({ ...this.filter(), selectedRole });
  }

  resetFilters(): void {
    this.filterChange.emit({
      searchTerm: '',
      selectedGame: '',
      selectedRole: ''
    });
  }
}
