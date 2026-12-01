import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { CharacterCardComponent } from './character-card';
import { Character } from '../../models/character.model';

describe('CharacterCardComponent', () => {
  let fixture: ComponentFixture<CharacterCardComponent>;

  const sampleCharacter: Character = {
    id: 42,
    name: 'Cloud Strife',
    game: 'Final Fantasy VII',
    role: 'Mercenary'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CharacterCardComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterCardComponent);
    fixture.componentRef.setInput('character', sampleCharacter);
    fixture.detectChanges();
  });

  it('should render character name, game, role, id, and initials', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.character-name')?.textContent).toContain('Cloud Strife');
    expect(compiled.querySelector('.character-game')?.textContent).toContain('Final Fantasy VII');
    expect(compiled.querySelector('.role-badge')?.textContent).toContain('Mercenary');
    expect(compiled.querySelector('.id-badge')?.textContent).toContain('#42');
    expect(compiled.querySelector('.avatar')?.textContent?.trim()).toBe('CS');
  });

  it('should emit deleteRequested when Delete button is clicked', () => {
    const deleteSpy = vi.fn();
    fixture.componentInstance.deleteRequested.subscribe(deleteSpy);

    const deleteButton = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    deleteButton.click();

    expect(deleteSpy).toHaveBeenCalledWith(sampleCharacter);
  });

  it('should use a question mark when the character name is blank', () => {
    fixture.componentRef.setInput('character', { ...sampleCharacter, name: '   ' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.avatar')?.textContent?.trim()).toBe('?');
  });
});
