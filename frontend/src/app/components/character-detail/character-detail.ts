import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Character } from '../../models/character.model';
import { CharacterService } from '../../services/character.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-character-detail',
  imports: [RouterLink, ConfirmDialogComponent],
  templateUrl: './character-detail.html',
  styleUrl: './character-detail.css'
})
export class CharacterDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly characterService = inject(CharacterService);
  private readonly notificationService = inject(NotificationService);

  readonly character = signal<Character | null>(null);
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly confirmOpen = signal<boolean>(false);
  readonly deleting = signal<boolean>(false);

  readonly initials = computed(() => {
    const name = this.character()?.name ?? '';
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      return '?';
    }
    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  });

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    const id = Number(rawId);

    if (!rawId || !Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.error.set('Invalid character ID.');
      return;
    }

    this.loadCharacter(id);
  }

  loadCharacter(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.characterService.getCharacterById(id).subscribe({
      next: (data) => {
        this.character.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Character not found or could not be loaded.');
      }
    });
  }

  openDeleteDialog(): void {
    this.confirmOpen.set(true);
  }

  closeDeleteDialog(): void {
    this.confirmOpen.set(false);
  }

  confirmDelete(): void {
    const current = this.character();
    if (!current) {
      return;
    }

    this.deleting.set(true);
    this.characterService.deleteCharacter(current.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.confirmOpen.set(false);
        this.notificationService.success(`Deleted ${current.name}.`);
        this.router.navigate(['/characters']);
      },
      error: () => {
        this.deleting.set(false);
        this.notificationService.error(`Failed to delete ${current.name}.`);
      }
    });
  }
}
