import { Component, effect, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

import { AuthService } from '../../../core/services/auth.service';
import { EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedUserService } from '../../../core/services/selected-user.service';
import { UserService } from '../../../core/services/user.service';

function passwordsMatchValidator(group: ReturnType<FormBuilder['group']>): ValidationErrors | null {
  const password = group.get('newPassword')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword ? { mismatch: true } : null;
}

@Component({
  selector: 'app-user-password-tab',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './user-password-tab.component.html',
  styleUrl: './user-password-tab.component.css'
})
export class UserPasswordTabComponent {
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    readonly selectedUserService: SelectedUserService,
    readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly eventBus: EntityEventBusService
  ) {
    this.form = this.fb.group(
      {
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]]
      },
      { validators: passwordsMatchValidator }
    );

    effect(() => {
      this.selectedUserService.selectedUser();
      this.form.reset();
      this.errorMessage.set(null);
      this.successMessage.set(null);
    });
  }

  submit(): void {
    const user = this.selectedUserService.selectedUser();
    if (!user || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const { newPassword } = this.form.getRawValue();

    this.userService.changePassword(user.id, { newPassword: newPassword! }).subscribe({
      next: () => {
        this.saving.set(false);
        this.successMessage.set('Contraseña actualizada correctamente.');
        this.form.reset();
        this.eventBus.emit({ entity: 'user-password', id: user.id, action: 'updated' });
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'No se pudo actualizar la contraseña.');
      }
    });
  }
}
