import { Component, computed, effect, OnInit, signal, untracked } from '@angular/core';

import { CaseStatus, LegalCase } from '../../../core/models/case.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseModalService } from '../../../core/services/case-modal.service';
import { CaseService } from '../../../core/services/case.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { matchesSearch, SearchField } from '../../../core/utils/searchable';
import { SearchBoxComponent } from '../../../shared/search-box/search-box.component';
import { CaseAddAccionanteModalComponent } from '../case-add-accionante-modal/case-add-accionante-modal.component';

@Component({
  selector: 'app-case-list',
  standalone: true,
  imports: [CaseAddAccionanteModalComponent, SearchBoxComponent],
  templateUrl: './case-list.component.html',
  styleUrl: './case-list.component.css'
})
export class CaseListComponent implements OnInit {
  readonly cases = signal<LegalCase[]>([]);
  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly creating = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showAddAccionanteModal = signal(false);
  readonly searchQuery = signal('');

  private readonly searchFields: SearchField<LegalCase>[] = [
    'code',
    'externalCode'
  ];

  readonly filteredCases = computed(() =>
    this.cases().filter((legalCase) => matchesSearch(legalCase, this.searchQuery(), this.searchFields))
  );

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly caseService: CaseService,
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
    private readonly caseModalService: CaseModalService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent =
        event && event !== this.lastHandledEvent && (event.entity === 'case' || event.entity === 'case-accionantes');

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadCases());
      }
    });
  }

  ngOnInit(): void {
    this.loadCases();
  }

  select(legalCase: LegalCase): void {
    this.selectedCaseService.select(legalCase);
  }

  statusLabel(status: CaseStatus): string {
    switch (status) {
      case 'PROSPECTO':
        return 'Prospecto';
      case 'ASIGNADO':
        return 'Asignado';
      case 'CERRADO':
        return 'Cerrado';
    }
  }

  createCase(): void {
    this.creating.set(true);
    this.errorMessage.set(null);

    this.caseService.createCase().subscribe({
      next: (saved) => {
        this.creating.set(false);
        this.selectedCaseService.select(saved);
        this.eventBus.emit({ entity: 'case', id: saved.id, action: 'created' });
      },
      error: (err) => {
        this.creating.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo crear el caso.');
      }
    });
  }

  openEditModal(legalCase: LegalCase): void {
    this.caseModalService.openForEdit(legalCase);
  }

  openAddAccionanteModal(): void {
    this.showAddAccionanteModal.set(true);
  }

  async deleteCase(legalCase: LegalCase): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm(`¿Eliminar el caso "${legalCase.code}"?`);
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);

    this.caseService.deleteCase(legalCase.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedCaseService.select(null);
        this.eventBus.emit({ entity: 'case', id: legalCase.id, action: 'deleted' });
      },
      error: () => this.deleting.set(false)
    });
  }

  private loadCases(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedCaseService.selectedCase()?.id;

    this.caseService.listCases().subscribe({
      next: (cases) => {
        this.cases.set(cases);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = cases.find((legalCase) => legalCase.id === previouslySelectedId) ?? null;
          this.selectedCaseService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
