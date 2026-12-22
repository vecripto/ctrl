import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  message: string;
  resolve: (confirmed: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly request = signal<ConfirmRequest | null>(null);

  confirm(message: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.request.set({ message, resolve });
    });
  }

  respond(confirmed: boolean): void {
    const current = this.request();
    if (!current) {
      return;
    }

    this.request.set(null);
    current.resolve(confirmed);
  }
}
