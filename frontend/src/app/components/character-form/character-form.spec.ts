import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CharacterFormComponent } from './character-form';
import { CharacterService } from '../../services/character.service';
import { NotificationService } from '../../services/notification.service';

describe('CharacterFormComponent', () => {
  const mockCharacterService = {
    getCharacterById: vi.fn(),
    createCharacter: vi.fn(),
    updateCharacter: vi.fn()
  };

  const mockNotificationService = {
    success: vi.fn(),
    error: vi.fn()
  };

  function setup(routeId: string | null): ComponentFixture<CharacterFormComponent> {
    TestBed.configureTestingModule({
      imports: [CharacterFormComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap(routeId ? { id: routeId } : {})
            }
          }
        },
        { provide: CharacterService, useValue: mockCharacterService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    });

    return TestBed.createComponent(CharacterFormComponent);
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should validate required fields and submit new character in create mode', () => {
    const created = { id: 5, name: 'Link', game: 'Zelda', role: 'Hero' };
    mockCharacterService.createCharacter.mockReturnValue(of(created));

    const fixture = setup(null);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.onSubmit();
    expect(mockCharacterService.createCharacter).not.toHaveBeenCalled();

    component.form.setValue({ name: ' Link ', game: 'Zelda', role: 'Hero' });
    component.onSubmit();

    expect(mockCharacterService.createCharacter).toHaveBeenCalledWith({
      name: 'Link',
      game: 'Zelda',
      role: 'Hero'
    });
    expect(mockNotificationService.success).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/characters']);
  });

  it('should load character and update in edit mode', () => {
    mockCharacterService.getCharacterById.mockReturnValue(
      of({ id: 3, name: 'Samus Aran', game: 'Metroid', role: 'Bounty Hunter' })
    );
    mockCharacterService.updateCharacter.mockReturnValue(of(void 0));

    const fixture = setup('3');
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.isEditMode()).toBe(true);
    expect(component.form.controls.name.value).toBe('Samus Aran');

    component.selectRoleSuggestion('Protagonist');
    component.onSubmit();

    expect(mockCharacterService.updateCharacter).toHaveBeenCalledWith(3, {
      name: 'Samus Aran',
      game: 'Metroid',
      role: 'Protagonist'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/characters', 3]);
  });

  it('should leave the form in create mode when no route ID is present', () => {
    const fixture = setup(null);
    fixture.detectChanges();

    expect(fixture.componentInstance.isEditMode()).toBe(false);
    expect(mockCharacterService.getCharacterById).not.toHaveBeenCalled();
  });

  it('should show an error for an invalid route ID without requesting a character', () => {
    const fixture = setup('not-a-number');
    fixture.detectChanges();

    expect(fixture.componentInstance.loadError()).toBe('Invalid character ID.');
    expect(mockCharacterService.getCharacterById).not.toHaveBeenCalled();
  });

  it('should show a load error when the requested character cannot be fetched', () => {
    mockCharacterService.getCharacterById.mockReturnValue(throwError(() => new Error('Not found')));
    const fixture = setup('9');
    fixture.detectChanges();

    expect(fixture.componentInstance.loadingCharacter()).toBe(false);
    expect(fixture.componentInstance.loadError()).toBe('Character not found or could not be loaded.');
  });

  it('should reject blank and overlong field values and return field messages', () => {
    const fixture = setup(null);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.form.controls.name.setValue('   ');
    component.form.controls.name.markAsTouched();
    expect(component.hasError('name')).toBe(true);
    expect(component.getErrorMessage('name', 'Character name')).toBe('Character name is required.');

    component.form.controls.game.setValue('x'.repeat(101));
    component.form.controls.game.markAsDirty();
    expect(component.getErrorMessage('game', 'Video game')).toBe('Video game cannot exceed 100 characters.');
    expect(component.getErrorMessage('role', 'Role')).toBe('Role is required.');
  });

  it('should show create failure and clear submitting state', () => {
    mockCharacterService.createCharacter.mockReturnValue(throwError(() => new Error('Server error')));
    const fixture = setup(null);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.form.setValue({ name: 'Cloud', game: 'Final Fantasy VII', role: 'Soldier' });

    component.onSubmit();

    expect(component.submitting()).toBe(false);
    expect(component.submitError()).toBe('Could not create character. Please try again.');
  });

  it('should show update failure and clear submitting state', () => {
    mockCharacterService.getCharacterById.mockReturnValue(of({ id: 4, name: 'Lara', game: 'Tomb Raider', role: 'Adventurer' }));
    mockCharacterService.updateCharacter.mockReturnValue(throwError(() => new Error('Server error')));
    const fixture = setup('4');
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.onSubmit();

    expect(component.submitting()).toBe(false);
    expect(component.submitError()).toBe('Could not update character. Please try again.');
  });
});
