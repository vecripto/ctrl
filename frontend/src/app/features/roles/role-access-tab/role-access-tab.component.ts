import { Component, computed, effect, signal } from '@angular/core';

import { Resource } from '../../../core/models/role.model';
import { AuthService } from '../../../core/services/auth.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { ResourceService } from '../../../core/services/resource.service';
import { RoleService } from '../../../core/services/role.service';
import { SelectedRoleService } from '../../../core/services/selected-role.service';

interface ResourceGroup {
  container: string;
  resources: Resource[];
}

function groupByContainer(resources: Resource[]): ResourceGroup[] {
  const resourcesByContainer = new Map<string, Resource[]>();

  for (const resource of resources) {
    const group = resourcesByContainer.get(resource.container) ?? [];
    group.push(resource);
    resourcesByContainer.set(resource.container, group);
  }

  return Array.from(resourcesByContainer.entries())
    .map(([container, groupResources]) => ({ container, resources: groupResources }))
    .sort((a, b) => a.container.localeCompare(b.container));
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
  readonly errorMessage = signal<string | null>(null);

  readonly availableResources = computed(() => {
    const assignedIds = new Set(this.assignedResources().map((resource) => resource.id));
    return this.allResources().filter((resource) => !assignedIds.has(resource.id));
  });

  readonly groupedAssignedResources = computed(() => groupByContainer(this.assignedResources()));
  readonly groupedAvailableResources = computed(() => groupByContainer(this.availableResources()));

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

  addResource(resourceId: string): void {
    const role = this.selectedRoleService.selectedRole();
    if (!role || !resourceId) {
      return;
    }

    this.roleService.assignResource(role.id, Number(resourceId)).subscribe({
      next: () => {
        this.load(role.id);
        this.eventBus.emit({ entity: 'role-resource', id: role.id, action: 'updated' });
      },
      error: () => this.errorMessage.set('No se pudo asignar el acceso.')
    });
  }

  removeResource(resourceId: number): void {
    const role = this.selectedRoleService.selectedRole();
    if (!role) {
      return;
    }

    this.roleService.removeResource(role.id, resourceId).subscribe({
      next: () => {
        this.load(role.id);
        this.eventBus.emit({ entity: 'role-resource', id: role.id, action: 'updated' });
      },
      error: () => this.errorMessage.set('No se pudo quitar el acceso.')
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
