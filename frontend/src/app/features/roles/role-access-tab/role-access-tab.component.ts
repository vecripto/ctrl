import { Component, computed, effect, signal } from '@angular/core';

import { Resource } from '../../../core/models/role.model';
import { AuthService } from '../../../core/services/auth.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { ResourceService } from '../../../core/services/resource.service';
import { RoleService } from '../../../core/services/role.service';
import { SelectedRoleService } from '../../../core/services/selected-role.service';

interface MenuGroup {
  menu: Resource;
  buttons: Resource[];
}

/** Mismo orden en el que aparecen las opciones en el menú lateral (shell.component.html). */
const MENU_ORDER = ['menu.users', 'menu.roles', 'menu.claimants', 'menu.cases', 'menu.case-types'];

function menuOrderIndex(key: string): number {
  const index = MENU_ORDER.indexOf(key);
  return index === -1 ? MENU_ORDER.length : index;
}

@Component({
  selector: 'app-role-access-tab',
  standalone: true,
  templateUrl: './role-access-tab.component.html',
  styleUrl: './role-access-tab.component.css'
})
export class RoleAccessTabComponent {
  readonly assignedResources = signal<Resource[]>([]);
  readonly allResources = signal<Resource[]>([]);
  readonly loading = signal(false);
  readonly savingResourceIds = signal<Set<number>>(new Set());
  readonly errorMessage = signal<string | null>(null);

  private readonly assignedIds = computed(() => new Set(this.assignedResources().map((resource) => resource.id)));

  readonly menuGroups = computed<MenuGroup[]>(() => {
    const resources = this.allResources();
    const menus = resources
      .filter((resource) => resource.type === 'MENU')
      .sort((a, b) => menuOrderIndex(a.key) - menuOrderIndex(b.key));

    return menus.map((menu) => {
      const screenKey = menu.key.replace(/^menu\./, '');
      const buttons = resources
        .filter((resource) => resource.type === 'BUTTON' && resource.container === screenKey)
        .sort((a, b) => a.label.localeCompare(b.label));
      return { menu, buttons };
    });
  });

  constructor(
    readonly selectedRoleService: SelectedRoleService,
    readonly authService: AuthService,
    private readonly roleService: RoleService,
    private readonly resourceService: ResourceService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const role = this.selectedRoleService.selectedRole();
      if (role) {
        this.load(role.id);
      } else {
        this.assignedResources.set([]);
      }
    });

    this.resourceService.listResources().subscribe((resources) => this.allResources.set(resources));
  }

  isAssigned(resourceId: number): boolean {
    return this.assignedIds().has(resourceId);
  }

  isSaving(resourceId: number): boolean {
    return this.savingResourceIds().has(resourceId);
  }

  canToggle(resourceId: number): boolean {
    return this.isAssigned(resourceId) ? this.authService.hasAccess('roles.access.remove') : this.authService.hasAccess('roles.access.add');
  }

  toggleResource(resource: Resource, enabled: boolean): void {
    const role = this.selectedRoleService.selectedRole();
    if (!role) {
      return;
    }

    this.errorMessage.set(null);
    this.savingResourceIds.update((ids) => new Set(ids).add(resource.id));

    const request$ = enabled
      ? this.roleService.assignResource(role.id, resource.id)
      : this.roleService.removeResource(role.id, resource.id);

    request$.subscribe({
      next: () => {
        this.stopSaving(resource.id);
        this.load(role.id);
        this.eventBus.emit({ entity: 'role-resource', id: role.id, action: 'updated' });
      },
      error: () => {
        this.stopSaving(resource.id);
        this.errorMessage.set(enabled ? 'No se pudo asignar el acceso.' : 'No se pudo quitar el acceso.');
      }
    });
  }

  private stopSaving(resourceId: number): void {
    this.savingResourceIds.update((ids) => {
      const next = new Set(ids);
      next.delete(resourceId);
      return next;
    });
  }

  private load(roleId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.roleService.getResources(roleId).subscribe({
      next: (resources) => {
        this.assignedResources.set(resources);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
