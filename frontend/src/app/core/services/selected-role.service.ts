import { Injectable, signal } from '@angular/core';

import { Role } from '../models/role.model';

@Injectable({ providedIn: 'root' })
export class SelectedRoleService {
  readonly selectedRole = signal<Role | null>(null);

  select(role: Role | null): void {
    this.selectedRole.set(role);
  }
}
