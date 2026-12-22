import { Component, effect, OnInit, signal, untracked } from '@angular/core';

import { CaseTypeOption } from '../../../core/models/case.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseTypeService } from '../../../core/services/case-type.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseTypeService } from '../../../core/services/selected-case-type.service';
import { StageModalService } from '../../../core/services/stage-modal.service';

@Component({
  selector: 'app-case-type-list',
  standalone: true,
  templateUrl: './case-type-list.component.html',
  styleUrl: './case-type-list.component.css'
})
export class CaseTypeListComponent implements OnInit {
  readonly caseTypes = signal<CaseTypeOption[]>([]);
  readonly loading = signal(false);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly caseTypeService: CaseTypeService,
    readonly selectedCaseTypeService: SelectedCaseTypeService,
    readonly authService: AuthService,
    private readonly stageModalService: StageModalService,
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

  newCaseType(): void {
    this.selectedCaseTypeService.select(null);
  }

  openAddStageModal(): void {
    this.stageModalService.openForCreate();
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
