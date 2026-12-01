import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should add and auto-dismiss a toast message', () => {
    const id = service.success('Character saved');
    expect(service.toasts()).toEqual([{ id, text: 'Character saved', variant: 'success' }]);

    vi.advanceTimersByTime(3500);
    expect(service.toasts()).toEqual([]);
  });

  it('should manually dismiss a toast message', () => {
    const id = service.error('Request failed');
    expect(service.toasts().length).toBe(1);

    service.dismiss(id);
    expect(service.toasts()).toEqual([]);
  });
});
