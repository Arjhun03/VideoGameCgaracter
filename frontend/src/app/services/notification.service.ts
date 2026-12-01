import { Injectable, signal } from '@angular/core';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  text: string;
  variant: ToastVariant;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private nextId = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  show(text: string, variant: ToastVariant = 'info', durationMs = 3500): number {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, text, variant }]);

    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }

    return id;
  }

  success(text: string): number {
    return this.show(text, 'success');
  }

  error(text: string): number {
    return this.show(text, 'error', 5000);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((toast) => toast.id !== id));
  }
}
