import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Accionante, DocumentType } from '../../../core/models/accionante.model';
import { AccionanteModalService } from '../../../core/services/accionante-modal.service';
import { AccionanteService } from '../../../core/services/accionante.service';
import { DocumentTypeService } from '../../../core/services/document-type.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedAccionanteService } from '../../../core/services/selected-accionante.service';

@Component({
  selector: 'app-accionante-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './accionante-modal.component.html',
  styleUrl: './accionante-modal.component.css'
})
export class AccionanteModalComponent {
  readonly editingAccionante: Accionante | null;
  readonly isEditMode: boolean;
  readonly documentTypes = signal<DocumentType[]>([]);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly accionanteModalService: AccionanteModalService,
    private readonly accionanteService: AccionanteService,
    private readonly documentTypeService: DocumentTypeService,
    private readonly selectedAccionanteService: SelectedAccionanteService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingAccionante = this.accionanteModalService.state()?.accionante ?? null;
    this.isEditMode = this.editingAccionante !== null;

    this.form = this.fb.group({
      name: [this.editingAccionante?.name ?? '', Validators.required],
      personType: [this.editingAccionante?.personType ?? 'NATURAL', Validators.required],
      documentTypeId: [this.editingAccionante ? String(this.editingAccionante.documentTypeId) : '', Validators.required],
      documentNumber: [this.editingAccionante?.documentNumber ?? '', Validators.required],
      primaryPhone: [this.editingAccionante?.primaryPhone ?? '', Validators.required],
      primaryEmail: [this.editingAccionante?.primaryEmail ?? '', [Validators.required, Validators.email]],
      birthDate: [this.editingAccionante?.birthDate ?? '', Validators.required],
      documentIssueDate: [this.editingAccionante?.documentIssueDate ?? '', Validators.required],
      birthPlace: [this.editingAccionante?.birthPlace ?? '', Validators.required]
    });

    this.documentTypeService.listDocumentTypes().subscribe((documentTypes) => this.documentTypes.set(documentTypes));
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

    if (control.errors?.['email']) {
      return 'Ingresa un correo válido.';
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
      name: raw.name!,
      personType: raw.personType!,
      documentTypeId: Number(raw.documentTypeId),
      documentNumber: raw.documentNumber!,
      primaryPhone: raw.primaryPhone!,
      primaryEmail: raw.primaryEmail!,
      birthDate: raw.birthDate!,
      documentIssueDate: raw.documentIssueDate!,
      birthPlace: raw.birthPlace!
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ = this.editingAccionante
      ? this.accionanteService.updateAccionante(this.editingAccionante.id, request)
      : this.accionanteService.createAccionante(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.selectedAccionanteService.select(saved);
        this.eventBus.emit({ entity: 'accionante', id: saved.id, action: this.editingAccionante ? 'updated' : 'created' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el accionante.');
      }
    });
  }

  close(): void {
    this.accionanteModalService.close();
  }
}
