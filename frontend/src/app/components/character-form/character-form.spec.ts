import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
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
});
