import { Component, effect, signal, untracked } from '@angular/core';

import { AuthService } from '../../../core/services/auth.service';
import { Claimant } from '../../../core/models/claimant.model';
import { EditLogEntry } from '../../../core/models/edit-log.model';
import { CaseService } from '../../../core/services/case.service';
import { ClaimantDetailModalService } from '../../../core/services/claimant-detail-modal.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { ClaimantDetailModalComponent } from '../../claimants/claimant-detail-modal/claimant-detail-modal.component';
import { CaseEditLogModalComponent } from '../case-edit-log-modal/case-edit-log-modal.component';

@Component({
  selector: 'app-case-claimants-tab',
  standalone: true,
  imports: [CaseEditLogModalComponent, ClaimantDetailModalComponent],
  templateUrl: './case-claimants-tab.component.html',
  styleUrl: './case-claimants-tab.component.css'
})
export class CaseClaimantsTabComponent {
  readonly assignedClaimants = signal<Claimant[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly viewingLogs = signal<EditLogEntry[] | null>(null);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
    private readonly caseService: CaseService,
    private readonly claimantDetailModalService: ClaimantDetailModalService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const legalCase = this.selectedCaseService.selectedCase();
      if (legalCase) {
        this.load(legalCase.id);
      } else {
        this.assignedClaimants.set([]);
      }
    });

    effect(() => {
      const event = this.eventBus.lastEvent();
      const legalCase = this.selectedCaseService.selectedCase();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'case-claimants' && legalCase;

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.load(legalCase!.id));
      }
    });
  }

  viewDetail(claimant: Claimant): void {
    this.claimantDetailModalService.open(claimant);
  }

  removeClaimant(claimantId: number): void {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    this.caseService.removeClaimant(legalCase.id, claimantId).subscribe({
      next: () => this.eventBus.emit({ entity: 'case-claimants', id: legalCase.id, action: 'updated' }),
      error: () => this.errorMessage.set('No se pudo quitar el accionante.')
    });
  }

  viewLogs(): void {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    this.caseService.getClaimantLogs(legalCase.id).subscribe((logs) => this.viewingLogs.set(logs));
  }

  closeLogs(): void {
    this.viewingLogs.set(null);
  }

  private load(caseId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.caseService.getClaimants(caseId).subscribe({
      next: (claimants) => {
        this.assignedClaimants.set(claimants);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
