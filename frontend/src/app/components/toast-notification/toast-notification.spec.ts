import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastNotificationComponent } from './toast-notification';
import { NotificationService } from '../../services/notification.service';

describe('ToastNotificationComponent', () => {
  let fixture: ComponentFixture<ToastNotificationComponent>;
  let notificationService: NotificationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastNotificationComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ToastNotificationComponent);
    notificationService = TestBed.inject(NotificationService);
  });

  it('should render active toast notifications', () => {
    notificationService.show('Character added', 'success', 0);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.toast-text')?.textContent).toContain('Character added');
  });

  it('should dismiss a toast when close button is clicked', () => {
    notificationService.show('Dismiss me', 'info', 0);
    fixture.detectChanges();

    const closeBtn = fixture.nativeElement.querySelector('.toast-close') as HTMLButtonElement;
    closeBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.toast').length).toBe(0);
  });
});
