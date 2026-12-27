import { Component, effect, signal, untracked } from '@angular/core';

import { AuthService } from '../../../core/services/auth.service';
import { Accionante } from '../../../core/models/accionante.model';
import { EditLogEntry } from '../../../core/models/edit-log.model';
import { CaseService } from '../../../core/services/case.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { CaseEditLogModalComponent } from '../case-edit-log-modal/case-edit-log-modal.component';

@Component({
  selector: 'app-case-accionantes-tab',
  standalone: true,
  imports: [CaseEditLogModalComponent],
  templateUrl: './case-accionantes-tab.component.html',
  styleUrl: './case-accionantes-tab.component.css'
})
export class CaseAccionantesTabComponent {
  readonly assignedAccionantes = signal<Accionante[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly viewingLogs = signal<EditLogEntry[] | null>(null);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
    private readonly caseService: CaseService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const legalCase = this.selectedCaseService.selectedCase();
      if (legalCase) {
        this.load(legalCase.id);
      } else {
        this.assignedAccionantes.set([]);
      }
    });

    effect(() => {
      const event = this.eventBus.lastEvent();
      const legalCase = this.selectedCaseService.selectedCase();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'case-accionantes' && legalCase;

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.load(legalCase!.id));
      }
    });
  }

  removeAccionante(accionanteId: number): void {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    this.caseService.removeAccionante(legalCase.id, accionanteId).subscribe({
      next: () => this.eventBus.emit({ entity: 'case-accionantes', id: legalCase.id, action: 'updated' }),
      error: () => this.errorMessage.set('No se pudo quitar el accionante.')
    });
  }

  viewLogs(): void {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    this.caseService.getAccionanteLogs(legalCase.id).subscribe((logs) => this.viewingLogs.set(logs));
  }

  closeLogs(): void {
    this.viewingLogs.set(null);
  }

  private load(caseId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.caseService.getAccionantes(caseId).subscribe({
      next: (accionantes) => {
        this.assignedAccionantes.set(accionantes);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
