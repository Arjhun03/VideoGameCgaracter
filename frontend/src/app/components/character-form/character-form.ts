import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CharacterService } from '../../services/character.service';
import { NotificationService } from '../../services/notification.service';

function nonBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  return value.length > 0 && value.trim().length === 0 ? { blank: true } : null;
}

@Component({
  selector: 'app-character-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './character-form.html',
  styleUrl: './character-form.css'
})
export class CharacterFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly characterService = inject(CharacterService);
  private readonly notificationService = inject(NotificationService);

  readonly roleSuggestions = [
    'Protagonist',
    'Antagonist',
    'Companion',
    'Tank',
    'DPS',
    'Support',
    'Strategist'
  ];

  readonly characterId = signal<number | null>(null);
  readonly isEditMode = computed(() => this.characterId() !== null);
  readonly loadingCharacter = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100), nonBlankValidator]],
    game: ['', [Validators.required, Validators.maxLength(100), nonBlankValidator]],
    role: ['', [Validators.required, Validators.maxLength(100), nonBlankValidator]]
  });

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    if (!rawId) {
      return;
    }

    const parsedId = Number(rawId);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      this.loadError.set('Invalid character ID.');
      return;
    }

    this.characterId.set(parsedId);
    this.fetchCharacter(parsedId);
  }

  private fetchCharacter(id: number): void {
    this.loadingCharacter.set(true);
    this.loadError.set(null);

    this.characterService.getCharacterById(id).subscribe({
      next: (character) => {
        this.form.patchValue({
          name: character.name,
          game: character.game,
          role: character.role
        });
        this.loadingCharacter.set(false);
      },
      error: () => {
        this.loadingCharacter.set(false);
        this.loadError.set('Character not found or could not be loaded.');
      }
    });
  }

  selectRoleSuggestion(role: string): void {
    this.form.controls.role.setValue(role);
    this.form.controls.role.markAsDirty();
    this.form.controls.role.markAsTouched();
  }

  hasError(controlName: 'name' | 'game' | 'role'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: 'name' | 'game' | 'role', label: string): string {
    const control = this.form.controls[controlName];
    if (control.hasError('required') || control.hasError('blank')) {
      return `${label} is required.`;
    }
    if (control.hasError('maxlength')) {
      return `${label} cannot exceed 100 characters.`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload = {
      name: raw.name.trim(),
      game: raw.game.trim(),
      role: raw.role.trim()
    };

    this.submitting.set(true);
    this.submitError.set(null);

    const id = this.characterId();
    if (id !== null) {
      this.characterService.updateCharacter(id, payload).subscribe({
        next: () => {
          this.submitting.set(false);
          this.notificationService.success(`Updated ${payload.name}.`);
          this.router.navigate(['/characters', id]);
        },
        error: () => {
          this.submitting.set(false);
          this.submitError.set('Could not update character. Please try again.');
        }
      });
      return;
    }

    this.characterService.createCharacter(payload).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.notificationService.success(`Added ${created.name} to the roster.`);
        this.router.navigate(['/characters']);
      },
      error: () => {
        this.submitting.set(false);
        this.submitError.set('Could not create character. Please try again.');
      }
    });
  }
}
