import { Component, effect, signal } from '@angular/core';

import { CaseStatus, LegalCase } from '../../../core/models/case.model';
import { ClaimantService } from '../../../core/services/claimant.service';
import { SelectedClaimantService } from '../../../core/services/selected-claimant.service';

@Component({
  selector: 'app-claimant-cases-tab',
  standalone: true,
  templateUrl: './claimant-cases-tab.component.html',
  styleUrl: './claimant-cases-tab.component.css'
})
export class ClaimantCasesTabComponent {
  readonly cases = signal<LegalCase[]>([]);
  readonly loading = signal(false);

  constructor(
    readonly selectedClaimantService: SelectedClaimantService,
    private readonly claimantService: ClaimantService
  ) {
    effect(() => {
      const claimant = this.selectedClaimantService.selectedClaimant();
      if (claimant) {
        this.load(claimant.id);
      } else {
        this.cases.set([]);
      }
    });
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

  private load(claimantId: number): void {
    this.loading.set(true);

    this.claimantService.getCases(claimantId).subscribe({
      next: (cases) => {
        this.cases.set(cases);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
