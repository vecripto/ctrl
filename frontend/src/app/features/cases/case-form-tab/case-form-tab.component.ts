import { Component, computed, effect, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CaseTypeOption, LegalCase } from '../../../core/models/case.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseService } from '../../../core/services/case.service';
import { CaseTypeService } from '../../../core/services/case-type.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';

@Component({
  selector: 'app-case-form-tab',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './case-form-tab.component.html',
  styleUrl: './case-form-tab.component.css'
})
export class CaseFormTabComponent {
  readonly caseTypes = signal<CaseTypeOption[]>([]);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly isEditMode = computed(() => this.selectedCaseService.selectedCase() !== null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    readonly selectedCaseService: SelectedCaseService,
    readonly authService: AuthService,
    private readonly caseService: CaseService,
    private readonly caseTypeService: CaseTypeService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.form = this.fb.group({
      code: ['', Validators.required],
      caseTypeId: ['', Validators.required]
    });

    this.caseTypeService.listCaseTypes().subscribe((caseTypes) => this.caseTypes.set(caseTypes));

    effect(() => {
      const legalCase = this.selectedCaseService.selectedCase();
      this.errorMessage.set(null);
      this.successMessage.set(null);
      this.populateForm(legalCase);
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
      this.successMessage.set(null);
      return;
    }

    const legalCase = this.selectedCaseService.selectedCase();
    const raw = this.form.getRawValue();
    const request = {
      code: raw.code!,
      caseTypeId: Number(raw.caseTypeId)
    };

    this.saving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const request$ = legalCase
      ? this.caseService.updateCase(legalCase.id, request)
      : this.caseService.createCase(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.successMessage.set(legalCase ? 'Caso actualizado correctamente.' : 'Caso creado correctamente.');
        this.selectedCaseService.select(saved);
        this.eventBus.emit({ entity: 'case', id: saved.id, action: legalCase ? 'updated' : 'created' });
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el caso.');
      }
    });
  }

  async deleteCase(): Promise<void> {
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    const confirmed = await this.confirmDialogService.confirm(`¿Eliminar el caso "${legalCase.code}"?`);
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.caseService.deleteCase(legalCase.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedCaseService.select(null);
        this.eventBus.emit({ entity: 'case', id: legalCase.id, action: 'deleted' });
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo eliminar el caso.');
      }
    });
  }

  private populateForm(legalCase: LegalCase | null): void {
    if (legalCase) {
      this.form.setValue({
        code: legalCase.code,
        caseTypeId: String(legalCase.caseTypeId)
      });
    } else {
      this.form.reset({
        code: '',
        caseTypeId: ''
      });
    }
  }
}
