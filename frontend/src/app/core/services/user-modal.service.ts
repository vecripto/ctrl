import { Injectable, signal } from '@angular/core';

import { UserSummary } from '../models/user.model';

export interface UserModalState {
  user: UserSummary | null;
}

@Injectable({ providedIn: 'root' })
export class UserModalService {
  readonly state = signal<UserModalState | null>(null);

  openForCreate(): void {
    this.state.set({ user: null });
  }

  openForEdit(user: UserSummary): void {
    this.state.set({ user });
  }

  close(): void {
    this.state.set(null);
  }
}
