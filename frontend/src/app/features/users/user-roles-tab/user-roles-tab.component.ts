import { Component, computed, effect, signal } from '@angular/core';

import { AuthService } from '../../../core/services/auth.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { Role } from '../../../core/models/role.model';
import { RoleService } from '../../../core/services/role.service';
import { SelectedUserService } from '../../../core/services/selected-user.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-user-roles-tab',
  standalone: true,
  templateUrl: './user-roles-tab.component.html',
  styleUrl: './user-roles-tab.component.css'
})
export class UserRolesTabComponent {
  readonly assignedRoles = signal<Role[]>([]);
  readonly allRoles = signal<Role[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly availableRoles = computed(() => {
    const assignedIds = new Set(this.assignedRoles().map((role) => role.id));
    return this.allRoles().filter((role) => !assignedIds.has(role.id));
  });

  constructor(
    readonly selectedUserService: SelectedUserService,
    readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly roleService: RoleService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const user = this.selectedUserService.selectedUser();
      if (user) {
        this.load(user.id);
      } else {
        this.assignedRoles.set([]);
      }
    });

    this.roleService.listRoles().subscribe((roles) => this.allRoles.set(roles));
  }

  addRole(roleId: string): void {
    const user = this.selectedUserService.selectedUser();
    if (!user || !roleId) {
      return;
    }

    this.userService.assignRole(user.id, Number(roleId)).subscribe({
      next: () => {
        this.load(user.id);
        this.eventBus.emit({ entity: 'user-roles', id: user.id, action: 'updated' });
      },
      error: () => this.errorMessage.set('No se pudo asignar el rol.')
    });
  }

  removeRole(roleId: number): void {
    const user = this.selectedUserService.selectedUser();
    if (!user) {
      return;
    }

    this.userService.removeRole(user.id, roleId).subscribe({
      next: () => {
        this.load(user.id);
        this.eventBus.emit({ entity: 'user-roles', id: user.id, action: 'updated' });
      },
      error: () => this.errorMessage.set('No se pudo quitar el rol.')
    });
  }

  private load(userId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.userService.getRoles(userId).subscribe({
      next: (roles) => {
        this.assignedRoles.set(roles);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
