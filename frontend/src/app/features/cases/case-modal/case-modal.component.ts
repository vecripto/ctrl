import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CaseTypeOption, LegalCase } from '../../../core/models/case.model';
import { CaseModalService } from '../../../core/services/case-modal.service';
import { CaseTypeService } from '../../../core/services/case-type.service';
import { CaseService } from '../../../core/services/case.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';

@Component({
  selector: 'app-case-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './case-modal.component.html',
  styleUrl: './case-modal.component.css'
})
export class CaseModalComponent {
  readonly editingCase: LegalCase;
  readonly caseTypes = signal<CaseTypeOption[]>([]);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly caseModalService: CaseModalService,
    private readonly caseService: CaseService,
    private readonly caseTypeService: CaseTypeService,
    private readonly selectedCaseService: SelectedCaseService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingCase = this.caseModalService.state()!.legalCase;

    this.form = this.fb.group({
      caseTypeId: [this.editingCase.caseTypeId != null ? String(this.editingCase.caseTypeId) : '', Validators.required],
      externalCode: [this.editingCase.externalCode ?? ''],
      status: [this.editingCase.status, Validators.required]
    });

    this.caseTypeService.listCaseTypes().subscribe((caseTypes) => this.caseTypes.set(caseTypes));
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
      caseTypeId: Number(raw.caseTypeId),
      externalCode: raw.externalCode || null,
      status: raw.status!
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    this.caseService.updateCase(this.editingCase.id, request).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.selectedCaseService.select(saved);
        this.eventBus.emit({ entity: 'case', id: saved.id, action: 'updated' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el caso.');
      }
    });
  }

  close(): void {
    this.caseModalService.close();
  }
}
