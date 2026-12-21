import { Injectable, signal } from '@angular/core';

import { UserSummary } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class SelectedUserService {
  readonly selectedUser = signal<UserSummary | null>(null);

  select(user: UserSummary | null): void {
    this.selectedUser.set(user);
  }
}
