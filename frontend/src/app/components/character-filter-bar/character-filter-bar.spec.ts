import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CharacterFilterBarComponent } from './character-filter-bar';

describe('CharacterFilterBarComponent', () => {
  let fixture: ComponentFixture<CharacterFilterBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CharacterFilterBarComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterFilterBarComponent);
    fixture.componentRef.setInput('games', ['Elden Ring', 'Hades']);
    fixture.componentRef.setInput('roles', ['Boss', 'Protagonist']);
    fixture.componentRef.setInput('totalCount', 4);
    fixture.componentRef.setInput('filteredCount', 2);
    fixture.detectChanges();
  });

  it('should render game and role options and summary count', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.filter-summary')?.textContent).toContain('Showing 2 of 4 characters');
    expect(compiled.querySelectorAll('#game-filter option').length).toBe(3);
    expect(compiled.querySelectorAll('#role-filter option').length).toBe(3);
  });

  it('should emit updated filter state when search input changes', () => {
    const emitSpy = vi.fn();
    fixture.componentInstance.filterChange.subscribe(emitSpy);

    const searchInput = fixture.nativeElement.querySelector('#character-search') as HTMLInputElement;
    searchInput.value = 'Zagreus';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(emitSpy).toHaveBeenCalledWith({
      searchTerm: 'Zagreus',
      selectedGame: '',
      selectedRole: ''
    });
  });

  it('should emit empty filter state when reset button is clicked', () => {
    const emitSpy = vi.fn();
    fixture.componentInstance.filterChange.subscribe(emitSpy);
    fixture.componentRef.setInput('filter', {
      searchTerm: 'Malenia',
      selectedGame: 'Elden Ring',
      selectedRole: 'Boss'
    });
    fixture.detectChanges();

    const resetBtn = fixture.nativeElement.querySelector('.reset-btn') as HTMLButtonElement;
    resetBtn.click();

    expect(emitSpy).toHaveBeenCalledWith({
      searchTerm: '',
      selectedGame: '',
      selectedRole: ''
    });
  });

  it('should emit game and role changes while preserving the other filters', () => {
    const emitSpy = vi.fn();
    fixture.componentInstance.filterChange.subscribe(emitSpy);
    fixture.componentRef.setInput('filter', {
      searchTerm: 'hero',
      selectedGame: '',
      selectedRole: ''
    });

    fixture.componentInstance.onGameChange('Hades');
    fixture.componentInstance.onRoleChange('Protagonist');

    expect(emitSpy).toHaveBeenNthCalledWith(1, {
      searchTerm: 'hero', selectedGame: 'Hades', selectedRole: ''
    });
    expect(emitSpy).toHaveBeenNthCalledWith(2, {
      searchTerm: 'hero', selectedGame: '', selectedRole: 'Protagonist'
    });
  });

  it('should show reset only when a filter is active and treat whitespace search as inactive', () => {
    fixture.componentRef.setInput('filter', {
      searchTerm: '   ', selectedGame: '', selectedRole: ''
    });
    fixture.detectChanges();
    expect(fixture.componentInstance.hasActiveFilters()).toBe(false);
    expect(fixture.nativeElement.querySelector('.reset-btn')).toBeNull();

    fixture.componentRef.setInput('filter', {
      searchTerm: '', selectedGame: '', selectedRole: 'Boss'
    });
    fixture.detectChanges();
    expect(fixture.componentInstance.hasActiveFilters()).toBe(true);
    expect(fixture.nativeElement.querySelector('.reset-btn')).not.toBeNull();
  });
});
