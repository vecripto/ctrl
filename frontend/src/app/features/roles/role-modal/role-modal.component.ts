import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Role } from '../../../core/models/role.model';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { RoleModalService } from '../../../core/services/role-modal.service';
import { RoleService } from '../../../core/services/role.service';
import { SelectedRoleService } from '../../../core/services/selected-role.service';

@Component({
  selector: 'app-role-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './role-modal.component.html',
  styleUrl: './role-modal.component.css'
})
export class RoleModalComponent {
  readonly editingRole: Role | null;
  readonly isEditMode: boolean;
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly roleModalService: RoleModalService,
    private readonly roleService: RoleService,
    private readonly selectedRoleService: SelectedRoleService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingRole = this.roleModalService.state()?.role ?? null;
    this.isEditMode = this.editingRole !== null;

    this.form = this.fb.group({
      name: [this.editingRole?.name ?? '', Validators.required],
      description: [this.editingRole?.description ?? '']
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
      name: raw.name!,
      description: raw.description ?? ''
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ = this.editingRole
      ? this.roleService.updateRole(this.editingRole.id, request)
      : this.roleService.createRole(request);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.selectedRoleService.select(saved);
        this.eventBus.emit({ entity: 'role', id: saved.id, action: this.editingRole ? 'updated' : 'created' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el rol.');
      }
    });
  }

  close(): void {
    this.roleModalService.close();
  }
}
