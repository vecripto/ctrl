import { Injectable, signal } from '@angular/core';

import { Role } from '../models/role.model';

export interface RoleModalState {
  role: Role | null;
}

@Injectable({ providedIn: 'root' })
export class RoleModalService {
  readonly state = signal<RoleModalState | null>(null);

  openForCreate(): void {
    this.state.set({ role: null });
  }

  openForEdit(role: Role): void {
    this.state.set({ role });
  }

  close(): void {
    this.state.set(null);
  }
}
