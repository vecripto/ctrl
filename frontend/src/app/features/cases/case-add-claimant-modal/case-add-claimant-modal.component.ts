import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Claimant } from '../../../core/models/claimant.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseService } from '../../../core/services/case.service';
import { ClaimantService } from '../../../core/services/claimant.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';

@Component({
  selector: 'app-case-add-claimant-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './case-add-claimant-modal.component.html',
  styleUrl: './case-add-claimant-modal.component.css'
})
export class CaseAddClaimantModalComponent {
  @Output() readonly closed = new EventEmitter<void>();

  nameFilter = '';
  documentFilter = '';

  readonly allClaimants = signal<Claimant[]>([]);
  readonly assignedClaimantIds = signal<Set<number>>(new Set());
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor(
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
    private readonly caseService: CaseService,
    private readonly claimantService: ClaimantService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    this.loading.set(true);
    this.claimantService.listClaimants().subscribe({
      next: (claimants) => {
        this.allClaimants.set(claimants);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.caseService
      .getClaimants(legalCase.id)
      .subscribe((claimants) => this.assignedClaimantIds.set(new Set(claimants.map((claimant) => claimant.id))));
  }

  get results(): Claimant[] {
    const name = this.nameFilter.trim().toLowerCase();
    const document = this.documentFilter.trim().toLowerCase();
    const assignedIds = this.assignedClaimantIds();

    return this.allClaimants().filter((claimant) => {
      if (assignedIds.has(claimant.id)) {
        return false;
      }
      const fullName = `${claimant.firstName ?? ''} ${claimant.lastName ?? ''}`.toLowerCase();
      if (name && !fullName.includes(name)) {
        return false;
      }
      if (document && !(claimant.documentNumber ?? '').toLowerCase().includes(document)) {
        return false;
      }
      return true;
    });
  }

  async associateClaimant(claimant: Claimant): Promise<void> {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    const confirmed = await this.confirmDialogService.confirm(
      `¿Asociar al accionante "${(claimant.firstName ?? '') + ' ' + (claimant.lastName ?? '')}" con el caso "${legalCase.code}"?`
    );
    if (!confirmed) {
      return;
    }

    this.errorMessage.set(null);

    this.caseService.assignClaimant(legalCase.id, claimant.id).subscribe({
      next: () => {
        this.eventBus.emit({ entity: 'case-claimants', id: legalCase.id, action: 'updated' });
        this.close();
      },
      error: (err) => {
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo asociar el accionante.');
      }
    });
  }

  close(): void {
    this.closed.emit();
  }
}
