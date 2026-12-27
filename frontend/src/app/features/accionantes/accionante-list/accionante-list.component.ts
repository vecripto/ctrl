import { Component, computed, effect, OnInit, signal, untracked } from '@angular/core';

import { Accionante } from '../../../core/models/accionante.model';
import { AccionanteModalService } from '../../../core/services/accionante-modal.service';
import { AccionanteService } from '../../../core/services/accionante.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedAccionanteService } from '../../../core/services/selected-accionante.service';
import { matchesSearch, SearchField } from '../../../core/utils/searchable';
import { SearchBoxComponent } from '../../../shared/search-box/search-box.component';

@Component({
  selector: 'app-accionante-list',
  standalone: true,
  imports: [SearchBoxComponent],
  templateUrl: './accionante-list.component.html',
  styleUrl: './accionante-list.component.css'
})
export class AccionanteListComponent implements OnInit {
  readonly accionantes = signal<Accionante[]>([]);
  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly searchQuery = signal('');

  private readonly searchFields: SearchField<Accionante>[] = [
    'name',
    'documentNumber'
  ];

  readonly filteredAccionantes = computed(() =>
    this.accionantes().filter((accionante) => matchesSearch(accionante, this.searchQuery(), this.searchFields))
  );

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly accionanteService: AccionanteService,
    readonly selectedAccionanteService: SelectedAccionanteService,
    readonly authService: AuthService,
    private readonly accionanteModalService: AccionanteModalService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'accionante';

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadAccionantes());
      }
    });
  }

  ngOnInit(): void {
    this.loadAccionantes();
  }

  select(accionante: Accionante): void {
    this.selectedAccionanteService.select(accionante);
  }

  openCreateModal(): void {
    this.accionanteModalService.openForCreate();
  }

  openEditModal(accionante: Accionante): void {
    this.accionanteModalService.openForEdit(accionante);
  }

  async deleteAccionante(accionante: Accionante): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm(`¿Eliminar al accionante "${accionante.name}"?`);
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);

    this.accionanteService.deleteAccionante(accionante.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedAccionanteService.select(null);
        this.eventBus.emit({ entity: 'accionante', id: accionante.id, action: 'deleted' });
      },
      error: () => this.deleting.set(false)
    });
  }

  private loadAccionantes(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedAccionanteService.selectedAccionante()?.id;

    this.accionanteService.listAccionantes().subscribe({
      next: (accionantes) => {
        this.accionantes.set(accionantes);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = accionantes.find((accionante) => accionante.id === previouslySelectedId) ?? null;
          this.selectedAccionanteService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
