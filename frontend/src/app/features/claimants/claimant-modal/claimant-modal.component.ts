import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Claimant, DocumentType } from '../../../core/models/claimant.model';
import { ClaimantModalService } from '../../../core/services/claimant-modal.service';
import { ClaimantService } from '../../../core/services/claimant.service';
import { DocumentTypeService } from '../../../core/services/document-type.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedClaimantService } from '../../../core/services/selected-claimant.service';

@Component({
  selector: 'app-claimant-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './claimant-modal.component.html',
  styleUrl: './claimant-modal.component.css'
})
export class ClaimantModalComponent {
  readonly editingClaimant: Claimant | null;
  readonly isEditMode: boolean;
  readonly documentTypes = signal<DocumentType[]>([]);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly claimantModalService: ClaimantModalService,
    private readonly claimantService: ClaimantService,
    private readonly documentTypeService: DocumentTypeService,
    private readonly selectedClaimantService: SelectedClaimantService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingClaimant = this.claimantModalService.state()?.claimant ?? null;
    this.isEditMode = this.editingClaimant !== null;

    this.form = this.fb.group({
      firstName: [this.editingClaimant?.firstName ?? ''],
      lastName: [this.editingClaimant?.lastName ?? ''],
      personType: [this.editingClaimant?.personType ?? 'NATURAL'],
      documentTypeId: [this.editingClaimant?.documentTypeId ? String(this.editingClaimant.documentTypeId) : ''],
      documentNumber: [this.editingClaimant?.documentNumber ?? ''],
      documentIssuePlace: [this.editingClaimant?.documentIssuePlace ?? ''],
      primaryPhone: [this.editingClaimant?.primaryPhone ?? ''],
      primaryEmail: [this.editingClaimant?.primaryEmail ?? '', Validators.email],
      secondaryPhone: [this.editingClaimant?.secondaryPhone ?? ''],
      secondaryEmail: [this.editingClaimant?.secondaryEmail ?? '', Validators.email],
      birthDate: [this.editingClaimant?.birthDate ?? ''],
      documentIssueDate: [this.editingClaimant?.documentIssueDate ?? ''],
      birthPlace: [this.editingClaimant?.birthPlace ?? ''],
      address: [this.editingClaimant?.address ?? ''],
      city: [this.editingClaimant?.city ?? ''],
      department: [this.editingClaimant?.department ?? ''],
      country: [this.editingClaimant?.country ?? 'Colombia']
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
      firstName: raw.firstName || null,
      lastName: raw.lastName || null,
      personType: raw.personType || null,
      documentTypeId: raw.documentTypeId ? Number(raw.documentTypeId) : null,
      documentNumber: raw.documentNumber || null,
      documentIssuePlace: raw.documentIssuePlace || null,
      primaryPhone: raw.primaryPhone || null,
      primaryEmail: raw.primaryEmail || null,
      secondaryPhone: raw.secondaryPhone || null,
      secondaryEmail: raw.secondaryEmail || null,
      birthDate: raw.birthDate || null,
      documentIssueDate: raw.documentIssueDate || null,
      birthPlace: raw.birthPlace || null,
      address: raw.address || null,
      city: raw.city || null,
      department: raw.department || null,
      country: raw.country || null
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ = this.editingClaimant
      ? this.claimantService.updateClaimant(this.editingClaimant.id, request)
      : this.claimantService.createClaimant(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.selectedClaimantService.select(saved);
        this.eventBus.emit({ entity: 'claimant', id: saved.id, action: this.editingClaimant ? 'updated' : 'created' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el accionante.');
      }
    });
  }

  close(): void {
    this.claimantModalService.close();
  }
}
