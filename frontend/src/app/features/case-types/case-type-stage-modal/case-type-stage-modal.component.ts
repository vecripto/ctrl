import { Component, computed, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ProceduralStage } from '../../../core/models/procedural-stage.model';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { ProceduralStageService } from '../../../core/services/procedural-stage.service';
import { SelectedCaseTypeService } from '../../../core/services/selected-case-type.service';
import { StageModalService } from '../../../core/services/stage-modal.service';

@Component({
  selector: 'app-case-type-stage-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './case-type-stage-modal.component.html',
  styleUrl: './case-type-stage-modal.component.css'
})
export class CaseTypeStageModalComponent {
  readonly editingStage: ProceduralStage | null;
  readonly isEditMode: boolean;
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    readonly selectedCaseTypeService: SelectedCaseTypeService,
    private readonly stageModalService: StageModalService,
    private readonly proceduralStageService: ProceduralStageService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingStage = this.stageModalService.state()?.stage ?? null;
    this.isEditMode = this.editingStage !== null;

    this.form = this.fb.group({
      name: [this.editingStage?.name ?? '', Validators.required],
      sequenceOrder: [
        this.editingStage ? String(this.editingStage.sequenceOrder) : '',
        [Validators.required, Validators.min(1)]
      ],
      dueBusinessDays: [this.editingStage?.dueBusinessDays != null ? String(this.editingStage.dueBusinessDays) : ''],
      estimatedHours: [
        this.editingStage ? String(this.editingStage.estimatedHours) : '',
        [Validators.required, Validators.min(1)]
      ]
    });
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  fieldError(controlName: string): string | null {
    const control = this.form.get(controlName);
    if (!control || !this.isFieldInvalid(controlName)) {
      return null;
    }

    if (control.errors?.['required']) {
      return 'Este campo es obligatorio.';
    }

    if (control.errors?.['min']) {
      return 'Debe ser mayor a cero.';
    }

    return 'Valor inválido.';
  }

  submit(): void {
    const caseType = this.selectedCaseTypeService.selectedCaseType();
    if (!caseType) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Revisa los campos marcados en rojo.');
      return;
    }

    const raw = this.form.getRawValue();
    const request = {
      name: raw.name!,
      sequenceOrder: Number(raw.sequenceOrder),
      dueBusinessDays: raw.dueBusinessDays ? Number(raw.dueBusinessDays) : null,
      estimatedHours: Number(raw.estimatedHours),
      caseTypeId: caseType.id
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ = this.editingStage
      ? this.proceduralStageService.updateStage(this.editingStage.id, request)
      : this.proceduralStageService.createStage(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.eventBus.emit({ entity: 'procedural-stage', id: saved.id, action: this.editingStage ? 'updated' : 'created' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar la etapa procesal.');
      }
    });
  }

  close(): void {
    this.stageModalService.close();
  }
}
