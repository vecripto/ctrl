import { Component, computed, effect, OnInit, signal, untracked } from '@angular/core';

import { AuthService } from '../../../core/services/auth.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedUserService } from '../../../core/services/selected-user.service';
import { UserModalService } from '../../../core/services/user-modal.service';
import { UserService } from '../../../core/services/user.service';
import { UserSummary } from '../../../core/models/user.model';
import { matchesSearch, SearchField } from '../../../core/utils/searchable';
import { SearchBoxComponent } from '../../../shared/search-box/search-box.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [SearchBoxComponent],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css'
})
export class UserListComponent implements OnInit {
  readonly users = signal<UserSummary[]>([]);
  readonly loading = signal(false);
  readonly searchQuery = signal('');

  private readonly searchFields: SearchField<UserSummary>[] = ['username', 'firstName', 'lastName'];

  readonly filteredUsers = computed(() =>
    this.users().filter((user) => matchesSearch(user, this.searchQuery(), this.searchFields))
  );

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly userService: UserService,
    readonly selectedUserService: SelectedUserService,
    readonly authService: AuthService,
    private readonly userModalService: UserModalService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent =
        event && event !== this.lastHandledEvent && (event.entity === 'user-roles' || event.entity === 'user');

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadUsers());
      }
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  select(user: UserSummary): void {
    this.selectedUserService.select(user);
  }

  openCreateModal(): void {
    this.userModalService.openForCreate();
  }

  openEditModal(user: UserSummary): void {
    this.userModalService.openForEdit(user);
  }

  private loadUsers(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedUserService.selectedUser()?.id;

    this.userService.listUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = users.find((user) => user.id === previouslySelectedId) ?? null;
          this.selectedUserService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
