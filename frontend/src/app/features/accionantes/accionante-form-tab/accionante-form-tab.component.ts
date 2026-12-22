import { Component, computed, effect, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Accionante, DocumentType } from '../../../core/models/accionante.model';
import { AuthService } from '../../../core/services/auth.service';
import { AccionanteService } from '../../../core/services/accionante.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { DocumentTypeService } from '../../../core/services/document-type.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedAccionanteService } from '../../../core/services/selected-accionante.service';

@Component({
  selector: 'app-accionante-form-tab',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './accionante-form-tab.component.html',
  styleUrl: './accionante-form-tab.component.css'
})
export class AccionanteFormTabComponent {
  readonly documentTypes = signal<DocumentType[]>([]);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly isEditMode = computed(() => this.selectedAccionanteService.selectedAccionante() !== null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    readonly selectedAccionanteService: SelectedAccionanteService,
    readonly authService: AuthService,
    private readonly accionanteService: AccionanteService,
    private readonly documentTypeService: DocumentTypeService,
    private readonly confirmDialogService: ConfirmDialogService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      personType: ['NATURAL', Validators.required],
      documentTypeId: ['', Validators.required],
      documentNumber: ['', Validators.required],
      primaryPhone: ['', Validators.required],
      primaryEmail: ['', [Validators.required, Validators.email]],
      birthDate: ['', Validators.required],
      documentIssueDate: ['', Validators.required],
      birthPlace: ['', Validators.required]
    });

    this.documentTypeService.listDocumentTypes().subscribe((documentTypes) => this.documentTypes.set(documentTypes));

    effect(() => {
      const accionante = this.selectedAccionanteService.selectedAccionante();
      this.errorMessage.set(null);
      this.successMessage.set(null);
      this.populateForm(accionante);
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

    if (control.errors?.['email']) {
      return 'Ingresa un correo válido.';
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

    const accionante = this.selectedAccionanteService.selectedAccionante();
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
    this.successMessage.set(null);

    const request$ = accionante
      ? this.accionanteService.updateAccionante(accionante.id, request)
      : this.accionanteService.createAccionante(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.successMessage.set(accionante ? 'Accionante actualizado correctamente.' : 'Accionante creado correctamente.');
        this.selectedAccionanteService.select(saved);
        this.eventBus.emit({ entity: 'accionante', id: saved.id, action: accionante ? 'updated' : 'created' });
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el accionante.');
      }
    });
  }

  async deleteAccionante(): Promise<void> {
    const accionante = this.selectedAccionanteService.selectedAccionante();
    if (!accionante) {
      return;
    }

    const confirmed = await this.confirmDialogService.confirm(`¿Eliminar al accionante "${accionante.name}"?`);
    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.accionanteService.deleteAccionante(accionante.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedAccionanteService.select(null);
        this.eventBus.emit({ entity: 'accionante', id: accionante.id, action: 'deleted' });
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo eliminar el accionante.');
      }
    });
  }

  private populateForm(accionante: Accionante | null): void {
    if (accionante) {
      this.form.setValue({
        name: accionante.name,
        personType: accionante.personType,
        documentTypeId: String(accionante.documentTypeId),
        documentNumber: accionante.documentNumber,
        primaryPhone: accionante.primaryPhone,
        primaryEmail: accionante.primaryEmail,
        birthDate: accionante.birthDate,
        documentIssueDate: accionante.documentIssueDate,
        birthPlace: accionante.birthPlace
      });
    } else {
      this.form.reset({
        name: '',
        personType: 'NATURAL',
        documentTypeId: '',
        documentNumber: '',
        primaryPhone: '',
        primaryEmail: '',
        birthDate: '',
        documentIssueDate: '',
        birthPlace: ''
      });
    }
  }
}
