import { Component, effect, signal } from '@angular/core';

import { CaseStatus, LegalCase } from '../../../core/models/case.model';
import { AccionanteService } from '../../../core/services/accionante.service';
import { SelectedAccionanteService } from '../../../core/services/selected-accionante.service';

@Component({
  selector: 'app-accionante-cases-tab',
  standalone: true,
  templateUrl: './accionante-cases-tab.component.html',
  styleUrl: './accionante-cases-tab.component.css'
})
export class AccionanteCasesTabComponent {
  readonly cases = signal<LegalCase[]>([]);
  readonly loading = signal(false);

  constructor(
    readonly selectedAccionanteService: SelectedAccionanteService,
    private readonly accionanteService: AccionanteService
  ) {
    effect(() => {
      const accionante = this.selectedAccionanteService.selectedAccionante();
      if (accionante) {
        this.load(accionante.id);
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

  private load(accionanteId: number): void {
    this.loading.set(true);

    this.accionanteService.getCases(accionanteId).subscribe({
      next: (cases) => {
        this.cases.set(cases);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
