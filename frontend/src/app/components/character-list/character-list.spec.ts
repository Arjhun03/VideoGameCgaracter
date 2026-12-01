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

  it('should expose sorted unique games and roles and filter by both selections', () => {
    fixture.detectChanges();
    charactersSignal.set([
      ...sampleCharacters,
      { id: 3, name: 'Atreus', game: 'God of War', role: 'Archer' }
    ]);

    expect(component.uniqueGames()).toEqual(['God of War', 'The Last of Us']);
    expect(component.uniqueRoles()).toEqual(['Archer', 'Survivor', 'Warrior']);

    component.onFilterChange({ searchTerm: '', selectedGame: 'God of War', selectedRole: 'Archer' });
    expect(component.filteredCharacters().map((character) => character.name)).toEqual(['Atreus']);
  });

  it('should match search terms against game and role and ignore surrounding spaces', () => {
    fixture.detectChanges();
    component.onFilterChange({ searchTerm: '  survivor  ', selectedGame: '', selectedRole: '' });
    expect(component.filteredCharacters().map((character) => character.name)).toEqual(['Ellie']);

    component.onFilterChange({ searchTerm: '  last of us ', selectedGame: '', selectedRole: '' });
    expect(component.filteredCharacters().map((character) => character.name)).toEqual(['Ellie']);
  });

  it('should clear active filters', () => {
    fixture.detectChanges();
    component.onFilterChange({ searchTerm: 'missing', selectedGame: 'Other', selectedRole: 'Other' });
    component.clearFilters();

    expect(component.filter()).toEqual({ searchTerm: '', selectedGame: '', selectedRole: '' });
    expect(component.filteredCharacters()).toEqual(sampleCharacters);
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

  it('should render the empty roster state', () => {
    mockCharacterService.getAllCharacters.mockReturnValueOnce(of([]));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No Characters Yet');
  });

  it('should show the no matches state and clear filters from the view', () => {
    fixture.detectChanges();
    component.onFilterChange({ searchTerm: 'missing', selectedGame: '', selectedRole: '' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No Matching Characters');
    fixture.nativeElement.querySelector('.state-card button').click();
    fixture.detectChanges();
    expect(component.filter().searchTerm).toBe('');
    expect(fixture.nativeElement.querySelectorAll('app-character-card').length).toBe(2);
  });

  it('should retry loading after an error', () => {
    mockCharacterService.getAllCharacters.mockReturnValueOnce(throwError(() => new Error('Offline')));
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.error-card button').click();
    fixture.detectChanges();

    expect(mockCharacterService.getAllCharacters).toHaveBeenCalledTimes(2);
    expect(component.error()).toBeNull();
    expect(component.loading()).toBe(false);
  });

  it('should do nothing when delete is confirmed without a pending character', () => {
    fixture.detectChanges();
    component.confirmDelete();
    expect(mockCharacterService.deleteCharacter).not.toHaveBeenCalled();
  });

  it('should cancel a pending deletion', () => {
    component.requestDelete(sampleCharacters[0]);
    component.cancelDelete();
    expect(component.characterPendingDelete()).toBeNull();
    expect(mockCharacterService.deleteCharacter).not.toHaveBeenCalled();
  });

  it('should report a delete failure and keep the pending character available for retry', () => {
    mockCharacterService.deleteCharacter.mockReturnValueOnce(
      throwError(() => new Error('Delete failed'))
    );
    fixture.detectChanges();
    component.requestDelete(sampleCharacters[0]);
    component.confirmDelete();

    expect(component.deleting()).toBe(false);
    expect(component.characterPendingDelete()).toEqual(sampleCharacters[0]);
    expect(mockNotificationService.error).toHaveBeenCalledWith('Failed to delete Kratos.');
  });
});
