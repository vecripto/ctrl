import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { UserSummary } from '../../../core/models/user.model';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedUserService } from '../../../core/services/selected-user.service';
import { UserModalService } from '../../../core/services/user-modal.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-user-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './user-modal.component.html',
  styleUrl: './user-modal.component.css'
})
export class UserModalComponent {
  readonly editingUser: UserSummary | null;
  readonly isEditMode: boolean;
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly userModalService: UserModalService,
    private readonly userService: UserService,
    private readonly selectedUserService: SelectedUserService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.editingUser = this.userModalService.state()?.user ?? null;
    this.isEditMode = this.editingUser !== null;

    this.form = this.fb.group({
      username: [this.editingUser?.username ?? '', [Validators.required, Validators.minLength(3)]],
      firstName: [this.editingUser?.firstName ?? '', Validators.required],
      lastName: [this.editingUser?.lastName ?? '', Validators.required],
      email: [this.editingUser?.email ?? '', [Validators.required, Validators.email]],
      password: this.isEditMode ? [''] : ['', [Validators.required, Validators.minLength(6)]]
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

    if (control.errors?.['minlength']) {
      return `Debe tener al menos ${control.errors['minlength'].requiredLength} caracteres.`;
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

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ = this.editingUser
      ? this.userService.updateUser(this.editingUser.id, {
          username: raw.username!,
          firstName: raw.firstName!,
          lastName: raw.lastName!,
          email: raw.email!
        })
      : this.userService.createUser({
          username: raw.username!,
          firstName: raw.firstName!,
          lastName: raw.lastName!,
          email: raw.email!,
          password: raw.password!
        });

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.selectedUserService.select(saved);
        this.eventBus.emit({ entity: 'user', id: saved.id, action: this.editingUser ? 'updated' : 'created' });
        this.close();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo guardar el usuario.');
      }
    });
  }

  close(): void {
    this.userModalService.close();
  }
}
