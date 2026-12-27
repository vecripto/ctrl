import { Component, effect, signal, untracked } from '@angular/core';

import { CaseProceduralStage } from '../../../core/models/case.model';
import { CaseService } from '../../../core/services/case.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';

@Component({
  selector: 'app-case-procedural-stages-tab',
  standalone: true,
  templateUrl: './case-procedural-stages-tab.component.html',
  styleUrl: './case-procedural-stages-tab.component.css'
})
export class CaseProceduralStagesTabComponent {
  readonly stages = signal<CaseProceduralStage[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    readonly selectedCaseService: SelectedCaseService,
    private readonly caseService: CaseService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const legalCase = this.selectedCaseService.selectedCase();
      if (legalCase) {
        this.load(legalCase.id);
      } else {
        this.stages.set([]);
      }
    });

    effect(() => {
      const event = this.eventBus.lastEvent();
      const legalCase = this.selectedCaseService.selectedCase();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'case' && legalCase;

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.load(legalCase!.id));
      }
    });
  }

  private load(caseId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.caseService.getProceduralStages(caseId).subscribe({
      next: (stages) => {
        this.stages.set(stages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
