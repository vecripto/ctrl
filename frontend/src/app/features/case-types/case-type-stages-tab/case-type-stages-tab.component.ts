import { Component, effect, signal, untracked } from '@angular/core';

import { ProceduralStage } from '../../../core/models/procedural-stage.model';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { ProceduralStageService } from '../../../core/services/procedural-stage.service';
import { SelectedCaseTypeService } from '../../../core/services/selected-case-type.service';
import { StageModalService } from '../../../core/services/stage-modal.service';

@Component({
  selector: 'app-case-type-stages-tab',
  standalone: true,
  templateUrl: './case-type-stages-tab.component.html',
  styleUrl: './case-type-stages-tab.component.css'
})
export class CaseTypeStagesTabComponent {
  readonly stages = signal<ProceduralStage[]>([]);
  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    readonly selectedCaseTypeService: SelectedCaseTypeService,
    readonly authService: AuthService,
    private readonly proceduralStageService: ProceduralStageService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly stageModalService: StageModalService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const caseType = this.selectedCaseTypeService.selectedCaseType();
      if (caseType) {
        this.load(caseType.id);
      } else {
        this.stages.set([]);
      }
    });

    effect(() => {
      const event = this.eventBus.lastEvent();
      const caseType = this.selectedCaseTypeService.selectedCaseType();
      const isNewRelevantEvent =
        event && event !== this.lastHandledEvent && event.entity === 'procedural-stage' && caseType;

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.load(caseType!.id));
      }
    });
  }

  editStage(stage: ProceduralStage): void {
    this.stageModalService.openForEdit(stage);
  }

  async deleteStage(stage: ProceduralStage): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm(`¿Eliminar la etapa "${stage.name}"?`);
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.proceduralStageService.deleteStage(stage.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.eventBus.emit({ entity: 'procedural-stage', id: stage.id, action: 'deleted' });
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo eliminar la etapa procesal.');
      }
    });
  }

  private load(caseTypeId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.proceduralStageService.listStages(caseTypeId).subscribe({
      next: (stages) => {
        this.stages.set(stages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
