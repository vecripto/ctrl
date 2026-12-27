import { Component, computed, effect, OnInit, signal, untracked } from '@angular/core';

import { Role } from '../../../core/models/role.model';
import { AuthService } from '../../../core/services/auth.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { RoleModalService } from '../../../core/services/role-modal.service';
import { RoleService } from '../../../core/services/role.service';
import { SelectedRoleService } from '../../../core/services/selected-role.service';
import { matchesSearch, SearchField } from '../../../core/utils/searchable';
import { SearchBoxComponent } from '../../../shared/search-box/search-box.component';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [SearchBoxComponent],
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.css'
})
export class RoleListComponent implements OnInit {
  readonly roles = signal<Role[]>([]);
  readonly loading = signal(false);
  readonly searchQuery = signal('');

  private readonly searchFields: SearchField<Role>[] = ['name', 'description'];

  readonly filteredRoles = computed(() =>
    this.roles().filter((role) => matchesSearch(role, this.searchQuery(), this.searchFields))
  );

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly roleService: RoleService,
    readonly selectedRoleService: SelectedRoleService,
    readonly authService: AuthService,
    private readonly roleModalService: RoleModalService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent =
        event && event !== this.lastHandledEvent && (event.entity === 'role' || event.entity === 'role-resource');

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadRoles());
      }
    });
  }

  ngOnInit(): void {
    this.loadRoles();
  }

  select(role: Role): void {
    this.selectedRoleService.select(role);
  }

  openCreateModal(): void {
    this.roleModalService.openForCreate();
  }

  openEditModal(role: Role): void {
    this.roleModalService.openForEdit(role);
  }

  private loadRoles(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedRoleService.selectedRole()?.id;

    this.roleService.listRoles().subscribe({
      next: (roles) => {
        this.roles.set(roles);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = roles.find((role) => role.id === previouslySelectedId) ?? null;
          this.selectedRoleService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
