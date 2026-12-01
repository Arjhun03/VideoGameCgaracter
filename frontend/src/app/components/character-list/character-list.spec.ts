import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CharacterListComponent } from './character-list';
import { CharacterService } from '../../services/character.service';
import { NotificationService } from '../../services/notification.service';
import { Character } from '../../models/character.model';

describe('CharacterListComponent', () => {
  let fixture: ComponentFixture<CharacterListComponent>;
  let component: CharacterListComponent;

  const sampleCharacters: Character[] = [
    { id: 1, name: 'Kratos', game: 'God of War', role: 'Warrior' },
    { id: 2, name: 'Ellie', game: 'The Last of Us', role: 'Survivor' }
  ];

  const charactersSignal = signal<Character[]>([]);

  const mockCharacterService = {
    characters: charactersSignal,
    getAllCharacters: vi.fn(() => {
      charactersSignal.set(sampleCharacters);
      return of(sampleCharacters);
    }),
    deleteCharacter: vi.fn((id: number) => {
      charactersSignal.update((list) => list.filter((c) => c.id !== id));
      return of(void 0);
    })
  };

  const mockNotificationService = {
    success: vi.fn(),
    error: vi.fn()
  };

  beforeEach(async () => {
    charactersSignal.set([]);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [CharacterListComponent],
      providers: [
        provideRouter([]),
        { provide: CharacterService, useValue: mockCharacterService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterListComponent);
    component = fixture.componentInstance;
  });

  it('should load and render character cards on init', () => {
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('app-character-card');
    expect(mockCharacterService.getAllCharacters).toHaveBeenCalledTimes(1);
    expect(cards.length).toBe(2);
  });

  it('should filter characters by search term', () => {
    fixture.detectChanges();

    component.onFilterChange({
      searchTerm: 'kratos',
      selectedGame: '',
      selectedRole: ''
    });
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('app-character-card');
    expect(cards.length).toBe(1);
  });

  it('should show error state when loading fails', () => {
    mockCharacterService.getAllCharacters.mockReturnValueOnce(
      throwError(() => new Error('Network error'))
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error-card')?.textContent).toContain(
      'Unable to Reach Roster API'
    );
  });

  it('should confirm and delete a character', () => {
    fixture.detectChanges();
    component.requestDelete(sampleCharacters[0]);
    fixture.detectChanges();

    component.confirmDelete();
    fixture.detectChanges();

    expect(mockCharacterService.deleteCharacter).toHaveBeenCalledWith(1);
    expect(mockNotificationService.success).toHaveBeenCalledWith('Deleted Kratos.');
    expect(fixture.nativeElement.querySelectorAll('app-character-card').length).toBe(1);
  });
});
