import { DatePipe } from '@angular/common';
import { Component, effect, signal, untracked } from '@angular/core';

import { CaseRelevantFact } from '../../../core/models/case-relevant-fact.model';
import { DeletedRecordView } from '../../../core/models/deleted-record.model';
import { EditLogEntry } from '../../../core/models/edit-log.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseRelevantFactModalService } from '../../../core/services/case-relevant-fact-modal.service';
import { CaseRelevantFactService } from '../../../core/services/case-relevant-fact.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { CaseDeletedModalComponent } from '../case-deleted-modal/case-deleted-modal.component';
import { CaseEditLogModalComponent } from '../case-edit-log-modal/case-edit-log-modal.component';

@Component({
  selector: 'app-case-relevant-fact-tab',
  standalone: true,
  imports: [DatePipe, CaseEditLogModalComponent, CaseDeletedModalComponent],
  templateUrl: './case-relevant-fact-tab.component.html',
  styleUrl: './case-relevant-fact-tab.component.css'
})
export class CaseRelevantFactTabComponent {
  readonly entries = signal<CaseRelevantFact[]>([]);
  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly viewingLogs = signal<EditLogEntry[] | null>(null);
  readonly viewingDeleted = signal<DeletedRecordView[] | null>(null);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
    private readonly caseRelevantFactService: CaseRelevantFactService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly caseRelevantFactModalService: CaseRelevantFactModalService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const legalCase = this.selectedCaseService.selectedCase();
      if (legalCase) {
        this.load(legalCase.id);
      } else {
        this.entries.set([]);
      }
    });

    effect(() => {
      const event = this.eventBus.lastEvent();
      const legalCase = this.selectedCaseService.selectedCase();
      const isNewRelevantEvent =
        event && event !== this.lastHandledEvent && event.entity === 'case-relevant-fact' && legalCase;

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.load(legalCase!.id));
      }
    });
  }

  openCreateModal(): void {
    this.caseRelevantFactModalService.openForCreate();
  }

  editEntry(entry: CaseRelevantFact): void {
    this.caseRelevantFactModalService.openForEdit(entry);
  }

  viewLogs(entry: { id: number }): void {
    this.caseRelevantFactService.listLogs(entry.id).subscribe((logs) => this.viewingLogs.set(logs));
  }

  closeLogs(): void {
    this.viewingLogs.set(null);
  }

  openDeletedModal(): void {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    this.caseRelevantFactService.listDeleted(legalCase.id).subscribe((entries) => this.viewingDeleted.set(entries));
  }

  closeDeletedModal(): void {
    this.viewingDeleted.set(null);
  }

  async deleteEntry(entry: CaseRelevantFact): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm('¿Eliminar este hecho relevante?');
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.caseRelevantFactService.delete(entry.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.eventBus.emit({ entity: 'case-relevant-fact', id: entry.id, action: 'deleted' });
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo eliminar el hecho relevante.');
      }
    });
  }

  private load(legalCaseId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.caseRelevantFactService.listByCase(legalCaseId).subscribe({
      next: (entries) => {
        this.entries.set(entries);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
