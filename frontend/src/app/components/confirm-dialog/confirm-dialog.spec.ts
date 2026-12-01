import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ConfirmDialogComponent } from './confirm-dialog';

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
  });

  it('should not render dialog when open is false', () => {
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('should emit confirmed and cancelled when buttons are clicked', () => {
    const confirmSpy = vi.fn();
    const cancelSpy = vi.fn();
    fixture.componentInstance.confirmed.subscribe(confirmSpy);
    fixture.componentInstance.cancelled.subscribe(cancelSpy);

    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', 'Delete Geralt');
    fixture.componentRef.setInput('message', 'Remove Geralt permanently?');
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    buttons[0].click();
    buttons[1].click();

    expect(cancelSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
  });

  it('should render supplied content and disable actions while busy', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', 'Remove character');
    fixture.componentRef.setInput('message', 'This cannot be undone.');
    fixture.componentRef.setInput('confirmLabel', 'Remove');
    fixture.componentRef.setInput('cancelLabel', 'Keep');
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Remove character');
    expect(fixture.nativeElement.textContent).toContain('This cannot be undone.');
    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(true);
  });

  it('should cancel on Escape only when open and not busy', () => {
    const cancelSpy = vi.fn();
    fixture.componentInstance.cancelled.subscribe(cancelSpy);

    fixture.componentInstance.onEscape();
    expect(cancelSpy).not.toHaveBeenCalled();

    fixture.componentRef.setInput('open', true);
    fixture.componentInstance.onEscape();
    expect(cancelSpy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('busy', true);
    fixture.componentInstance.onEscape();
    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });
});
