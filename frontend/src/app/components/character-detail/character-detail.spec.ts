import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CharacterDetailComponent } from './character-detail';
import { CharacterService } from '../../services/character.service';
import { NotificationService } from '../../services/notification.service';

describe('CharacterDetailComponent', () => {
  const mockCharacterService = {
    getCharacterById: vi.fn(),
    deleteCharacter: vi.fn()
  };

  const mockNotificationService = {
    success: vi.fn(),
    error: vi.fn()
  };

  function setup(id: string): ComponentFixture<CharacterDetailComponent> {
    TestBed.configureTestingModule({
      imports: [CharacterDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id })
            }
          }
        },
        { provide: CharacterService, useValue: mockCharacterService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    });

    return TestBed.createComponent(CharacterDetailComponent);
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch and display character details', () => {
    mockCharacterService.getCharacterById.mockReturnValue(
      of({ id: 9, name: 'Arthur Morgan', game: 'Red Dead Redemption 2', role: 'Outlaw' })
    );

    const fixture = setup('9');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Arthur Morgan');
    expect(compiled.querySelector('.game-subtitle')?.textContent).toContain('Red Dead Redemption 2');
    expect(compiled.querySelector('.role-pill')?.textContent).toContain('Outlaw');
  });

  it('should display error panel when character lookup fails', () => {
    mockCharacterService.getCharacterById.mockReturnValue(
      throwError(() => new Error('404'))
    );

    const fixture = setup('99');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error-panel')?.textContent).toContain(
      'Character Unavailable'
    );
  });

  it('should delete character and navigate back to roster', () => {
    mockCharacterService.getCharacterById.mockReturnValue(
      of({ id: 9, name: 'Arthur Morgan', game: 'Red Dead Redemption 2', role: 'Outlaw' })
    );
    mockCharacterService.deleteCharacter.mockReturnValue(of(void 0));

    const fixture = setup('9');
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.openDeleteDialog();
    component.confirmDelete();

    expect(mockCharacterService.deleteCharacter).toHaveBeenCalledWith(9);
    expect(mockNotificationService.success).toHaveBeenCalledWith('Deleted Arthur Morgan.');
    expect(navigateSpy).toHaveBeenCalledWith(['/characters']);
  });
});
