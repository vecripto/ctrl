import { Component, computed, effect, OnInit, signal, untracked } from '@angular/core';

import { CaseTypeOption } from '../../../core/models/case.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseTypeModalService } from '../../../core/services/case-type-modal.service';
import { CaseTypeService } from '../../../core/services/case-type.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseTypeService } from '../../../core/services/selected-case-type.service';
import { StageModalService } from '../../../core/services/stage-modal.service';
import { matchesSearch, SearchField } from '../../../core/utils/searchable';
import { SearchBoxComponent } from '../../../shared/search-box/search-box.component';

@Component({
  selector: 'app-case-type-list',
  standalone: true,
  imports: [SearchBoxComponent],
  templateUrl: './case-type-list.component.html',
  styleUrl: './case-type-list.component.css'
})
export class CaseTypeListComponent implements OnInit {
  readonly caseTypes = signal<CaseTypeOption[]>([]);
  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly searchQuery = signal('');

  private readonly searchFields: SearchField<CaseTypeOption>[] = ['code', 'name', (caseType) => this.natureLabel(caseType.nature)];

  readonly filteredCaseTypes = computed(() =>
    this.caseTypes().filter((caseType) => matchesSearch(caseType, this.searchQuery(), this.searchFields))
  );

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly caseTypeService: CaseTypeService,
    readonly selectedCaseTypeService: SelectedCaseTypeService,
    readonly authService: AuthService,
    private readonly caseTypeModalService: CaseTypeModalService,
    private readonly stageModalService: StageModalService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'case-type';

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadCaseTypes());
      }
    });
  }

  ngOnInit(): void {
    this.loadCaseTypes();
  }

  select(caseType: CaseTypeOption): void {
    this.selectedCaseTypeService.select(caseType);
  }

  natureLabel(nature: CaseTypeOption['nature']): string {
    return nature === 'PUBLICA' ? 'Pública' : 'Privada';
  }

  openCreateModal(): void {
    this.caseTypeModalService.openForCreate();
  }

  openEditModal(caseType: CaseTypeOption): void {
    this.caseTypeModalService.openForEdit(caseType);
  }

  openAddStageModal(): void {
    this.stageModalService.openForCreate();
  }

  async deleteCaseType(caseType: CaseTypeOption): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm(`¿Eliminar el tipo de caso "${caseType.name}"?`);
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.caseTypeService.deleteCaseType(caseType.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedCaseTypeService.select(null);
        this.eventBus.emit({ entity: 'case-type', id: caseType.id, action: 'deleted' });
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo eliminar el tipo de caso.');
      }
    });
  }

  private loadCaseTypes(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedCaseTypeService.selectedCaseType()?.id;

    this.caseTypeService.listCaseTypes().subscribe({
      next: (caseTypes) => {
        this.caseTypes.set(caseTypes);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = caseTypes.find((caseType) => caseType.id === previouslySelectedId) ?? null;
          this.selectedCaseTypeService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
