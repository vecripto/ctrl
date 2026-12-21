import { Component, computed, effect, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Client, DocumentType } from '../../../core/models/client.model';
import { AuthService } from '../../../core/services/auth.service';
import { ClientService } from '../../../core/services/client.service';
import { DocumentTypeService } from '../../../core/services/document-type.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedClientService } from '../../../core/services/selected-client.service';

@Component({
  selector: 'app-client-form-tab',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './client-form-tab.component.html',
  styleUrl: './client-form-tab.component.css'
})
export class ClientFormTabComponent {
  readonly documentTypes = signal<DocumentType[]>([]);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly isEditMode = computed(() => this.selectedClientService.selectedClient() !== null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    readonly selectedClientService: SelectedClientService,
    readonly authService: AuthService,
    private readonly clientService: ClientService,
    private readonly documentTypeService: DocumentTypeService,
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
      const client = this.selectedClientService.selectedClient();
      this.errorMessage.set(null);
      this.successMessage.set(null);
      this.populateForm(client);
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

    const client = this.selectedClientService.selectedClient();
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

    const request$ = client
      ? this.clientService.updateClient(client.id, request)
      : this.clientService.createClient(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.successMessage.set(client ? 'Cliente actualizado correctamente.' : 'Cliente creado correctamente.');
        this.selectedClientService.select(saved);
        this.eventBus.emit({ entity: 'client', id: saved.id, action: client ? 'updated' : 'created' });
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el cliente.');
      }
    });
  }

  deleteClient(): void {
    const client = this.selectedClientService.selectedClient();
    if (!client || !window.confirm(`¿Eliminar al cliente "${client.name}"?`)) {
      return;
    }

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.clientService.deleteClient(client.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.selectedClientService.select(null);
        this.eventBus.emit({ entity: 'client', id: client.id, action: 'deleted' });
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo eliminar el cliente.');
      }
    });
  }

  private populateForm(client: Client | null): void {
    if (client) {
      this.form.setValue({
        name: client.name,
        personType: client.personType,
        documentTypeId: String(client.documentTypeId),
        documentNumber: client.documentNumber,
        primaryPhone: client.primaryPhone,
        primaryEmail: client.primaryEmail,
        birthDate: client.birthDate,
        documentIssueDate: client.documentIssueDate,
        birthPlace: client.birthPlace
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
