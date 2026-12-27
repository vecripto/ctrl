import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CaseFact } from '../../../core/models/case-fact.model';
import { CaseFactModalService } from '../../../core/services/case-fact-modal.service';
import { CaseFactService } from '../../../core/services/case-fact.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedCaseService } from '../../../core/services/selected-case.service';

@Component({
  selector: 'app-case-fact-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './case-fact-modal.component.html',
  styleUrl: './case-fact-modal.component.css'
})
export class CaseFactModalComponent {
  readonly editingEntry: CaseFact | null;
  readonly isEditMode: boolean;
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    readonly selectedCaseService: SelectedCaseService,
    private readonly caseFactModalService: CaseFactModalService,
    private readonly caseFactService: CaseFactService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingEntry = this.caseFactModalService.state()?.entry ?? null;
    this.isEditMode = this.editingEntry !== null;

    this.form = this.fb.group({
      content: [this.editingEntry?.content ?? '', Validators.required]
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
    const legalCase = this.selectedCaseService.selectedCase();
    if (!legalCase) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Revisa los campos marcados en rojo.');
      return;
    }

    const raw = this.form.getRawValue();
    const request = {
      legalCaseId: legalCase.id,
      content: raw.content!
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ = this.editingEntry
      ? this.caseFactService.update(this.editingEntry.id, request)
      : this.caseFactService.create(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.eventBus.emit({ entity: 'case-fact', id: saved.id, action: this.editingEntry ? 'updated' : 'created' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el hecho.');
      }
    });
  }

  close(): void {
    this.caseFactModalService.close();
  }
}
