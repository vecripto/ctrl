import { Component, computed, effect, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CaseTypeOption } from '../../../core/models/case.model';
import { AuthService } from '../../../core/services/auth.service';
import { CaseTypeService } from '../../../core/services/case-type.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseTypeService } from '../../../core/services/selected-case-type.service';

@Component({
  selector: 'app-case-type-form-tab',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './case-type-form-tab.component.html',
  styleUrl: './case-type-form-tab.component.css'
})
export class CaseTypeFormTabComponent {
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly isEditMode = computed(() => this.selectedCaseTypeService.selectedCaseType() !== null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    readonly selectedCaseTypeService: SelectedCaseTypeService,
    readonly authService: AuthService,
    private readonly caseTypeService: CaseTypeService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required]
    });

    effect(() => {
      const caseType = this.selectedCaseTypeService.selectedCaseType();
      this.errorMessage.set(null);
      this.successMessage.set(null);
      this.populateForm(caseType);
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

    const caseType = this.selectedCaseTypeService.selectedCaseType();
    const raw = this.form.getRawValue();
    const request = {
      code: raw.code!,
      name: raw.name!
    };

    this.saving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const request$ = caseType
      ? this.caseTypeService.updateCaseType(caseType.id, request)
      : this.caseTypeService.createCaseType(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.successMessage.set(caseType ? 'Tipo de caso actualizado correctamente.' : 'Tipo de caso creado correctamente.');
        this.selectedCaseTypeService.select(saved);
        this.eventBus.emit({ entity: 'case-type', id: saved.id, action: caseType ? 'updated' : 'created' });
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el tipo de caso.');
      }
    });
  }

  async deleteCaseType(): Promise<void> {
    const caseType = this.selectedCaseTypeService.selectedCaseType();
    if (!caseType) {
      return;
    }

    const confirmed = await this.confirmDialogService.confirm(`¿Eliminar el tipo de caso "${caseType.name}"?`);
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.caseTypeService.deleteCaseType(caseType.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedCaseTypeService.select(null);
        this.eventBus.emit({ entity: 'case-type', id: caseType.id, action: 'deleted' });
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo eliminar el tipo de caso.');
      }
    });
  }

  private populateForm(caseType: CaseTypeOption | null): void {
    if (caseType) {
      this.form.setValue({
        code: caseType.code,
        name: caseType.name
      });
    } else {
      this.form.reset({
        code: '',
        name: ''
      });
    }
  }
}
