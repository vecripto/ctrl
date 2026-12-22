import { Component, effect, OnInit, signal, untracked } from '@angular/core';

import { LegalCase } from '../../../core/models/case.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseService } from '../../../core/services/case.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { CaseAddAccionanteModalComponent } from '../case-add-accionante-modal/case-add-accionante-modal.component';

@Component({
  selector: 'app-case-list',
  standalone: true,
  imports: [CaseAddAccionanteModalComponent],
  templateUrl: './case-list.component.html',
  styleUrl: './case-list.component.css'
})
export class CaseListComponent implements OnInit {
  readonly cases = signal<LegalCase[]>([]);
  readonly loading = signal(false);
  readonly showAddAccionanteModal = signal(false);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly caseService: CaseService,
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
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

  newCase(): void {
    this.selectedCaseService.select(null);
  }

  openAddAccionanteModal(): void {
    this.showAddAccionanteModal.set(true);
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
