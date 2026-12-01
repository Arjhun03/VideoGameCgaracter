import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { CharacterService } from './services/character.service';
import { Character } from './models/character.model';

describe('App', () => {
  const charactersSignal = signal<Character[]>([
    { id: 1, name: 'Geralt', game: 'The Witcher 3', role: 'Witcher' }
  ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: CharacterService,
          useValue: {
            characters: charactersSignal
          }
        }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render navbar with roster count and router outlet', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-title')?.textContent).toContain('Character Codex');
    expect(compiled.querySelector('[data-testid="roster-count"]')?.textContent?.trim()).toBe('1');
    expect(compiled.querySelector('router-outlet')).not.toBeNull();
  });
});
