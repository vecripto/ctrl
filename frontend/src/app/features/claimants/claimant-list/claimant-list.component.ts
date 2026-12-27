import { Component, computed, effect, OnInit, signal, untracked } from '@angular/core';

import { Claimant } from '../../../core/models/claimant.model';
import { AuthService } from '../../../core/services/auth.service';
import { ClaimantModalService } from '../../../core/services/claimant-modal.service';
import { ClaimantService } from '../../../core/services/claimant.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedClaimantService } from '../../../core/services/selected-claimant.service';
import { matchesSearch, SearchField } from '../../../core/utils/searchable';
import { SearchBoxComponent } from '../../../shared/search-box/search-box.component';

@Component({
  selector: 'app-claimant-list',
  standalone: true,
  imports: [SearchBoxComponent],
  templateUrl: './claimant-list.component.html',
  styleUrl: './claimant-list.component.css'
})
export class ClaimantListComponent implements OnInit {
  readonly claimants = signal<Claimant[]>([]);
  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly searchQuery = signal('');

  private readonly searchFields: SearchField<Claimant>[] = [
    'firstName',
    'lastName',
    'documentNumber',
    'city'
  ];

  readonly filteredClaimants = computed(() =>
    this.claimants().filter((claimant) => matchesSearch(claimant, this.searchQuery(), this.searchFields))
  );

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly claimantService: ClaimantService,
    readonly selectedClaimantService: SelectedClaimantService,
    readonly authService: AuthService,
    private readonly claimantModalService: ClaimantModalService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'claimant';

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadClaimants());
      }
    });
  }

  ngOnInit(): void {
    this.loadClaimants();
  }

  select(claimant: Claimant): void {
    this.selectedClaimantService.select(claimant);
  }

  openCreateModal(): void {
    this.claimantModalService.openForCreate();
  }

  openEditModal(claimant: Claimant): void {
    this.claimantModalService.openForEdit(claimant);
  }

  async deleteClaimant(claimant: Claimant): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm(
      `¿Eliminar al accionante "${(claimant.firstName ?? '') + ' ' + (claimant.lastName ?? '')}"?`
    );
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);

    this.claimantService.deleteClaimant(claimant.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedClaimantService.select(null);
        this.eventBus.emit({ entity: 'claimant', id: claimant.id, action: 'deleted' });
      },
      error: () => this.deleting.set(false)
    });
  }

  private loadClaimants(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedClaimantService.selectedClaimant()?.id;

    this.claimantService.listClaimants().subscribe({
      next: (claimants) => {
        this.claimants.set(claimants);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = claimants.find((claimant) => claimant.id === previouslySelectedId) ?? null;
          this.selectedClaimantService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
