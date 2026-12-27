import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CaseTypeOption } from '../../../core/models/case.model';
import { CaseTypeModalService } from '../../../core/services/case-type-modal.service';
import { CaseTypeService } from '../../../core/services/case-type.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseTypeService } from '../../../core/services/selected-case-type.service';

@Component({
  selector: 'app-case-type-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './case-type-modal.component.html',
  styleUrl: './case-type-modal.component.css'
})
export class CaseTypeModalComponent {
  readonly editingCaseType: CaseTypeOption | null;
  readonly isEditMode: boolean;
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly caseTypeModalService: CaseTypeModalService,
    private readonly caseTypeService: CaseTypeService,
    private readonly selectedCaseTypeService: SelectedCaseTypeService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingCaseType = this.caseTypeModalService.state()?.caseType ?? null;
    this.isEditMode = this.editingCaseType !== null;

    this.form = this.fb.group({
      code: [this.editingCaseType?.code ?? '', Validators.required],
      name: [this.editingCaseType?.name ?? '', Validators.required],
      nature: [this.editingCaseType?.nature ?? 'PRIVADA', Validators.required]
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

    return 'Valor inválido.';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Revisa los campos marcados en rojo.');
      return;
    }

    const raw = this.form.getRawValue();
    const request = {
      code: raw.code!,
      name: raw.name!,
      nature: raw.nature!
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ = this.editingCaseType
      ? this.caseTypeService.updateCaseType(this.editingCaseType.id, request)
      : this.caseTypeService.createCaseType(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.selectedCaseTypeService.select(saved);
        this.eventBus.emit({ entity: 'case-type', id: saved.id, action: this.editingCaseType ? 'updated' : 'created' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el tipo de caso.');
      }
    });
  }

  close(): void {
    this.caseTypeModalService.close();
  }
}
