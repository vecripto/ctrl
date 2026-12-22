import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Accionante } from '../../../core/models/accionante.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseService } from '../../../core/services/case.service';
import { AccionanteService } from '../../../core/services/accionante.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';

@Component({
  selector: 'app-case-add-accionante-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './case-add-accionante-modal.component.html',
  styleUrl: './case-add-accionante-modal.component.css'
})
export class CaseAddAccionanteModalComponent {
  @Output() readonly closed = new EventEmitter<void>();

  nameFilter = '';
  documentFilter = '';

  readonly allAccionantes = signal<Accionante[]>([]);
  readonly assignedAccionanteIds = signal<Set<number>>(new Set());
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor(
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
    private readonly caseService: CaseService,
    private readonly accionanteService: AccionanteService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    this.loading.set(true);
    this.accionanteService.listAccionantes().subscribe({
      next: (accionantes) => {
        this.allAccionantes.set(accionantes);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.caseService
      .getAccionantes(legalCase.id)
      .subscribe((accionantes) => this.assignedAccionanteIds.set(new Set(accionantes.map((accionante) => accionante.id))));
  }

  get results(): Accionante[] {
    const name = this.nameFilter.trim().toLowerCase();
    const document = this.documentFilter.trim().toLowerCase();
    const assignedIds = this.assignedAccionanteIds();

    return this.allAccionantes().filter((accionante) => {
      if (assignedIds.has(accionante.id)) {
        return false;
      }
      if (name && !accionante.name.toLowerCase().includes(name)) {
        return false;
      }
      if (document && !accionante.documentNumber.toLowerCase().includes(document)) {
        return false;
      }
      return true;
    });
  }

  async associateAccionante(accionante: Accionante): Promise<void> {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    const confirmed = await this.confirmDialogService.confirm(
      `¿Asociar al accionante "${accionante.name}" con el caso "${legalCase.code}"?`
    );
    if (!confirmed) {
      return;
    }

    this.errorMessage.set(null);

    this.caseService.assignAccionante(legalCase.id, accionante.id).subscribe({
      next: () => {
        this.eventBus.emit({ entity: 'case-accionantes', id: legalCase.id, action: 'updated' });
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
